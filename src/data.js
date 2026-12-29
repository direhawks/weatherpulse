// Home Assistant owns the subscriptions and provider credentials. Keep the two
// streams separate so failover never combines units or days from different feeds.
const WeatherFeed = (() => {
  function number(value) {
    if (typeof value === "string" && value.trim()) value = Number(value);
    return Number.isFinite(value) ? value : null;
  }

  function bearing(value) {
    return number(value) ?? (typeof value === "string" && /^[NSEW]{1,3}$/i.test(value)
      ? value.toUpperCase() : null);
  }

  function localTemperature(sensor, unit) {
    const value = number(sensor?.state);
    const from = sensor?.attributes?.unit_of_measurement;
    if (value === null || !from || from === unit) return value;
    if (from === "°F" && unit === "°C") return (value - 32) * 5 / 9;
    if (from === "°C" && unit === "°F") return value * 9 / 5 + 32;
    return null;
  }

  function modeFor(attributes) {
    const flags = attributes.supported_features;
    if (flags & 1) return "daily";
    if (flags & 2) return "hourly";
    if (flags & 4) return "twice_daily";
    if (Array.isArray(attributes.forecast)) return "legacy";
    return flags == null ? "daily" : "none";
  }

  function legacyMode(rows) {
    // Older integrations place either days or intervals in attributes.forecast.
    // A daily interval can be just 23 hours on the spring clock change.
    const gap = Date.parse(rows[1]?.datetime) - Date.parse(rows[0]?.datetime);
    return gap > 0 && gap < 20 * 3600000 ? "hourly" : "daily";
  }

  function normalize(rows, mode, timeZone) {
    if (!Array.isArray(rows)) return [];
    const valid = rows.filter(r => typeof r?.datetime === "string" && Number.isFinite(Date.parse(r.datetime)));
    const days = valid.map(r => ({
      datetime: r.datetime,
      condition: typeof r.condition === "string" && r.condition ? r.condition : "unknown",
      high: number(r.temperature), low: number(r.templow),
      precipitation: number(r.precipitation), probability: number(r.precipitation_probability),
      wind: number(r.wind_speed), bearing: bearing(r.wind_bearing), humidity: number(r.humidity)
    })).filter(r => r.high !== null || r.low !== null || r.condition !== "unknown")
       .sort((a, b) => Date.parse(a.datetime) - Date.parse(b.datetime));
    if (mode === "daily" || !days.length) return days;

    // Some weather entities expose only intervals (e.g. OpenWeatherMap Free).
    // Use the home's calendar, including DST. Do not extrapolate partial days.
    const clock = new Intl.DateTimeFormat("sv-SE", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23"
    });
    const dates = new Map();
    for (const row of days) {
      const parts = Object.fromEntries(clock.formatToParts(new Date(row.datetime)).map(p => [p.type, p.value]));
      const key = [parts.year, parts.month, parts.day].join("-");
      if (!dates.has(key)) dates.set(key, []);
      dates.get(key).push({ row, distance: Math.abs(12 - Number(parts.hour)) });
    }
    return Array.from(dates.values(), entries => {
      // The interval nearest noon supplies the icon, wind and humidity.
      const midday = entries.reduce((a, b) => a.distance <= b.distance ? a : b).row;
      const values = key => entries.map(e => e.row[key]).filter(n => n !== null);
      const highs = values("high");
      const lows = [...highs, ...values("low")];
      const rain = values("precipitation");
      const chance = values("probability");
      return {
        ...midday,
        high: highs.length ? Math.max(...highs) : null,
        low: lows.length ? Math.min(...lows) : null,
        precipitation: rain.length ? rain.reduce((a, b) => a + b) : null,
        probability: chance.length ? Math.max(...chance) : null
      };
    });
  }

  async function release(stop) {
    try { await stop?.(); } catch { /* The socket may already be gone. */ }
  }

  return class WeatherFeed {
    constructor(onChange) {
      this.onChange = onChange;
      this.sources = new Map();
    }

    update(hass, config) {
      if (!hass || !config) return;
      if (this.connection !== hass.connection) this.disconnect();
      this.connection = hass.connection;
      this.hass = hass;
      this.config = config;
      const ids = new Set([config.entity, config.fallback_entity].filter(id => {
        const state = hass.states?.[id]?.state;
        return id && state && state !== "unknown" && state !== "unavailable";
      }));
      for (const [id, stream] of this.sources) {
        if (!ids.has(id) || stream.mode !== modeFor(hass.states[id].attributes || {}) ||
            stream.zone !== hass.config?.time_zone) {
          this.stop(stream);
          this.sources.delete(id);
        }
      }
      for (const id of ids) {
        const attributes = hass.states[id].attributes || {};
        let stream = this.sources.get(id);
        if (!stream) {
          const mode = modeFor(attributes);
          stream = { id, mode, zone: hass.config?.time_zone, days: [], pending: false };
          this.sources.set(id, stream);
          if (mode !== "legacy" && mode !== "none") {
            stream.pending = true;
            this.subscribe(stream);
          }
        }
        if (stream.mode === "legacy" && stream.legacy !== attributes.forecast) {
          stream.legacy = attributes.forecast;
          stream.legacyMode = legacyMode(stream.legacy);
          stream.days = normalize(stream.legacy, stream.legacyMode, stream.zone);
        }
      }
      this.publish();
    }

    async subscribe(stream) {
      // A late subscription acknowledgement may arrive after disconnect/reconfigure.
      const token = stream.token = {};
      stream.timer = setTimeout(() => this.recover(stream), 10000);
      try {
        const stop = await this.hass.connection.subscribeMessage(event => {
          if (stream.token !== token || (event?.type && event.type !== stream.mode)) return;
          clearTimeout(stream.timer);
          stream.pull = null;
          this.receive(stream, event?.forecast);
        }, { type: "weather/subscribe_forecast", entity_id: stream.id, forecast_type: stream.mode });
        if (stream.token === token) stream.stop = stop;
        else release(stop);
      } catch {
        if (stream.token === token && !stream.pull) this.recover(stream);
      }
    }

    async recover(stream) {
      clearTimeout(stream.timer);
      const pull = stream.pull = {};
      // Let the backup take over immediately, retrying this subscription later.
      stream.timer = setTimeout(() => {
        this.stop(stream);
        this.subscribe(stream);
      }, 300000);
      this.receive(stream, []);
      try {
        const result = await this.hass.callWS({
          type: "call_service", domain: "weather", service: "get_forecasts",
          target: { entity_id: stream.id }, service_data: { type: stream.mode }, return_response: true
        });
        if (stream.pull === pull) this.receive(stream, result?.response?.[stream.id]?.forecast);
      } catch { /* The other provider or current observations remain visible. */ }
    }

    receive(stream, rows) {
      stream.days = normalize(rows, stream.mode, stream.zone);
      stream.pending = false;
      this.publish();
    }

    publish() {
      const { states, config } = this.hass;
      const primary = this.sources.get(this.config.entity);
      const backup = this.sources.get(this.config.fallback_entity);
      // Avoid flashing the faster provider on initial load. If we have already
      // switched, keep its forecast until the primary's first useful response.
      const active = !primary || (!primary.days.length && backup?.days.length &&
        (!primary.pending || this.active === backup.id)) ? backup : primary;
      const entity = active?.id || "";
      this.active = entity;
      const weather = states?.[entity];
      const attributes = weather?.attributes || {};
      const sensor = states?.[this.config.temperature_entity];
      const units = config?.unit_system;
      const temperatureUnit = attributes.temperature_unit || units?.temperature || sensor?.attributes?.unit_of_measurement || "°C";
      const days = active?.days.slice(0, Number(this.config.days) === 7 ? 7 : 5) || [];
      const data = {
        entity, source: attributes.friendly_name || entity,
        fallback: !!entity && entity !== this.config.entity,
        condition: weather?.state || "unavailable",
        temperature: localTemperature(sensor, temperatureUnit) ?? number(attributes.temperature),
        temperatureUnit, wind: number(attributes.wind_speed), cloudCoverage: number(attributes.cloud_coverage),
        windUnit: attributes.wind_speed_unit || units?.wind_speed || "km/h",
        bearing: bearing(attributes.wind_bearing), humidity: number(attributes.humidity),
        precipitationUnit: attributes.precipitation_unit || units?.accumulated_precipitation || "mm",
        night: weather?.state === "clear-night" || states?.["sun.sun"]?.state === "below_horizon",
        status: !active ? "unavailable" : days.length ? "ready" :
          primary?.pending || backup?.pending ? "loading" : "empty",
        aggregated: active?.mode === "hourly" || active?.mode === "twice_daily" || active?.legacyMode === "hourly",
        days
      };
      // HA also sends changes for every unrelated entity. Leave animations intact.
      const key = JSON.stringify(data);
      if (key !== this.previous) {
        this.previous = key;
        this.onChange(data);
      }
    }

    stop(stream) {
      stream.token = stream.pull = null;
      clearTimeout(stream.timer);
      release(stream.stop);
      stream.stop = null;
    }

    disconnect() {
      for (const stream of this.sources.values()) this.stop(stream);
      this.sources.clear();
      this.connection = this.hass = this.previous = this.active = null;
    }
  };
})();
