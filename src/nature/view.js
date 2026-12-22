// One lit landscape per active card. The themes share the atmospheric
// textures and wave spectrum, but not the card's image, lighting or snow cover.
const windFactors = new Map([
  ['km/h', 1], ['km/t', 1], ['mph', 1.609344], ['m/s', 3.6], ['ft/s', 1.09728],
  ['kn', 1.852], ['kt', 1.852], ['knots', 1.852]
]);
return class NatureView {
  constructor(key, redraw) {
    this.key = key;
    this.focus = landscapes[key].focus;
    this.seasonal = Boolean(STRIP_THEMES[key].seasonal);
    if (this.seasonal) this.botany = createBotany();
    this.redraw = redraw;
  }

  // A month may change the light and vegetation without changing the photo.
  // Decode only the selected season, and ignore stale image load callbacks.
  setMonth(month) {
    const frame = this.seasonal ? months[month-1].frame : 'fixed';
    if (frame === this.frame) return;
    this.disconnect();
    this.frame = frame;
    this.ready = false;
    this.lightKey = null;
    this.image = new Image();
    this.image.onload = () => {
      this.ready = true;
      this.redraw();
    };
    this.image.src = backgrounds[this.key][frame];
  }

  disconnect() {
    if (this.image) this.image.onload = null;
  }

  setWind(value, unit) {
    const factor = windFactors.get(String(unit).toLowerCase());
    this.wind = Number.isFinite(value) && factor ? bound(value * factor / 65) : null;
  }

  // Re-light only when the weather or light changes. The cached image retains
  // fine landscape texture and warm harbour lights during blue hour.
  light(s) {
    const night = s.night, cover = s.cover;
    const cold = s.weather === 'snowy' || s.weather === 'snowy-rainy';
    const mist = s.weather === 'fog' ? 1 : 0;
    const lofoten = this.key === 'lofoten';
    const saturation = 1.045 - .41*night - .38*cover - .09*cold;
    const base = lofoten ? 1.48 - .45*night
      : 1 - .34*cover*(.54 + .46*s.storm) + .1*cold - .045*cover;
    const dark = night * (lofoten ? .06 : 1);
    const r = (base + .123*s.dusk - .065*cover) * (1 - .87*dark);
    const g = (base + .027*s.dusk) * (1 - .748*dark);
    const b = (base + .106*cover - .112*s.dusk) * (1 - .53*dark);
    this.terrain ??= make(1296,432);
    const ctx = this.terrain.getContext('2d', {alpha:false,willReadFrequently:true});
    ctx.drawImage(this.image, 0, 0, 1296, 432);
    const pixels = ctx.getImageData(0, 0, 1296, 432), data = pixels.data;
    const frost = cold ? ctx.createImageData(1296,432) : null;
    for (let i=0; i<data.length; i+=4) {
      const red=data[i], green=data[i+1], blue=data[i+2];
      if (lofoten && red>110 && red>blue*1.36) continue;
      const brightness = .246*red + .65*green + .104*blue;
      const gray = brightness * (1 - saturation);
      data[i]   = (gray + red*saturation)*r + mist*13;
      data[i+1] = (gray + green*saturation)*g + mist*17 + night*3;
      data[i+2] = (gray + blue*saturation)*b + mist*18 + night*11;
      if (frost) {
        const light = 148 + brightness*.46;
        frost.data[i]   = light*(1 - night*.77);
        frost.data[i+1] = light*(1 - night*.66) + 10;
        frost.data[i+2] = light*(1 - night*.49) + 17;
        frost.data[i+3] = 235*smooth(10,110,brightness);
      }
    }
    ctx.putImageData(pixels, 0, 0);
    this.snow = null;
    if (frost) {
      this.snow = make(1296,432);
      const snow = this.snow.getContext('2d');
      snow.putImageData(frost,0,0);
      // Leave moving water and open sky free of settled snow.
      snow.globalCompositeOperation = 'destination-out';
      snow.scale(1296/1200,1);
      snow.fill(s.shore);
      if (s.horizon) snow.fill(s.horizon);
    }
  }

  paint(g, state, still) {
    const {day, dusk, arc, cloud, weather, elapsed, t} = state;
    const night = 1 - day;
    const s = {
      ...landscapes[this.key], theme:this.key, t, weather, still,
      arc, night, dusk, cover:cloud, wind:this.wind ?? state.wind,
      storm:/lightning|pouring|exceptional|hail/.test(weather),
      sun:day*(1-cloud*.96), solar:state.night ? 0 : sin(arc*PI),
      fog:weather==='fog' ? 1 : weather==='snowy' ? .39 : /rain|pour/.test(weather) ? .28 : .04
    };
    if (this.seasonal) seasonalState(s,state);
    const lightKey = [weather, s.month, Math.round(s.night*200), Math.round(s.dusk*200),
      this.seasonal && Math.round(s.solar*40)].join('/');
    if (this.lightKey !== lightKey) {
      if (this.seasonal) gradeSeason(this,s);
      else this.light(s);
      this.lightKey = lightKey;
    }
    g.save();
    g.setTransform(g.canvas.width/1200,0,0,g.canvas.height/432,0,0);
    g.drawImage(this.terrain,0,0,1200,432);
    if (this.snow) {
      g.globalAlpha = this.seasonal
        ? s.snow * (still ? 1 : .35 + .65*smooth(0,5,elapsed))
        : (weather==='snowy' ? .84 : .25) * (still ? 1 : .47 + .53*smooth(0,25,elapsed));
      g.drawImage(this.snow,0,0,1200,432);
      g.globalAlpha = 1;
    }
    atmosphere(g,s,this);
    landmarks(g,s);
    mist(g,s);
    if(s.style) special(g,s);
    this.botany?.(g,s);
    paintWildlife(g,s);
    paintWeather(g,s);
    g.restore();
  }
};
