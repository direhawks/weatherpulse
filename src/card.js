class WeatherPulseCard extends HTMLElement {
  static getConfigElement() { return document.createElement('weatherpulse-card-editor'); }
  static getStubConfig(hass) {
    const [entity = '', fallback_entity] = Object.keys(hass?.states || {}).filter(id => id.startsWith('weather.'));
    return { entity, ...(fallback_entity && { fallback_entity }), days: DEFAULTS.days, layout: DEFAULTS.layout,
      strip_view: DEFAULTS.strip_view, strip_theme: DEFAULTS.strip_theme };
  }
  constructor() {
    super();
    const root = this.attachShadow({mode:'open'});
    root.innerHTML = '<style>'+CARD_CSS+ART_CSS+'</style><ha-card><div class="outer"><div class="now"></div><div class="future"></div></div></ha-card>';
    this.feed = new WeatherFeed(data => { this.data = data; this.render(); });
    this.shell = root.querySelector('ha-card');
    this.now = root.querySelector('.now');
    this.future = root.querySelector('.future');
    this.future.addEventListener('click', event => {
      const button = event.target.closest('button[data-day]');
      if (!button) return;
      const i = Number(button.dataset.day);
      const day = this.data.days[i].datetime;
      this.selected = this.selected === day && this.config.layout !== 6 ? null : day;
      this.render();
      this.future.querySelector('[data-day="'+i+'"]')?.focus({preventScroll:true});
    });
  }
  getCardSize() {
    const outside = this.config ? this.config.margin_top + this.config.margin_bottom : 0;
    return Math.max(1, Math.ceil(((this.shell.offsetHeight || 280) + outside)/50));
  }
  setConfig(config) {
    const c = cardConfig(config);
    if (this.config?.layout !== c.layout || this.config?.entity !== c.entity) this.selected = null;
    this.config = c;
    this.style.setProperty('--width', c.auto_width ? c.scale_x+'%' : (c.width*c.scale_x/100)+'px');
    // Reserve space inside the host to avoid collapsing margins between dashboard cards.
    this.style.setProperty('--wp-margins', [c.margin_top, c.margin_right, c.margin_bottom, c.margin_left]
      .map(value => value + 'px').join(' '));
    const tokens = {
      paper: c.background+Math.round(c.opacity*2.55).toString(16).padStart(2,'0'), fg: c.text_color, muted: c.muted_color,
      warm: c.warm_color, cold: c.cold_color, rain: c.rain_color,
      sy: c.scale_y/100, sx: c.scale_x/100, font: c.text_size/100, icons: c.icon_size/100,
      scene: c.scene_scale/100, forecast: c.forecast_scale/100,
      padding: c.padding+'px', radius: c.radius+'px'
    };
    for (const [k,v] of Object.entries(tokens)) this.shell.style.setProperty('--'+k, v);
    this.shell.classList.toggle('wp-static', !c.animations);
    this.shell.classList.toggle('decimals', Boolean(c.precision));
    this.shell.toggleAttribute('data-weather-tint', c.weather_tint);
    this.shell.toggleAttribute('data-nature', Boolean(c.live && STRIP_THEMES[c.strip_theme].photoTiles));
    if (c.live) {
      this.shell.dataset.theme = c.strip_theme;
      this.shell.dataset.view = c.strip_view;
    } else {
      delete this.shell.dataset.theme;
      delete this.shell.dataset.view;
    }
    this.update(true);
  }
  set hass(hass) { this.h = hass; this.update(false); }
  connectedCallback() { this.update(true); }
  disconnectedCallback() {
    this.feed.disconnect();
    this.stopScene();
  }
  stopScene() {
    this.liveScene?.disconnect();
    this.liveScene = null;
  }
  update(force) {
    if (!this.isConnected || !this.h || !this.config) return;
    const c = this.config;
    const language = (c.language === 'auto' ? this.h.language || 'en' : c.language).startsWith('da') ? 'da' : 'en';
    const zone = this.h.config?.time_zone;
    const changed = language !== this.langCode || this.zone !== zone;
    this.langCode = language;
    this.shell.lang = language;
    this.zone = zone;
    const before = this.data;
    const sun = this.h.states?.['sun.sun'];
    const sunChanged = sun !== this.sun;
    this.sun = sun;
    this.feed.update(this.h, c);
    if (this.data && this.data === before) {
      if (force || changed) this.render();
      else if (sunChanged) this.liveScene?.update(c, this.data, this.h);
    }
  }
  render() {
    const data = this.data, c = this.config;
    const fmt = cardFormat(c, data, this.langCode, this.zone);
    const sky = !c.live && c.effects && data.entity && c.show_current;
    const key = [data.condition, data.night, Boolean(sky)].join('/');
    if (key !== this.skyKey) {
      this.shell.querySelector('.wp-sky')?.remove();
      if (sky) this.shell.insertAdjacentHTML('afterbegin', weatherSky(data.condition, data.night));
      this.skyKey = key;
    }
    const hero = Boolean(c.live && c.effects && data.entity && c.show_current);
    this.shell.toggleAttribute('data-hero', hero);
    const headKey = JSON.stringify([hero,data.condition,data.night,data.temperature,data.temperatureUnit,
      data.bearing,data.wind,data.windUnit,data.fallback,data.entity,data.source,this.langCode,c.show_wind,c.show_source,c.show_current,c.precision]);
    if (headKey !== this.headKey) {
      const canvas = this.now.querySelector('.live-hero');
      this.now.innerHTML = headerMarkup(c, data, fmt);
      if (hero) {
        if (canvas) this.now.prepend(canvas);
        else this.now.insertAdjacentHTML('afterbegin','<canvas class="live-hero" width="1152" height="432" aria-hidden="true"></canvas>');
      }
      this.headKey = headKey;
    }
    const futureKey = JSON.stringify([this.zone,this.langCode,this.selected,c.layout,c.strip_view,c.days,c.precision,
      c.show_wind,c.show_rain,c.entity,c.fallback_entity,data.entity,data.days,data.status,data.windUnit,data.precipitationUnit,data.aggregated]);
    if (futureKey !== this.futureKey) {
      this.future.innerHTML = forecastMarkup(c, data, fmt, this.selected);
      this.futureKey = futureKey;
    }
    if (c.live && data.entity) {
      this.liveScene ??= new LiveScene(this.shell);
      this.liveScene.update(c, data, this.h);
    } else this.stopScene();
  }
}

if (!customElements.get('weatherpulse-card')) {
  customElements.define('weatherpulse-card-editor', WeatherPulseEditor);
  customElements.define('weatherpulse-card', WeatherPulseCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type:'weatherpulse-card', name:'WeatherPulse', preview:true,
    description:'Animated five or seven-day forecast with automatic backup.' });
}
