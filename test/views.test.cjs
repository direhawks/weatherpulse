const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const code = ["config", "forecast"].map(name =>
  fs.readFileSync(path.join(__dirname, "../src/" + name + ".js"), "utf8")
).join("\n");
const { cardConfig, curve, STRIP_THEMES } = vm.runInNewContext(code + "\n({cardConfig, curve, STRIP_THEMES})");

test("Forecast tint is opt-in", () => {
  for (const value of [undefined, false, "true", true])
    assert.equal(cardConfig({weather_tint:value}).weather_tint, value === true);
});

test("Weather strips defaults are safe for older cards and invalid settings", () => {
  for (const input of [{ layout: 2 }, { strip_theme: "constructor", strip_view: "missing" }]) {
    const config = cardConfig(input);
    assert.equal(config.strip_theme, "fjord");
    assert.equal(config.strip_view, "curve");
    assert.ok(config.compact);
  }
  assert.equal(cardConfig({ strip_view: "classic" }).live, false);
  assert.equal(cardConfig({ layout: 1, strip_view: "curve" }).live, false);
});

test("Theme palettes respect overrides and both scales have independent limits", () => {
  const config = cardConfig({
    strip_theme: "paper", strip_view: "full", background: "#153146",
    scene_scale: 30, forecast_scale: 180
  });
  assert.equal(config.background, "#153146");
  assert.equal(config.warm_color, cardConfig({ strip_theme: "paper" }).warm_color);
  assert.equal(config.scene_scale, 70);
  assert.equal(config.forecast_scale, 140);
  assert.ok(config.live && !config.compact);
  assert.equal(cardConfig({ scene_scale: 145 }).forecast_scale, 100);
});

test("Seasonal themes have distinct bilingual names, usable tile painters and editable palettes", () => {
  const seasonal = Object.entries(STRIP_THEMES).filter(([, theme]) => theme.seasonal);
  assert.equal(seasonal.length, 21);
  for (const locale of [0, 1]) {
    const labels = seasonal.map(([, theme]) => theme.name[locale].trim());
    assert.ok(labels.every(Boolean));
    assert.equal(new Set(labels).size, seasonal.length);
  }
  for (const [strip_theme, theme] of seasonal) {
    assert.ok(Object.hasOwn(STRIP_THEMES, theme.photoTiles), strip_theme);
    assert.ok(!STRIP_THEMES[theme.photoTiles].photoTiles, strip_theme);
    const cfg = cardConfig({ strip_theme, warm_color: "#173848", days: 7 });
    assert.equal(cfg.strip_theme, strip_theme);
    assert.equal(cfg.background, theme.colours.background);
    assert.equal(cfg.warm_color, "#173848");
    assert.equal(cfg.days, 7);
    assert.equal(cfg.strip_view, "curve");
  }
});

test("Curve leaves gaps for missing lows without breaking the high series", () => {
  const days = [{ high: 1, low: 0 }, { high: 1 }, { high: 1, low: 0 }];
  const svg = curve(days, n => n, null, true);
  const paths = [...svg.matchAll(/<path d="([^"]*)" stroke="var\(--(cold|warm)\)"/g)];
  const count = (series, symbol) => paths.filter(p => p[2] === series)
    .reduce((n, p) => n + p[1].split(symbol).length - 1, 0);
  assert.equal(count("cold", "C"), 0);
  assert.equal(count("cold", "h.001"), 2);
  assert.equal(count("warm", "C"), 2);
  assert.equal(count("warm", "h.001"), 3);
  assert.doesNotMatch(svg, /NaN|undefined/);
});

test("Water spans include a margin and are cached only for matching shore geometry", () => {
  const waves = fs.readFileSync(path.join(__dirname, "../src/nature/waves.js"), "utf8");
  const document = { createElement: () => ({ getContext: () => ({
    setTransform(){}, fill(){}, stroke(){},
    getImageData(x,y,w,h){
      const data = new Uint8ClampedArray(w*h*4);
      data[4*(w*3+5)+3] = 255;
      return {data};
    }
  }) }) };
  const spans = vm.runInNewContext(waves.replace("return function paintWater", "return visibleSpans; function paintWater") + "\npaintWater", {document});
  const shore = {};
  const view = spans(shore,12,8,424,8);
  assert.equal(view.start,3);
  assert.equal(view.projection.length,8);
  const row=view.projection[1];
  let u=-6*row.step;
  for(let x=0;x<3;x++)u+=row.step;
  assert.equal(row.u,u);
  assert.equal(view.end,8);
  assert.equal(view.left[1],3);
  assert.equal(view.right[5],8);
  assert.equal(view.right[6],0);
  assert.equal(spans(shore,12,8,424,8),view);
  assert.notEqual(spans({},12,8,424,8),view);
  assert.notEqual(spans(shore,12,8,424,8,true).projection[1].step,row.step);
  assert.notEqual(spans(shore,12,8,420,12),view);
});

test("Light scenes have unique labels, valid forecast motifs and matching palettes", () => {
  const entries = Object.entries(STRIP_THEMES).filter(([,theme]) => theme.lightTiles);
  assert.equal(entries.length,10);
  const source = fs.readFileSync(path.join(__dirname, "../src/scenes/posters.js"), "utf8");
  const inks = vm.runInNewContext(source + "\nposterInks");
  for (const locale of [0,1]) assert.equal(new Set(entries.map(([,t]) => t.name[locale])).size,10);
  for (const [strip_theme, theme] of entries) {
    assert.ok(Object.hasOwn(STRIP_THEMES, theme.lightTiles));
    assert.equal(inks[strip_theme].length,6);
    assert.equal(cardConfig({strip_theme}).strip_theme,strip_theme);
    assert.equal(cardConfig({strip_theme,background:"#102030"}).background,"#102030");
  }
});

test('Kridtkysten follows the shared clock, including pause and visibility', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/scenes/live.js'), 'utf8');
  const timers = [], rates = [];
  const Scene = vm.runInNewContext('(() => {' + src + '})()', {
    document: {hidden: false}, setTimeout: (_, ms) => timers.push(ms), setInterval: () => assert.fail()
  });
  const clock = {subscribe(_, cap) { rates.push(Math.min(this.rate, cap)); }};
  const scene = Object.assign(Object.create(Scene.prototype), {
    host: {pulseFrameClock: clock}, visible: true, config: {animations: true},
    motion: {matches: false}, photo: {key: 'kridtkysten'}
  });
  for (const rate of [10, 15, 20, 25, 30, 45, 60, 0]) {
    clock.rate = rate;
    scene.schedule();
  }
  scene.visible = false;
  clock.rate = 60;
  scene.schedule();
  assert.deepEqual(rates, [10, 15, 20, 25, 30, 45, 60]);
  assert.deepEqual(timers, [60000]);
  scene.visible = true;
  scene.photo.key = 'cliffs';
  scene.schedule();
  assert.equal(rates.at(-1), 25);
});

test('each animated theme has one compact WebP thumbnail', () => {
  const gallery = require('../src/gallery.json');
  assert.deepEqual(Object.keys(gallery).sort(), Object.keys(STRIP_THEMES).sort());
  for (const value of Object.values(gallery)) {
    const bytes = Buffer.from(value, 'base64');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length < 16384);
  }
});
