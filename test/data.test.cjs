const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const code = fs.readFileSync(path.join(__dirname, "../src/data.js"), "utf8");
const primary = "weather.coast";
const backup = "weather.harbour";
const sensor = "sensor.garden";
const rows = Array.from({ length: 8 }, (_, i) => ({
  datetime: `2030-01-0${i + 1}T12:00:00Z`, condition: "rainy", temperature: i, templow: i - 4,
  precipitation: i * 0.5, wind_speed: 0, wind_bearing: "SW", humidity: 75, precipitation_probability: 0
}));
const flush = () => new Promise(resolve => setImmediate(resolve));

function setup() {
  const timers = new Map();
  const subscriptions = [];
  const outputs = [];
  const config = { entity: primary, fallback_entity: backup, temperature_entity: sensor, days: 5 };
  const hass = {
    config: { time_zone: "Europe/Copenhagen" },
    states: {
      [primary]: { state: "cloudy", attributes: {
        friendly_name: "Coast", temperature: 7, temperature_unit: "°C", supported_features: 3,
        wind_speed: 12, wind_speed_unit: "km/h", wind_bearing: 180, humidity: 95
      } },
      [backup]: { state: "sunny", attributes: {
        temperature: 50, temperature_unit: "°F", wind_speed: 6, wind_speed_unit: "mph",
        precipitation_unit: "in", supported_features: 1
      } },
      [sensor]: { state: "41", attributes: { unit_of_measurement: "°F" } }
    },
    connection: {
      subscribeMessage(callback, message) {
        const sub = { callback, message: structuredClone(message), stops: 0 };
        subscriptions.push(sub);
        return new Promise(resolve => { sub.ack = () => resolve(() => { sub.stops++; }); });
      }
    }
  };
  const WeatherFeed = vm.runInNewContext(code + "\nWeatherFeed", {
    setTimeout(callback, ms) { timers.set(callback, ms); return callback; },
    clearTimeout(id) { timers.delete(id); }
  });
  const feed = new WeatherFeed(data => outputs.push(structuredClone(data)));
  return {
    feed, hass, config, subscriptions, outputs, timers,
    update: () => feed.update(hass, config),
    send: (index, forecast = rows) => subscriptions[index].callback({
      type: subscriptions[index].message.forecast_type, forecast
    }),
    get data() { return outputs.at(-1); },
    advance(ms) {
      for (const [callback, delay] of [...timers]) {
        if (delay === ms && timers.delete(callback)) callback();
      }
    }
  };
}

test("daily HA subscriptions, sensor units, zero values and 5/7 days without restarting", () => {
  const f = setup();
  f.update();
  assert.equal(f.data.status, "loading");
  assert.deepEqual(f.subscriptions.map(s => s.message), [primary, backup].map(entity_id => ({
    type: "weather/subscribe_forecast", entity_id, forecast_type: "daily"
  })));
  f.send(1);
  assert.equal(f.data.entity, primary);
  f.send(0);
  assert.equal(f.data.days.length, 5);
  assert.deepEqual(f.data.days[0], {
    datetime: rows[0].datetime, condition: "rainy", high: 0, low: -4, precipitation: 0,
    probability: 0, wind: 0, bearing: "SW", humidity: 75
  });
  assert.equal(f.data.temperature, 5);
  assert.equal(f.data.source, "Coast");
  assert.equal(f.data.wind, 12);
  assert.equal(f.data.bearing, 180);
  const count = f.outputs.length;
  f.hass.states["light.deck"] = { state: "on" };
  f.update();
  f.send(0);
  assert.equal(f.outputs.length, count);
  f.hass.states[sensor].state = "unavailable";
  f.hass.states["sun.sun"] = { state: "below_horizon" };
  f.config.days = "7";
  f.update();
  assert.equal(f.data.days.length, 7);
  assert.equal(f.data.temperature, 7);
  assert.equal(f.data.night, true);
  assert.equal(f.subscriptions.length, 2);
  f.feed.disconnect();
  assert.equal(f.timers.size, 0);
});

test("unknown, unavailable, missing sources and automatic recovery keep units and days together", async () => {
  const f = setup();
  f.update();
  f.send(0);
  f.send(1, rows.slice(0, 3));
  f.hass.states[primary].state = "unknown";
  f.update();
  assert.equal(f.data.entity, backup);
  assert.equal(f.data.fallback, true);
  assert.equal(f.data.temperature, 41);
  assert.equal(f.data.temperatureUnit, "°F");
  assert.equal(f.data.windUnit, "mph");
  assert.equal(f.data.precipitationUnit, "in");
  assert.equal(f.data.days.length, 3);
  f.hass.states[primary].state = "unavailable";
  f.update();
  f.hass.states[primary].state = "sunny";
  f.update();
  assert.equal(f.data.entity, backup);
  f.send(0); // stale initial subscription
  assert.equal(f.data.entity, backup);
  f.send(2);
  assert.equal(f.data.entity, primary);
  assert.equal(f.data.fallback, false);
  delete f.hass.states[primary];
  f.hass.states[backup].state = "unavailable";
  f.update();
  assert.equal(f.data.status, "unavailable");
  assert.equal(f.data.entity, "");
  assert.equal(f.data.days.length, 0);
  assert.equal(f.data.temperature, 41);
  f.subscriptions.forEach(s => s.ack());
  await flush();
  assert.ok(f.subscriptions.every(s => s.stops === 1));
  assert.equal(f.timers.size, 0);
});

test("empty, malformed and partial responses fail over while preserving missing values", () => {
  const f = setup();
  f.update();
  f.send(1);
  for (const empty of [null, [], [null, {}, { datetime: "bad", temperature: 7 }]]) {
    f.send(0, empty);
    assert.equal(f.data.entity, backup);
  }
  f.send(1, []);
  assert.equal(f.data.status, "empty");
  assert.equal(f.data.entity, primary);
  f.send(0, [{ datetime: rows[0].datetime, temperature: "2.5", templow: null, precipitation: "" }]);
  assert.equal(f.data.status, "ready");
  assert.equal(f.data.days.length, 1);
  assert.equal(f.data.days[0].high, 2.5);
  assert.equal(f.data.days[0].low, null);
  assert.equal(f.data.days[0].precipitation, null);
  assert.equal(f.data.days[0].probability, null);
});

test("timeout selects backup and late service responses cannot overwrite fresh socket events", async () => {
  const f = setup();
  let resolvePull;
  let request;
  f.hass.callWS = args => {
    request = structuredClone(args);
    return new Promise(resolve => { resolvePull = resolve; });
  };
  f.update();
  f.send(1);
  f.advance(10000);
  assert.equal(f.data.entity, backup);
  assert.deepEqual(request, {
    type: "call_service", domain: "weather", service: "get_forecasts",
    target: { entity_id: primary }, service_data: { type: "daily" }, return_response: true
  });
  f.send(0);
  assert.equal(f.data.entity, primary);
  resolvePull({ response: { [primary]: { forecast: [] } } });
  await flush();
  assert.equal(f.data.entity, primary);
  assert.equal(f.timers.size, 0);
});

test("failed subscription uses get_forecasts and retries, disconnect invalidates late callbacks", async () => {
  const f = setup();
  f.config.fallback_entity = primary;
  const subscribe = f.hass.connection.subscribeMessage;
  f.hass.connection.subscribeMessage = async () => { throw new Error("offline"); };
  f.hass.callWS = async () => ({ response: { [primary]: { forecast: rows } } });
  f.update();
  await flush();
  assert.equal(f.data.status, "ready");
  f.hass.connection.subscribeMessage = subscribe;
  f.advance(300000);
  assert.equal(f.subscriptions.length, 1);
  f.subscriptions[0].ack();
  await flush();
  f.feed.disconnect();
  const count = f.outputs.length;
  f.send(0, []);
  assert.equal(f.outputs.length, count);
  assert.equal(f.subscriptions[0].stops, 1);
  assert.equal(f.timers.size, 0);
});

test("hourly-only weather groups reported intervals in the home time zone across a DST change", () => {
  const f = setup();
  delete f.hass.states[primary];
  f.hass.states[backup].attributes.supported_features = 2;
  f.update();
  assert.equal(f.subscriptions[0].message.forecast_type, "hourly");
  f.send(0, [
    { datetime: "2026-03-28T22:00:00Z", temperature: -1 },
    { datetime: "2026-03-28T23:00:00Z", temperature: 0, condition: "clear-night", precipitation: 1 },
    { datetime: "2026-03-29T10:00:00Z", temperature: 6, condition: "sunny", precipitation: 2 },
    { datetime: "2026-03-29T22:00:00Z", temperature: 3 }
  ]);
  assert.equal(f.data.aggregated, true);
  assert.equal(f.data.days.length, 3);
  assert.equal(f.data.days[1].high, 6);
  assert.equal(f.data.days[1].low, 0);
  assert.equal(f.data.days[1].precipitation, 3);
  assert.equal(f.data.days[1].condition, "sunny");
  assert.equal(f.data.days[2].precipitation, null);
});

test("legacy entities update directly and a changed connection invalidates old data", async () => {
  const f = setup();
  f.config.fallback_entity = "";
  f.update();
  f.send(0);
  f.hass.connection = {};
  f.hass.states[primary].attributes = { forecast: rows.slice(0, 2) };
  f.update();
  f.send(0);
  f.subscriptions[0].ack();
  await flush();
  assert.equal(f.subscriptions[0].stops, 1);
  assert.equal(f.data.days.length, 2);
  f.hass.states[primary].attributes.forecast = rows.slice(0, 1);
  f.update();
  assert.equal(f.data.days.length, 1);
  assert.equal(f.timers.size, 0);
});

test("switching sockets, even on the same hass object, ignores events from the previous connection", async () => {
  const f = setup();
  f.config.fallback_entity = "";
  f.update();
  f.send(0);
  f.hass.connection = { ...f.hass.connection };
  f.update();
  assert.equal(f.data.status, "loading");
  f.send(1, rows.slice(0, 3));
  f.send(0);
  assert.equal(f.data.days.length, 3);
  f.subscriptions.forEach(s => s.ack());
  await flush();
  assert.equal(f.subscriptions[0].stops, 1);
  assert.equal(f.subscriptions[1].stops, 0);
  f.feed.disconnect();
  assert.equal(f.subscriptions[1].stops, 1);
  assert.equal(f.timers.size, 0);
});

test("legacy hourly forecasts are never passed off as individual days", () => {
  const f = setup();
  f.config.fallback_entity = "";
  f.hass.states[primary].attributes = {
    forecast: [
      { datetime: "2026-03-01T04:00:00Z", temperature: 0 },
      { datetime: "2026-03-01T07:00:00Z", temperature: 2 },
      { datetime: "2026-03-02T03:00:00Z", temperature: 1 }
    ]
  };
  f.update();
  assert.equal(f.data.aggregated, true);
  assert.equal(f.data.days.length, 2);
  assert.equal(f.data.days[0].high, 2);
  assert.equal(f.data.days[0].low, 0);
});

test("failed local sensor and duplicate providers do not cause duplicate requests or lose zero degrees", () => {
  const f = setup();
  f.config.fallback_entity = primary;
  f.hass.states[primary].attributes.temperature = 0;
  f.hass.states[sensor].state = "unknown";
  f.update();
  assert.equal(f.data.temperature, 0);
  assert.equal(f.subscriptions.length, 1);
  f.send(0);
  f.hass.states[primary].state = "unavailable";
  f.update();
  assert.equal(f.data.status, "unavailable");
  assert.equal(f.data.fallback, false);
  assert.deepEqual(f.data.days, []);
  f.feed.disconnect();
});
