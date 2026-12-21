// One drawing loop per visible card. Dashboard updates must not reset its clock.
return class LiveScene {
  constructor(shell) {
    this.shell = shell;
    this.time = 0;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.resize = new ResizeObserver(() => this.redraw());
    this.visibility = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.redraw();
    });
    this.redraw = () => {
      if (!this.active) return;
      cancelAnimationFrame(this.frame);
      clearTimeout(this.timer);
      this.last = performance.now();
      this.paint(true);
      this.schedule();
    };
    this.step = now => {
      if (!this.active || !this.visible || document.hidden) return;
      const elapsed = now - this.last;
      if (elapsed >= 40) {
        this.last = now;
        this.time += Math.min(.13, elapsed / 1000);
        this.paint(false);
      }
      this.schedule();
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
    const [id, draw] = scenePainters[config.strip_theme];
    this.state = {...conditions(data.condition), id, draw, iconScale: config.icon_size / 100,
      conditions: data.days.map(d => d.condition)};
    if (!this.active) {
      this.active = this.visible = true;
      this.visibility.observe(this.shell);
      this.motion.addEventListener('change', this.redraw);
      document.addEventListener('visibilitychange', this.redraw);
    }
    this.redraw();
  }

  schedule() {
    if (!this.visible || document.hidden) return;
    if (this.config.animations && !this.motion.matches) this.frame = requestAnimationFrame(this.step);
    else this.timer = setTimeout(this.redraw, 60000);
  }

  paint(force) {
    const s = this.state;
    const minute = Math.floor(Date.now() / 60000);
    if (force || this.minute !== minute) {
      this.minute = minute;
      Object.assign(s, solarPhase(Date.now(), this.sun, this.zone, s.weather));
      if (this.tile) s.tileAspect = 2.2*(this.tile.clientWidth || 100)/(this.tile.clientHeight || 220);
    }
    s.elapsed = this.time - this.changed;
    s.t = this.time;
    if (this.hero) scene(this.hero, s);
    if (force || this.time - this.tileTime >= .08) {
      this.tileTime = this.time;
      this.tiles.forEach((g, i) => miniFrame(g, s.id, i, s));
    }
  }

  disconnect() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.visibility.disconnect();
    this.resize.disconnect();
    this.motion.removeEventListener('change', this.redraw);
    document.removeEventListener('visibilitychange', this.redraw);
    this.active = false;
    this.tile = this.hero = null;
    this.tiles = [];
  }
};
