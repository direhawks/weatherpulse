// A small, periodic deep-water wave spectrum. Store the two slope components,
// not a copy of the scenery. Only the moving slopes need sampling each frame.
const paintWater = (() => {
  const N = 256, stride = N * 2, slope = new Float32Array(stride * N);
  let frame, surface, pixels;
  function init() {
    frame = document.createElement('canvas');
    surface = frame.getContext('2d');
    const sine = Float32Array.from({ length: N }, (_, k) => Math.sin(k * 2 * Math.PI / N));
    for (let k = 1; k <= 42; k++) {
      const fx = (k * 73 % 17) - 8, fy = 3 + (k * 37 % 13);
      const amplitude = 0.244 / Math.hypot(fx, fy);
      for (let y = 0, i = 0; y < N; y++) {
        let phase = y * fy + k * k * 7;
        for (let x = 0; x < N; x++, phase += fx) {
          const dh = sine[phase & 255] * amplitude;
          slope[i++] += dh * fx;
          slope[i++] += dh * fy;
        }
      }
    }
  }

  // The shoreline is fixed. Keep a conservative horizontal span for each
  // row, padded for antialiasing and interpolation at the water's edge.
  const shores = new WeakMap();
  function visibleSpans(shore, w, rows, top, h, openSea = false) {
    const cached = shores.get(shore);
    if (cached?.w === w && cached.rows === rows && cached.top === top && cached.openSea === openSea) return cached;
    const mask = document.createElement('canvas');
    mask.width = w;
    mask.height = rows;
    const ctx = mask.getContext('2d', {willReadFrequently:true});
    ctx.setTransform(w/1200, 0, 0, rows/h, 0, -top*rows/h);
    ctx.fill(shore);
    ctx.lineWidth = 6;
    ctx.stroke(shore);
    const rgba = ctx.getImageData(0,0,w,rows).data;
    const left = new Uint16Array(rows).fill(w), right = new Uint16Array(rows);
    for (let y=0; y<rows; y++) {
      const row = y*w*4+3;
      let a=0, b=w;
      while (a<w && !rgba[row+a*4]) a++;
      if (a===w) continue;
      while (b>a && !rgba[row+(b-1)*4]) b--;
      for (let k=Math.max(0,y-2); k<=Math.min(rows-1,y+2); k++) {
        left[k] = Math.max(0, Math.min(left[k],a-2));
        right[k] = Math.min(w, Math.max(right[k],b+2));
      }
    }
    // Upload only the columns containing water. Keep the original sampling
    // grid so cropping cannot shift the wave phase or change reflections.
    const start = Math.min(...left), end = Math.max(...right);
    // Project the fixed shoreline once. Keep the same floating-point
    // additions as the original full-width pass, including hidden columns.
    const size = openSea ? .43 : .71;
    const projection = Array.from({length:rows}, (_,y) => {
      const d = (y + .5) / rows;
      const inverse = 1 / (.35 + .65 * d);
      const step = size * inverse * 1200 / w;
      const depth = h * 2.85 * size * (1 - inverse);
      let u = -w * step * .5;
      for (let x=0; x<left[y]; x++) u += step;
      return {d,step,depth,u};
    });
    const spans = {w,rows,top,left,right,start,end,openSea,projection};

    shores.set(shore,spans);
    return spans;
  }

  // The three bands travel at different speeds and directions. Gravity waves
  // have a phase velocity proportional to the square root of the wavelength.
  function facets(g, s, top, amount, openSea) {
    if (!frame) init();
    const h = 432 - top;
    const w = Math.min(620, Math.max(380, g.canvas.width));
    const rows = Math.min(120, Math.max(1, Math.ceil(h)));
    const spans = visibleSpans(s.shore,w,rows,top,h,openSea);
    const {left,right,start:origin,end:limit} = spans;
    const width = limit - origin;
    if (width <= 0) return spans;
    if (frame.width !== w || frame.height !== rows) {
      frame.width = w;
      frame.height = rows;
      pixels = surface.createImageData(w, rows);
    }
    const data = pixels.data;
    const dusk = s.dusk, dark = s.night, cover = s.cover;
    const shine = (s.shine ?? 0.54) * w;
    const warm = Math.min(1, dusk * (1 - 0.8 * cover));
    const daylight = (1 - .6 * dark) * (1 - .3 * cover);
    const turquoise = ['cliffs','camper','glacier'].includes(s.theme);
    const skyR = daylight * (turquoise ? 185 : 190) + 52 * warm;
    const skyG = daylight * (turquoise ? 246 : 220) - 12 * warm;
    const skyB = daylight * 245 - 72 * warm;
    const sun = (1 - .95 * cover) * (1 - .56 * dark) * (['bridge','waterfall'].includes(s.theme) ? .30 : 1);
    const speed = (.51 + .8 * amount) * s.t;
    const softness = (s.weather === 'fog' ? .4 : 1) * (.8 + .2 * daylight);
    const ripples = .065 + amount * .096;
    for (let y = 0; y < rows; y++) {
      const start = left[y], end = right[y];
      if (start >= end) continue;
      let o = (y*w+start)*4;
      const {d,step,depth} = spans.projection[y];
      const fade = Math.min(1, d * 14) * softness;
      const band = 1 / (w * (.03 + .087 * d + .065 * amount));
      const v0 = depth - speed * 24;
      const v1 = 2.36 * depth - speed * 35 + 50;
      const v2 = 6.05 * depth - speed * 57 + 93;
      const last = slope.length - 1;
      const i0 = (Math.floor(v0) & 255) * stride, j0 = (i0 + stride) & last;
      const i1 = (Math.floor(v1) & 255) * stride, j1 = (i1 + stride) & last;
      const i2 = (Math.floor(v2) & 255) * stride, j2 = (i2 + stride) & last;
      const f0 = v0 - Math.floor(v0), f1 = v1 - Math.floor(v1), f2 = v2 - Math.floor(v2);
      const sparkle = sun * (.94 - .22 * d);
      const short = .1 + .21 * d;
      let u = spans.projection[y].u;
      for (let x = start; x < end; x++, u += step) {
        const a = (Math.floor(u - speed * 9) & 255) * 2;
        const b = (Math.floor(2.36 * u + speed * 17) & 255) * 2;
        const c = (Math.floor(6.05 * u - speed * 18) & 255) * 2;
        const nx = .75 * (slope[i0+a] + f0 * (slope[j0+a] - slope[i0+a]))
                 + .54 * (slope[i1+b] + f1 * (slope[j1+b] - slope[i1+b]))
                 + short * (slope[i2+c] + f2 * (slope[j2+c] - slope[i2+c]));
        const nz = .65 * (slope[i0+a+1] + f0 * (slope[j0+a+1] - slope[i0+a+1]))
                 + .61 * (slope[i1+b+1] + f1 * (slope[j1+b+1] - slope[i1+b+1]))
                 + short * (slope[i2+c+1] + f2 * (slope[j2+c+1] - slope[i2+c+1]));
        // A broad reflected sky and a much tighter specular lobe facing the sun.
        const offset = (x - shine) * band;
        const dx = offset - 1.65 * nx, dz = .7 + d * .45 - nz;
        const denominator = 1 + .63 * offset * offset + dx * dx * 9 + dz * dz * 12;
        const spec = sparkle / (denominator * denominator);
        const diffuse = Math.max(-.22, Math.min(.25, nz * ripples));
        const reflection = spec + Math.max(0, diffuse);
        const alpha = Math.abs(diffuse) + spec;
        if (reflection > 0) {
          const f = spec / alpha, m = reflection / alpha;
          data[o++] = m * skyR + f * (255 - skyR - 48 * dark);
          data[o++] = m * skyG + f * (255 - skyG - warm * 24 - 22 * dark);
          data[o++] = m * skyB + f * (255 - skyB - warm * 84);
        } else {
          data[o++] = 3; data[o++] = 19; data[o++] = 34;
        }
        data[o++] = alpha * fade * 255;
      }
    }
    surface.putImageData(pixels, 0, 0, origin, 0, width, rows);
    g.drawImage(frame, 0, top, 1200, h);
    return spans;
  }

  // Window reflections in water. Positions follow the photographed
  // waterfront on the source plate, from the distant quay to the near shore.
  const lights = {
    tram: [[337,310,4],[365,310,3]],
    pier: [[521,306,5],[731,306,7],[881,306,6],[962,305,5],[1032,307,4]],
    cabin: [[867,302,4],[900,311,7],[931,310,5]],
    lofoten: [
    [631,352,3], [713,359,5], [755,368,3], [802,373,3], [841,378,4],
    [860,378,6], [896,382,7], [913,385,6], [964,387,11], [1015,403,4],
    [1064,393,9], [1133,407,6], [1153,413,5], [1232,418,10], [1357,456,13]
    ],
    boathouse: [[1010,337,6]],
    church: [[907,391,5],[935,392,5],[961,394,5]],
    pond: [[910,354,5],[932,354,5],[967,355,4],[985,354,4]],
    harbour: [[568,363,5],[669,390,5],[509,352,3]]
  };
  function harbour(g, s) {
    const { sin, cos } = Math;
    const t = s.t * (1.7 + 1.8 * s.wind);
    g.save();
    if (s.theme === 'lofoten') {
      g.scale(1200 / 1536, 432 / 508);
      g.translate(0, -2);
    }
    for (const [x, y, width] of lights[s.theme]) {
      for (let i = 0; i < 32; i++) {
        const d = (i + .5 + .45 * sin(x + i * 19)) / 32;
        const phase = i * 7.3 + .14 * x;
        const wave = cos(t * 2.3 - phase + .6 * sin(t * .69 - phase * 7.3));
        const dx = width * (.27 + .65 * d) * (sin(phase * 9.5) + .64 * sin(t + i * 1.3));
        const length = (.6 + .4 * cos(i * 5.2)) * (1 + width * 1.4) * (.8 + d);
        const yy = y + d * Math.min(128, width * 10 + 40) + 1.75 * sin(phase - t);
        g.fillStyle = wave > 0 ? '#fff1aa' : '#1c1832';
        g.globalAlpha = (s.theme === 'lofoten' ? .3 + .7 * s.night : .1 + .75 * s.night) * (.72 - .39 * d) * Math.abs(wave);
        g.fillRect(x + dx - length * .5, yy, length, .66 + width * .074);
      }
    }
    g.restore();
  }

  // Intersecting capillary rings, foreshortened towards the far shore.
  function rain(g, s, top, density, spans) {
    const height = 432 - top, { sin, PI } = Math;
    g.save();
    g.lineWidth = .86;
    g.strokeStyle = '#d7efff';
    g.fillStyle = '#e9f8ff';
    let seed = 5389;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < density * height * 1.25; i++) {
      const age = random() + s.t * (1.29 + random() * .72);
      const cycle = Math.floor(age);
      const t = age - cycle;
      const x = 1200 * ((random() + cycle * .618034) % 1);
      const d = (random() + cycle * .38197) % 1;
      const y = top + height * d;
      const radius = (.4 + d) * (.7 + (t * (1.6 - .6 * t)) * (6 + random() * 10));
      const k = .1 + d * .137;
      // Keep the random sequence intact. Include both strokes, the splash
      // and antialiasing. Near the top the shore may extend above the mask.
      const dy = Math.max(5, radius*k+2);
      if (y-top > dy) {
        const scale = spans.rows / height;
        const first = Math.floor((y-top-dy)*scale);
        const last = Math.min(spans.rows-1, Math.floor((y-top+dy)*scale));
        const lo = (x-radius-3)*spans.w/1200, hi = (x+radius+3)*spans.w/1200;
        let row = first;
        while (row <= last && (hi < spans.left[row] || lo > spans.right[row])) row++;
        if (row > last) continue;
      }
      const a = (1 - t) * (1 - t) * (.22 + d * .36) * (1 - .55 * s.night);
      g.globalAlpha = a;
      g.beginPath();
      g.ellipse(x, y, radius, radius * k, 0, 0, 2 * PI);
      if (t > .15) {
        g.moveTo(x + radius * .65, y);
        g.ellipse(x, y, radius * .65, radius * k * .65, 0, 0, 2 * PI);
      }
      g.stroke();
      if (t < .25) g.fillRect(x, y - sin(t * PI * 4) * 3 * d, 1 + d, 1.2 + d);
    }
    g.restore();
  }

  return function paintWater(g, s) {
    const top = 432 * s.water;
    const sea = ['dunes','faroe','cliffs','harbour','camper','lighthouse','glacier'].includes(s.theme);
    const amount = Math.min(1, (sea ? .43 : ['bridge','waterfall'].includes(s.theme) ? .26 : .08) + .64 * s.wind);
    const spans = facets(g, s, top, amount, sea);
    if (lights[s.theme]) harbour(g, s);
    const shower = { rainy: .72, pouring: 1.6, 'lightning-rainy': 1.3, hail: .66, 'snowy-rainy': .45, exceptional: 1.38 }[s.weather];
    if (shower) rain(g, s, top, shower, spans);
  };
})();
