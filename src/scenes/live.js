// One drawing loop per visible card. Dashboard updates must not reset its clock.
return class LiveScene {
  constructor(shell) {
    this.shell = shell;
    this.host = shell.getRootNode().host;
    this.time = 0;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.resize = new ResizeObserver(() => this.redraw());
    this.visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.redraw();
    });
    this.redraw = () => {
      if (!this.active) return;
      this.unsubscribe?.();
      this.unsubscribe = null;
      clearTimeout(this.timer);

      this.last = performance.now();
      this.paint(true);
      this.schedule();
    };
    this.step = now => {
      if (!this.active || !this.visible || document.hidden) return;
      const elapsed = now - this.last;
      if (elapsed >= 1) {
        this.last = now;
        this.time += Math.min(.13, elapsed / 1000);
        this.paint(false);
      }
    };
  }

  update(config, data, hass) {
    const hero = this.shell.querySelector('.live-hero');
    const tiles = Array.from(this.shell.querySelectorAll('.live-tile'));
    if (!hero && !tiles.length) return this.disconnect();
    this.hero = hero?.getContext('2d', {alpha:false});
    this.tiles = tiles.map(tile => tile.getContext('2d', {alpha:false}));
    if (this.tile !== tiles[0]) {
      if (this.tile) this.resize.unobserve(this.tile);
      this.tile = tiles[0];
      if (this.tile) this.resize.observe(this.tile);
    }
    this.config = config;
    this.zone = hass.config?.time_zone;
    this.sun = hass.states?.['sun.sun'];
    if (this.state?.weather !== data.condition) this.changed = this.time;
    const theme = config.strip_theme;
    const {photoTiles,lightTiles} = STRIP_THEMES[theme];
    const [id, draw] = scenePainters[photoTiles || lightTiles || theme];
    // Use the tile theme as an immediate fallback while the photo decodes.
    const photoKey = hero && photoTiles ? theme : null;
    if ((this.photo?.key ?? null) !== photoKey) {
      this.photo?.disconnect();
      this.photo = !photoKey ? null : STRIP_THEMES[theme].chalk
        ? createChalkScene(this.redraw) : createNature(photoKey, this.redraw);
    }
    if (hero) {
      const chalk = STRIP_THEMES[theme].chalk;
      const width = chalk ? 960 : photoKey ? 1296 : 1152;
      if (hero.height !== (chalk ? 360 : 432)) hero.height = chalk ? 360 : 432;
      if (hero.width !== width) hero.width = width;
      if (hero.dataset.photo && hero.dataset.photo !== theme) {
        delete hero.dataset.photo;
        delete hero.dataset.month;
      }
      if (this.photo?.focus) hero.style.objectPosition = this.photo.focus + '% center';
      else hero.style.removeProperty('object-position');
    }
    this.photo?.setWind(data.wind, data.windUnit, data.bearing, data.cloudCoverage);
    this.state = {...conditions(data.condition), id, draw, poster:lightTiles ? theme : null, iconScale: config.icon_size / 100,
      conditions: data.days.map(d => d.condition)};
    if (!this.active) {
      this.active = this.visible = true;
      this.visibility.observe(this.shell);
      this.host.addEventListener('pulse-clock-change', this.redraw);
      this.motion.addEventListener('change', this.redraw);
      document.addEventListener('visibilitychange', this.redraw);
    }
    this.redraw();
  }

  schedule() {
    if (!this.visible || document.hidden) return;
    const clock = this.host.pulseFrameClock;
    if (!this.config.animations || this.motion.matches || clock?.rate === 0) {
      this.timer = setTimeout(this.redraw, 60000);
    } else if (clock) {
      this.unsubscribe = clock.subscribe(this.step, this.photo?.key === "kridtkysten" ? 60 : 25);
    } else {
      this.timer = setInterval(() => this.step(performance.now()), 40);
    }
  }

  paint(force) {
    const s = this.state;
    const now = Date.now(), minute = Math.floor(now / 60000);
    if (force || this.minute !== minute) {
      this.minute = minute;
      Object.assign(s, solarPhase(now, this.sun, this.zone, s.weather));
      this.photo?.setMonth(s.month);
      if (this.tile) s.tileAspect = 2.2*(this.tile.clientWidth || 100)/(this.tile.clientHeight || 220);
    }
    s.elapsed = this.time - this.changed;
    s.t = this.time;
    if (this.hero) {
      if (this.photo?.ready) {
        this.photo.paint(this.hero, s, !this.config.animations || this.motion.matches || this.host.pulseFrameClock?.rate === 0,
          this.host.pulseFrameClock?.rate ?? 25);
        if (this.hero.canvas.dataset.photo !== this.photo.key) this.hero.canvas.dataset.photo = this.photo.key;
        if (this.photo.seasonal && this.hero.canvas.dataset.month !== String(s.month))
          this.hero.canvas.dataset.month = s.month;
      } else {
        if (this.hero.canvas.dataset.photo) {
          delete this.hero.canvas.dataset.photo;
          delete this.hero.canvas.dataset.month;
        }
        scene(this.hero, s);
      }
    }
    if (force || this.time - this.tileTime >= .08) {
      this.tileTime = this.time;
      this.tiles.forEach((g, i) => miniFrame(g, s.id, i, s));
    }
  }

  disconnect() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    clearTimeout(this.timer);
    this.visibility.disconnect();
    this.resize.disconnect();
    this.host.removeEventListener('pulse-clock-change', this.redraw);
    this.motion.removeEventListener('change', this.redraw);
    document.removeEventListener('visibilitychange', this.redraw);
    this.active = false;
    this.photo?.disconnect();
    this.photo = null;
    this.tile = this.hero = null;
    this.tiles = [];
  }
};
