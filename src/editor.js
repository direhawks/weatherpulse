class WeatherPulseEditor extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.addEventListener("toggle", ({ target }) => {
      if (target.dataset.key === "design") this.updateGallery();
      if (!target.open || !target.matches("details")) return;
      for (const other of root.querySelectorAll("details[open]")) {
        if (other !== target) other.open = false;
      }
    }, true);
    // Keep active sliders and the colour picker in place while HA echoes the config.
    root.addEventListener("input", ({ target }) => {
      if (target.matches('input[type="range"],input[type="color"]')) {
        this.change({ [target.name]: target.type === "range" ? target.valueAsNumber : target.value });
      }
    });
    root.addEventListener("change", ({ target }) => {
      if (target.name === 'category') {
        this.page = 0;
        this.updateGallery();
      } else if (target.name === 'layout' && target.value === '2') {
        const c = cardConfig(this.config);
        if (c.strip_view !== 'classic') this.lastAnimated = c.strip_view;
        this.change({layout:2, strip_view:'classic'});
      } else if (target.matches("select")) {
        this.change({ [target.name]: target.dataset.number ? Number(target.value) : target.value });
      } else if (target.matches('input[type="checkbox"]')) {
        this.change({ [target.name]: target.checked });
      }
    });
    root.addEventListener("click", ({ target }) => {
      const button = target.closest('button');
      if (!button) return;
      if (button.dataset.family) return this.setFamily(button.dataset.family);
      if (button.dataset.theme) return this.change({strip_theme: button.dataset.theme});
      if (button.dataset.step) {
        this.page += Number(button.dataset.step);
        return this.updateGallery();
      }
      const keys = target.closest("button[data-reset]")?.dataset.reset;
      if (keys) this.change(Object.fromEntries(keys.split(" ").map(key => [key, undefined])));
    });
  }

  setConfig(config) {
    this.config = { ...config };
    this.sync();
  }

  set hass(value) {
    this.h = value;
    if (!this.config) return;
    if (this.language !== this.locale || this.native !== this.hasForm) this.sync();
    else if (this.native) this.shadowRoot.querySelector("ha-form").hass = value;
    else this.fillSources();
    this.theme();
  }

  get hasForm() {
    return Boolean(this.h && customElements.get("ha-form"));
  }

  get locale() {
    const lang = this.config.language;
    return (lang && lang !== "auto" ? lang : this.h?.language || "en").startsWith("da") ? "da" : "en";
  }

  change(patch) {
    const next = { ...this.config, ...patch };
    for (const key of Object.keys(patch)) {
      if (patch[key] == null || patch[key] === "") delete next[key];
    }
    this.config = next;
    this.sync();
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: next }, bubbles: true, composed: true
    }));
  }

  theme() {
    const dark = this.h?.themes?.darkMode;
    this.shadowRoot.querySelector("section").style.colorScheme =
      dark == null ? "light dark" : dark ? "dark" : "light";
  }

  fillSources() {
    const root = this.shadowRoot;
    const ids = Object.keys(this.h?.states || {}).filter(id => /^(weather|sensor)\./.test(id));
    const signature = JSON.stringify([ids, ...this.sources.map(([key]) => this.config[key])]);
    if (this.sourceSignature === signature) return;
    this.sourceSignature = signature;
    for (const [key, , domain] of this.sources) {
      const current = this.config[key] || "";
      const select = root.querySelector(`select[name="${key}"]`);
      select.replaceChildren(new Option("—", ""));
      const values = ids.filter(id => id.startsWith(domain + "."));
      if (current && !values.includes(current)) values.push(current);
      for (const id of values) select.add(new Option(id, id));
      select.value = current;
    }
  }

  setFamily(family) {
    const c = cardConfig(this.config);
    if (c.live === (family === 'animated')) return;
    if (family === 'animated') {
      this.lastStandard = c.layout;
      this.change({layout: 2, strip_view: c.strip_view === 'classic' ? this.lastAnimated || DEFAULTS.strip_view : c.strip_view});
    } else {
      this.lastAnimated = c.strip_view;
      const layout = this.lastStandard || 1;
      this.change(layout === 2 ? {layout, strip_view: 'classic'} : {layout});
    }
  }

  updateGallery() {
    const root = this.shadowRoot;
    const c = cardConfig(this.config);
    const gallery = root.querySelector('.gallery');
    const grid = gallery.querySelector('.grid');
    for (const button of root.querySelectorAll('[data-family]')) {
      button.setAttribute('aria-pressed', String((button.dataset.family === 'animated') === c.live));
    }
    gallery.hidden = !c.live;
    if (!c.live || !gallery.closest('details').open) {
      if (grid.childElementCount) grid.replaceChildren();
      this.pageKey = null;
      return;
    }
    const da = this.language === 'da';
    const name = key => STRIP_THEMES[key].name[da ? 0 : 1];
    const filter = gallery.querySelector('[name="category"]');
    const keys = category => {
      const first = ['kridtkysten','coast','cliffs','lofoten','boathouse','lighthouse'];
      const water = [...first,'harbour','pond','islets','reef','pier','waterfall','dunes','bridge','fjord','faroe'];
      const rest = Object.keys(STRIP_THEMES).filter(k => !first.includes(k))
        .sort((a,b) => name(a).localeCompare(name(b), this.language));
      if (category === 'water') return water;
      if (category === 'light') return rest.filter(k => STRIP_THEMES[k].lightTiles);
      if (category === 'retro') return ['diner','steam','camper','tram','pier'];
      return [...first, ...rest];
    };
    let choices = keys(filter.value);
    if (this.selection !== c.strip_theme || this.page == null) {
      if (!choices.includes(c.strip_theme)) {
        filter.value = 'all';
        choices = keys('all');
      }
      this.page = Math.floor(choices.indexOf(c.strip_theme) / 4);
      this.selection = c.strip_theme;
    }
    const pages = Math.ceil(choices.length / 4);
    this.page = (this.page + pages) % pages;
    const pageKey = [filter.value, this.page, this.language].join(':');
    if (pageKey !== this.pageKey) {
      this.pageKey = pageKey;
      grid.innerHTML = choices.slice(this.page*4, this.page*4+4).map(key =>
        `<button type="button" data-theme="${key}"><img alt="" decoding="async" src="data:image/webp;base64,${GALLERY[key]}">${escapeHTML(name(key))}</button>`
      ).join('');
    }
    for (const tile of grid.children) tile.setAttribute('aria-pressed', String(tile.dataset.theme === c.strip_theme));
    gallery.querySelector('.page').textContent = da ? `Side ${this.page+1} af ${pages}` : `Page ${this.page+1} of ${pages}`;
    gallery.querySelector('.current').textContent = (da ? 'Valgt · ' : 'Selected · ') + name(c.strip_theme);
  }

  sync() {
    const root = this.shadowRoot;
    if (this.language !== this.locale || this.native !== this.hasForm) {
      const active = root.querySelector("details[open]")?.dataset.key;
      const focused = root.activeElement?.name;
      this.language = this.locale;
      this.native = this.hasForm;
      this.render();
      this.theme();
      if (active) root.querySelector(`details[data-key="${active}"]`).open = true;
      if (focused === "language") root.querySelector('[name="language"]').focus();
    }
    const cfg = cardConfig(this.config);
    if (this.native) {
      const form = root.querySelector("ha-form");
      const data = Object.fromEntries(this.sources.map(([key]) => [key, cfg[key] || undefined]));
      if (this.sources.some(([key]) => data[key] !== form.data?.[key])) form.data = data;
    } else this.fillSources();
    for (const input of root.querySelectorAll("input,select")) {
      const value = cfg[input.name];
      if (input.type === "checkbox") input.checked = !!value;
      else if (value != null && input.value !== String(value)) input.value = value;
      if (input.type === "range") {
        input.previousElementSibling.textContent = input.value + " " + input.dataset.unit;
      }
    }
    root.querySelector('[name="width"]').parentElement.hidden = !!cfg.auto_width;
    this.updateGallery();
    root.querySelector('[name="layout"]').parentElement.hidden = cfg.live;
    root.querySelector('[name="strip_view"]').parentElement.hidden = !cfg.live;
    root.querySelector('[name="scene_scale"]').parentElement.hidden = !cfg.live || !cfg.show_current || !cfg.effects;
    root.querySelector('[name="forecast_scale"]').parentElement.hidden = !cfg.live;
  }

  render() {
    const da = this.language === "da";
    const t = (d, e) => da ? d : e;
    this.sources = [
      ["entity", t("Primær vejrkilde", "Primary weather source"), "weather"],
      ["fallback_entity", t("Sekundær vejrkilde", "Backup weather source"), "weather"],
      ["temperature_entity", t("Udendørstemperatur", "Outdoor temperature"), "sensor"]
    ];
    const group = (key, label, icon, body) => `
      <details data-key="${key}" name="weatherpulse">
        <summary><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon}"/></svg>${label}</summary>
        <div class="fields">${body}</div>
      </details>`;
    const select = (name, label, options = [], numeric = false) => `
      <label>${label}<select name="${name}" ${numeric ? "data-number='1'" : ""}>
        ${options.map(([value, text]) => `<option value="${value}">${escapeHTML(text)}</option>`).join("")}
      </select></label>`;
    const toggle = (name, label) => `<label class="row">${label}<input type="checkbox" role="switch" name="${name}"></label>`;
    const range = (name, label, min, max, unit = "%") => `
      <label>${label}<output></output><input name="${name}" aria-label="${label}" type="range"
        min="${min}" max="${max}" data-unit="${unit}"></label>`;
    const swatch = (name, label) => `
      <div class="row"><label><input type="color" name="${name}">${label}</label>
      <button type="button" aria-label="${t("Nulstil", "Reset")} ${label}" data-reset="${name}">↺</button></div>`;

    this.pageKey = this.page = null;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;min-width:0;width:100%}
      *{box-sizing:border-box;min-width:0}
      [hidden]{display:none!important}
      section{--fg:light-dark(#192e40,#eaf0f6);--sub:light-dark(#50677b,#a4b4c6);
        --bg:light-dark(#f3f6fc,#19232e);--field:light-dark(#fff,#101923);
        --edge:light-dark(#c2cedb,#364555);--link:light-dark(#006a58,#7cdec5);
        --chosen:color-mix(in srgb,var(--link) 14%,var(--field));--surface:color-mix(in srgb,var(--field) 58%,var(--bg));
        font:500 13px/1.35 system-ui,-apple-system,sans-serif;color:var(--fg);background:var(--bg);
        border:1px solid var(--edge);border-radius:16px;padding:clamp(8px,3%,16px);display:grid;gap:10px;overflow-wrap:anywhere}
      details{border:1px solid color-mix(in srgb,var(--edge) 62%,transparent);border-radius:12px;background:var(--surface)}
      summary{display:flex;align-items:center;gap:11px;min-height:45px;padding:9px 13px;font-size:13.5px;font-weight:540;cursor:pointer;list-style:none;border-radius:11px}
      summary::-webkit-details-marker{display:none}
      summary svg{width:20px;flex:none;stroke:var(--link);stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;fill:none}
      summary:after{content:"›";margin-left:auto;font-size:20px;color:var(--sub)}
      details[open]>summary,summary:hover{color:var(--link);background:var(--chosen)}
      details[open]>summary:after{transform:rotate(90deg)}
      .fields{display:grid;gap:13px;padding:14px;grid-template-columns:minmax(0,1fr)}
      button,select{cursor:pointer;font:inherit;border:1px solid var(--edge);border-radius:9px;background:var(--field);color:var(--fg);padding:10px}
      button{color:var(--link)}select{display:block;width:100%;margin-top:5px}
      small{font-size:12px;line-height:1.55;color:var(--sub)}
      input{accent-color:var(--link);cursor:pointer;margin:0}
      output{float:right;color:var(--link);font-weight:600;font-variant-numeric:tabular-nums}
      input[type=range]{display:block;width:100%;margin-top:5px;height:24px}
      .row,.row label{display:flex;align-items:center;gap:12px;cursor:pointer;min-height:28px}
      .row{justify-content:space-between}
      .row button{padding:0;width:34px;min-height:32px;font-size:19px}
      input[type=color]{height:32px;width:44px;background:transparent;padding:0;border:0}
      input::-webkit-color-swatch-wrapper{padding:0}
      input::-webkit-color-swatch{border-radius:8px;border:1px solid var(--edge)}
      input[type=checkbox]{appearance:none;flex:none;width:36px;height:21px;border-radius:14px;background:var(--sub);padding:3px}
      input[type=checkbox]:before{display:block;content:"";background:var(--field);width:15px;height:15px;border-radius:50%}
      input:checked{background:var(--link)}
      input:checked:before{transform:translateX(15px)}
      .families,.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .families button{padding:9px 5px}
      .gallery{display:grid;gap:10px}
      .grid button{position:relative;padding:0 0 7px;overflow:hidden;color:var(--fg)}
      .grid img{display:block;width:100%;aspect-ratio:2.9;object-fit:cover;margin-bottom:6px}
      button[aria-pressed=true]{border-color:var(--link);color:var(--link);background:var(--chosen)}
      .grid button[aria-pressed=true]:after{content:"✓";position:absolute;right:5px;top:5px;background:var(--link);color:var(--field);border-radius:50%;width:21px;line-height:21px}
      .pager{display:flex;align-items:center;justify-content:space-between}
      .pager button{padding:2px 14px;font-size:21px}
      .current{color:var(--link)}
      :focus-visible{outline:2px solid var(--link);outline-offset:2px}
    </style>
    <section lang="${this.language}">
      ${group("sources", t("Vejrkilder og sprog", "Weather sources and language"), "M6 17a4 4 0 0 1-1-8 7 7 0 0 1 13 1 3.5 3.5 0 1 1 0 7Z", `
        ${this.native ? "<ha-form></ha-form>" : this.sources.map(([key, label]) => select(key, label)).join("")}
        <small>${t("Den sekundære kilde og temperatursensoren er valgfrie. Kortet skifter selv tilbage til den primære kilde.", "The backup source and temperature sensor are optional. The card returns to the primary source automatically.")}</small>
        ${select("language", t("Sprog", "Language"), [["auto", "Home Assistant"], ["da", "Dansk"], ["en", "English"]])}`)}
      ${group("design", t("Design og størrelse", "Design and size"), "M3 4h8v9H3z M15 4h6v5h-6z M3 17h8v3H3z M15 13h6v7h-6z", `
        <div class="families" role="group" aria-label="${t("Designtype","Design type")}">
          <button type="button" data-family="animated">${t("Animerede temaer","Animated themes")}</button>
          <button type="button" data-family="standard">${t("Almindelige layouts","Standard layouts")}</button>
        </div>
        ${select("layout", "Layout", LAYOUTS.map((pair,i) => [i+1, i===1 ? t("Vejrstriber · Klassisk","Weather strips · Classic") : pair[da ? 0 : 1]]), true)}
        <div class="gallery">
          ${select("category", t("Vis temaer","Show themes"), [["all",t("Alle","All")],["water",t("Kyst og vand","Coast and water")],["light",t("Lette","Light")],["retro","Retro"]])}
          <div class="grid"></div>
          <div class="pager">
            <button type="button" data-step="-1" aria-label="${t("Forrige side","Previous page")}">‹</button>
            <small class="page" aria-live="polite"></small>
            <button type="button" data-step="1" aria-label="${t("Næste side","Next page")}">›</button>
          </div>
          <small class="current" aria-live="polite"></small>
        </div>
        ${select("strip_view", t("Prognosevisning","Forecast view"), Object.entries(STRIP_VIEWS).filter(([key])=>key!=="classic").map(([key,names]) => [key,names[da ? 0 : 1]]))}
        ${select("days", t("Antal dage", "Number of days"), [5,7].map(n => [n, n+t(" dage", " days")]), true)}
        ${toggle("auto_width", t("Automatisk bredde", "Automatic width"))}
        ${range("width", t("Kortbredde", "Card width"), 200, 1200, "px")}
        ${range("scale_x", t("Bredde", "Width"), 60, 150)}
        ${range("scale_y", t("Højde", "Height"), 60, 150)}
        ${range("scene_scale", t("Animation øverst", "Top animation"), 70, 150)}
        ${range("forecast_scale", t("Prognose", "Forecast"), 75, 140)}
        ${range("text_size", t("Tekststørrelse", "Text size"), 75, 135)}
        ${range("icon_size", t("Ikonstørrelse", "Icon size"), 75, 135)}
        ${range("padding", t("Indvendig afstand", "Padding"), 0, 32, "px")}
        ${range("radius", t("Afrundede hjørner", "Corner radius"), 0, 36, "px")}
        <button type="button" data-reset="auto_width width scale_x scale_y scene_scale forecast_scale text_size icon_size padding radius">${t("Nulstil størrelse", "Reset size")}</button>`)}
      ${group("margins", t("Ydre marginer", "Outer margins"), "M3 3h18v18H3z M7 7h10v10H7z", `
        ${range("margin_top", t("Top", "Top"), 0, 64, "px")}
        ${range("margin_right", t("Højre", "Right"), 0, 64, "px")}
        ${range("margin_bottom", t("Bund", "Bottom"), 0, 64, "px")}
        ${range("margin_left", t("Venstre", "Left"), 0, 64, "px")}
        <button type="button" data-reset="margin_top margin_right margin_bottom margin_left">${t("Nulstil marginer", "Reset margins")}</button>`)}
      ${group("colours", t("Farver", "Colours"), "M12 3a9 9 0 1 0 0 18c3 0-1-5 3-5h2a5 5 0 0 0 5-5c0-5-5-8-10-8Z M7 12h.6 M10 8h.6 M15 8h.6 M18 11h.6", `
        ${swatch("background", t("Baggrund", "Background"))}
        ${range("opacity", t("Opacitet", "Opacity"), 0, 100)}
        ${swatch("text_color", t("Tekst", "Text"))}
        ${swatch("muted_color", t("Sekundær tekst", "Secondary text"))}
        ${swatch("warm_color", t("Højeste temperatur", "High temperature"))}
        ${swatch("cold_color", t("Laveste temperatur", "Low temperature"))}
        ${swatch("rain_color", t("Nedbør", "Precipitation"))}
        <button type="button" data-reset="background opacity text_color muted_color warm_color cold_color rain_color">${t("Nulstil farver", "Reset colours")}</button>`)}
      ${group("display", t("Visning", "Display"), "M2 12Q12-3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0", `
        ${toggle("show_current", t("Vejret nu", "Current weather"))}
        ${toggle("show_source", t("Aktiv vejrkilde", "Active weather source"))}
        ${toggle("show_wind", t("Vind", "Wind"))}
        ${toggle("show_rain", t("Nedbør", "Precipitation"))}
        ${select("precision", t("Temperatur", "Temperature"), [[0, t("Hele grader", "Whole degrees")], [1, t("Én decimal", "One decimal place")]], true)}`)}
      ${group("motion", t("Animationer", "Animations"), "M2 8h11a3 3 0 1 0-3-3 M2 12h17a2.5 2.5 0 1 0 0-5 M2 16h11a3 3 0 1 1-3 3", `
        ${toggle("animations", t("Bevægelse", "Motion"))}
        ${toggle("weather_tint", t("Vejrafhængige baggrundsfarver", "Weather-dependent forecast backgrounds"))}
        ${toggle("effects", t("Vejreffekter i baggrunden", "Background weather effects"))}
        <small>${t("Animationerne følger enhedens indstilling for reduceret bevægelse.", "Animations respect your device’s reduced motion setting.")}</small>`)}
    </section>`;
    this.sourceSignature = null;
    if (!this.native) return;
    const form = this.shadowRoot.querySelector("ha-form");
    form.hass = this.h;
    form.data = {};
    form.schema = this.sources.map(([name, label, domain]) => ({
      name, label, required: name === "entity", selector: { entity: { domain } }
    }));
    form.computeLabel = field => field.label;
    form.addEventListener("value-changed", event => {
      event.stopPropagation();
      form.data = event.detail.value;
      this.change(Object.fromEntries(this.sources.map(([key]) => [key, form.data[key]])));
    });
  }
}
