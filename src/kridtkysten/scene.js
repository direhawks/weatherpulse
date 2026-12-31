// Private state for one card. The host supplies the only animation clock.
function createChalkScene(redraw) {
  function make(w, h) {
    let c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  const W = 960,
    H = 360,
    T = Math.PI * 2,
    S = Math.sin,
    C = Math.cos,
    cl = (x) => Math.max(0, Math.min(1, x)),
    mix = (a, b, f) => a + (b - a) * f;
  let seed = 17,
    R = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    g,
    m,
    p,
    w,
    d,
    wind,
    cover,
    t = 0,
    drift = 0,
    night,
    storm,
    snow,
    rain;
  const covers = [0, 19, 44, 77, 100, 21, 80, 74, 68, 95, 100, 64, 96, 100, 87, 83, 98, 90, 100],
    winds = [2, 4, 5, 6, 5, 2, 1, 3, 5, 9, 10, 3, 6, 19, 6, 11, 14, 25, 35];
  function box(x, y, a, b, k) {
    g.fillStyle = k;
    g.fillRect(x, y, a, b);
  }
  function line(x, y, u, v, k, z = 1) {
    g.strokeStyle = k;
    g.lineWidth = z;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
  }
  function oval(x, y, a, b, k, r = 0) {
    g.fillStyle = k;
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, T);
    g.fill();
  }
  function poly(k, ...a) {
    g.beginPath();
    g.moveTo(a[0], a[1]);
    for (let j = 2; j < a.length; j += 2) g.lineTo(a[j], a[j + 1]);
    g.closePath();
    g.fillStyle = k;
    g.fill();
  }
  function grad(y, h, ...k) {
    let f = g.createLinearGradient(0, y, 0, h);
    k.forEach((v, j) => f.addColorStop(j / (k.length - 1), v));
    return f;
  }
  function glow(x, y, r, k) {
    let f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, k);
    f.addColorStop(1, '#fedba000');
    box(x - r, y - r, 2 * r, 2 * r, f);
  }
  function at(x, y, s, fn, r = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(s, s);
    fn();
    g.restore();
  }
  const noise = Float32Array.from({ length: 65536 }, R),
    parts = Array.from({ length: 1600 }, () => [R(), R(), R(), R()]);
  let layers = {},
    clouds = [];
  function layer(fn, x = W, y = H) {
    let a = make(x, y),
      q = g;
    g = a.getContext('2d');
    fn();
    g = q;
    return a;
  }
  const smooth = (x) => {
    x = cl(x);
    return x * x * (3 - 2 * x);
  };
  let atmosphere = [];
  function cloudField(n) {
    const width = 800,
      height = 188,
      len = width * height,
      field = new Float32Array(len),
      light = new Float32Array(len);
    function value(x, y, period) {
      let a = Math.floor(x),
        b = Math.floor(y),
        f = smooth(x - a),
        k = smooth(y - b),
        u = (a + period * 10) % period,
        v = (u + 1) % period,
        l = (b * 811 + n * 13583) & 65535;
      return (
        mix(
          mix(noise[(l + u) & 65535], noise[(l + v) & 65535], f),
          mix(noise[(l + 811 + u) & 65535], noise[(l + 811 + v) & 65535], f),
          k,
        ) - 0.5
      );
    }
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        let a = x / width,
          b = y / width,
          dx = value(a * 5, b * 5 + 17, 5),
          dy = value(a * 7, b * 8 + 32, 7);
        a += 0.071 * dx + 0.014 * value(a * 23, b * 23 + 17, 23);
        b += 0.049 * dy + 0.009 * value(a * 37, b * 38 + 22, 37);
        let s = 0,
          h = n ? 4 : 6,
          r = 1;
        for (let k = 0; k < 8; k++) {
          s += r * value(a * h, b * h * (n ? 1.65 : 2.55) + k * 13.72, h);
          r *= 0.58;
          h *= 2;
        }
        field[x + width * y] = s;
      }
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        let j = x + width * y,
          v = field[j],
          shade = 0;
        for (let k of [1, 3, 7, 17, 31])
          shade += (field[Math.max(0, y - k) * width + ((x + k) % width)] - v) * 0.19;
        light[j] = shade;
      }
    return { field, light };
  }
  function cloudTex(n) {
    const { field, light } = atmosphere[n] ?? (atmosphere[n] = cloudField(n));
    return layer(
      () => {
        let a = g.createImageData(800, 188),
          b = a.data,
          f = cover / 100;
        for (let j = 0; j < field.length; j++) {
          let depth = field[j] + 1.12 * (f - 0.5) + 0.07,
            opacity = mix(smooth((depth + 0.08) / 0.25), 1, smooth((f - 0.78) / 0.22)) * smooth(f / 0.19);
          let litEdge = 1 - smooth((depth - 0.012) / 0.45),
            fall = j / field.length;
          let br =
            (night ? 46 : d === 2 ? 123 : 203) -
            (night ? 21 : 123) * f * f +
            (litEdge * 0.58 - light[j] * 0.93) * (night ? 48 : 93) +
            fall * (night ? 21 : 37) +
            field[j] * (night ? 12 : 19);
          let q = j * 4;
          b[q] = br + (d === 2 ? 32 : 0);
          b[q + 1] = br + (d === 2 ? 5 : 12);
          b[q + 2] = br + (night ? 36 : d === 2 ? 1 : 24);
          b[q + 3] = 255 * opacity * (n ? 0.87 : 0.93);
        }
        g.putImageData(a, 0, 0);
      },
      800,
      188,
    );
  }
  let skyCacheId = '';
  function sky() {
    const id = [d, sunX, sunY, night ? p : 0].join('/');
    if (id !== skyCacheId) {
      skyCacheId = id;
      layers.fixedSky = layer(
        () => {
          g.drawImage(layers.sky, 0, 0);
          let x = sunX,
            y = sunY;
          if (night) {
            let a = (1 - C(T * p)) / 2;
            glow(x, y, 86, 'rgba(172,216,255,' + 0.4 * a + ')');
            g.save();
            g.beginPath();
            for (let j = -25; j < 25; j++) {
              let v = Math.sqrt(625 - (j + 0.5) ** 2);
              g.rect(x + (p < 0.5 ? 1 - 2 * a : -1) * v, y + j, 2 * v * a, 1.1);
            }
            g.clip();
            g.drawImage(moonImg, x - 25, y - 25, 50, 50);
            g.restore();
          } else {
            glow(x, y, 125, '#ffe698df');
            glow(x, y, 48, '#ffec9cff');
            oval(x, y, 19, 19, '#fffde1');
          }
        },
        960,
        208,
      );
    }
    g.drawImage(layers.fixedSky, 0, 0);
    if (cover)
      clouds.forEach((a, j) => {
        let b = (((drift * (j ? 1 : 0.54)) % 1180) + 1180) % 1180;
        g.globalAlpha = j ? 0.96 : 0.92;
        if (b > 0) g.drawImage(a, b - 1180, 0);
        if (b < 960) g.drawImage(a, b, 0);
        g.globalAlpha = 1;
      });
  }

  let sunX,
    sunY,
    wet = [],
    season,
    cloudId = '',
    skyId = '',
    gradeId = '';
  const seasonMap = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3];
  const bank = [
    [0, 207, 432],
    [0, 223, 725],
    [0, 250, 650],
    [0, 291, 453],
    [0, 353, 217],
  ];
  function pointSun(im) {
    let tx = 265,
      ty = d === 2 ? 173 : 64,
      best = -1e9;
    for (let y = 31; y < 184; y += 5)
      for (let x = 96; x < 642; x += 5) {
        let v = -(Math.abs(x - tx) * 0.58 + Math.abs(y - ty));
        if (v < best) continue;
        for (let a = -24; a <= 24; a += 6)
          for (let b = -24; b <= 24; b += 6)
            if (a * a + b * b <= 576) v -= im[((y + a) * W + x + b) * 4 + 3] * 0.04;
        if (v > best) {
          best = v;
          sunX = x;
          sunY = y;
        }
      }
  }
  function colorize() {
    const src = images[season];
    layers.land = layer(() => {
      g.drawImage(src, 0, 0, W, H);
      const a = g.getImageData(0, 0, W, H),
        b = a.data;
      pointSun(b);
      let sat = [0.55, 0.63, 0.52, 0.86, 1.02, 1.02, 1.06, 1.03, 1.02, 0.96, 0.58, 0.72][m],
        dim = 1 - cover * 0.0029,
        amb = night ? 0.48 : d === 2 ? 0.86 : 1;
      for (let k = 0; k < b.length; k += 4) {
        if (!b[k + 3]) continue;
        let r = b[k],
          v = b[k + 1],
          u = b[k + 2],
          z = 0.24 * r + 0.64 * v + 0.12 * u,
          green = cl((v - u) / 48) * cl((v - r + 56) / 40),
          warm = cl((r - v) / 51) * cl((v - u + 14) / 47),
          a0 = cl((z - 122) / 66) * cl((r - u - 27) / 58) * cl((v - 85) / 55);
        let flora = Math.max(green, warm * (1 - a0)),
          q = 1 + flora * (sat - 1);
        r = z + (r - z) * q;
        v = z + (v - z) * q;
        u = z + (u - z) * q;
        if (m === 2) {
          v *= 1 - 0.15 * green;
          r += green * 17;
          u += 10 * flora;
        }
        if (m === 3) {
          v += green * 24;
          r += green * 17;
        }
        if (m === 4) {
          r -= green * 10;
          v += 5 * green;
        }
        if (m === 5) {
          v += green * 13;
          u += green * 9;
        }
        if (m === 6) {
          r -= green * 10;
          v -= green * 6;
        }
        if (m === 7) {
          r += green * 39;
          v += green * 5;
          u -= green * 10;
        }
        if (m === 8) {
          r -= warm * 49;
          v += warm * 36;
        }
        if (m === 9) r += warm * 18;
        if (m === 10) {
          r -= warm * 23;
          v -= warm * 12;
          u += warm * 11;
        }
        if (m === 0) {
          r *= 0.89;
          u += 9;
        }
        if (m === 1) {
          r += flora * 22;
          v += flora * 8;
          u *= 0.87;
        }
        if (m === 11) {
          r *= 0.98;
          v *= 0.96;
          u *= 1.08;
        }
        let light = night ? cl(a0 * 1.35) : d === 2 ? a0 * 0.8 : a0 * 0.28,
          lum = dim * amb;
        let br = night ? r * 0.72 + z * 0.08 : d === 2 ? r * 1.21 : r,
          bg = night ? v * 0.92 + z * 0.12 : d === 2 ? v * 0.97 : v,
          bb = night ? u * 1.04 + z * 0.31 + 17 : d === 2 ? u * 0.9 + 13 : u;
        b[k] = mix(br * lum, Math.max(253, r), light);
        b[k + 1] = mix(bg * lum, Math.min(216, v * 0.94), light);
        b[k + 2] = mix(bb * lum, u * 0.86, light);
      }
      g.putImageData(a, 0, 0);
    });
    wet = [];
    let z = bank;
    for (let j = 1; j < z.length; j++) {
      let [x, y, u] = z[j - 1],
        [X, Y, U] = z[j];
      for (let k = y; k < Y; k++) {
        let a = (k - y) / (Y - y);
        let l = mix(x, X, a),
          r = mix(u, U, a);
        for (let h = 0; h < 5; h++) wet.push([l + (r - l) * parts[(k * 5 + h) % 1600][0], k]);
      }
    }
    initSurface();
  }
  function setup(month, phase, weather, day, vel, pct) {
    m = month;
    p = phase;
    w = weather;
    d = day;
    wind = vel;
    cover = pct;
    night = d === 0;
    storm = w === 16;
    snow = [11, 12, 13, 14].includes(w);
    rain = [7, 8, 9, 10, 14, 15, 16, 17, 18].includes(w);
    season = seasonMap[m];
    let a = [m, d, cover].join('/');
    if (gradeId !== a) {
      gradeId = a;
      colorize();
    }
    let ck = [d, cover].join('-');
    if (ck !== cloudId) {
      cloudId = ck;
      clouds = cover
        ? [0, 1].map((n) => {
            let tex = cloudTex(n);
            return layer(() => g.drawImage(tex, 0, n ? -7 : -37, 1180, 266), 1180, 208);
          })
        : [];
    }
    if (skyId !== d) {
      skyId = d;
      layers.sky = layer(() => {
        box(
          0,
          0,
          960,
          360,
          grad(
            0,
            222,
            ...(night
              ? ['#020818', '#0b1c38', '#203961', '#617d9a']
              : d === 2
                ? ['#1e3662', '#805d83', '#f89b6c', '#ffdd8e']
                : ['#0d4c96', '#418ccc', '#89c7ef', '#e1f3fc']),
          ),
        );
        if (night)
          for (let [x, y, a, l] of parts.slice(0, 700)) {
            oval(x * 960, y * 193, a * 0.93, a * 0.93, 'rgba(226,240,255,' + (0.35 + 0.56 * l) + ')');
            if (a > 0.98) glow(x * 960, y * 193, 3, '#daeeff44');
          }
      });
    }
  }

  let crowns,
    meadow,
    air = 0,
    side = 1,
    stream = 0,
    force = 0,
    seaWind = 0,
    lightOn = true,
    birdsOn = true,
    initial = true;
  const breeze = (v) => 1 - Math.exp(-v / 13);
  function advance(dt) {
    t += dt;
    force += (breeze(wind) - force) * (1 - Math.exp(-dt * 1.52));
    seaWind += (wind - seaWind) * (1 - Math.exp(-dt * 0.86));
    if (Math.abs(seaWind - wind) < 0.06) seaWind = wind;
    side += (sign - side) * (1 - Math.exp(-dt * 1.32));
    let gust = 1 + 0.18 * S(0.71 * t + 0.4) + 0.107 * S(1.38 * t) + 0.055 * C(t * 2.83);
    air = force * gust;
    stream += dt * side * air;
    drift += dt * side * force * (9.4 + gust * 2.3);
  }
  let towerY;
  function initSurface() {
    towerY = [128, 128, 127, 129][season];
    layers.fyr = layer(
      () => {
        g.drawImage(tower, 0, 0, 68, 102);
        g.globalCompositeOperation = 'source-atop';
        box(0, 0, 68, 102, night ? '#001033a4' : d === 2 ? '#9d400c28' : '#93adcd13');
        box(0, 0, 68, 102, 'rgba(9,27,51,' + cover * 0.003 + ')');
      },
      68,
      102,
    );
    let ctx = layers.land.getContext('2d');
    ctx.clearRect(0, 165, 408, 37);
    plantLayers(ctx);
    layers.still = layer(
      () => {
        let h = cover * 0.01;
        box(
          0,
          0,
          800,
          160,
          grad(
            0,
            176,
            ...(night
              ? ['#243a5a', '#142d51', '#081a33']
              : d === 2
                ? ['#ffbea0', '#b88482', '#514f74', '#363f63']
                : ['#add8f2', '#669ec2', '#3875a7', '#154373']),
          ),
        );
        if (h) box(0, 0, 800, 160, 'rgba(48,63,82,' + h * 0.61 + ')');
        for (let [left, right, y1, y2] of [
          [420, 570, 202, 205],
          [570, 622, 205, 211],
          [622, 724, 211, 218],
          [724, 800, 218, 221],
        ]) {
          let slope = (2 * (y2 - y1)) / (right - left);
          g.save();
          g.beginPath();
          g.rect(left, 0, right - left, 160);
          g.clip();
          g.transform(1, slope, 0, -1, 2 * 0, 2 * y1 - 202 - left * slope - 1);
          g.globalAlpha = 0.52;
          g.drawImage(layers.land, 0, 0, 960, 221, 0, 0, 960, 221);
          g.restore();
        }
        for (let j = 0; j < 390; j++) {
          let [a, b, u, v] = parts[j],
            y = b * b * 160;
          box(a * 790, y, 3 + u * (9 + 0.25 * y), 0.45 + v * 0.5, v > 0.5 ? '#b3dfff14' : '#0d2f5317');
        }
        box(0, 0, 800, 1, '#0e315a68');
      },
      800,
      160,
    );
    // Bake the shoreline cutout into the static plate only when the lighting or season changes.
    let mainCtx = g;
    g = ctx;
    g.save();
    seaClip();
    g.globalCompositeOperation = 'destination-out';
    let fade = g.createLinearGradient(0, 368, 3.8, 388);
    fade.addColorStop(0, 'white');
    fade.addColorStop(0.24, '#ffffffef');
    fade.addColorStop(1, '#ffffff00');
    box(0, 202, 800, 160, fade);
    g.restore();
    g = mainCtx;
  }
  // The coast stays in the fixed bitmap. Each crown ends above the slope.
  function plantLayers(ctx) {
    crowns = [
      [673, 771, 79],
      [771, 950, 53],
    ].map(([x, end, root]) => {
      const tile = layer(
        () => g.drawImage(layers.land, x, 0, end - x, root, 0, 0, end - x, root),
        end - x,
        root,
      );
      ctx.clearRect(x, 0, end - x, root);
      return { x, root, tile };
    });
    // Left edge of the safe foreground in artwork coordinates. No samples across rocks.
    const edges = [
      [177, 960],
      [199, 931],
      [220, 906],
      [234, 872],
      [254, 843],
      [273, 821],
      [289, 792],
      [306, 776],
      [319, 758],
      [337, 735],
      [349, 704],
      [360, 696],
    ];
    // Keep the cliff boundary fixed. Feather the margins of small anchored patches once.
    meadow = [];
    for (let col = 0; col < 7; col++) {
      const left = 690 + col * 40 - 12,
        wid = 64,
        top = 177,
        ht = 183;
      const tile = make(wid, ht),
        ct = tile.getContext('2d');
      let img = ctx.getImageData(left, top, wid, ht),
        first = 360;
      for (let y = top, j = 1; y < 360; y++) {
        if (y >= edges[j][0]) j++;
        const [y1, l] = edges[j - 1],
          [y2, r] = edges[j],
          edge = mix(l, r, (y - y1) / (y2 - y1));
        for (let x = 0; x < wid; x++) {
          const margin = Math.min(x, wid - x);
          const a = smooth((x + left - edge - 10) / 23) * smooth((360 - y) / 24) * smooth(margin / 12);
          if (a > 0) first = Math.min(first, y);
          img.data[((y - top) * wid + x) * 4 + 3] = 255 * a;
        }
      }
      ct.putImageData(img, 0, 0);
      meadow.push({ tile, left, first });
    }
  }
  function surface() {
    g.drawImage(layers.land, 0, 0);
    for (const { x, root, tile } of crowns) {
      let lag = t - 0.0026 * x * side;
      let bend =
        force *
        (side * (0.053 + 0.017 * S(1.38 * lag + x * 0.02) + 0.013 * S(2.4 * lag + x * 0.014)) +
          0.008 * S(3.2 * lag + x));
      g.save();
      g.translate(x, root);
      g.transform(1, 0, -bend, 1 - 0.8 * bend * bend, 0, 0);
      g.drawImage(tile, 0, -root);
      g.restore();
    }
    if (force < 0.001) return;
    for (const { tile, left, first } of meadow) {
      let lag = t - 0.0036 * left * side,
        phase = left * 0.041;
      let lean =
        air * side * (0.83 + 0.28 * S(lag * 1.72 + phase * 0.57)) +
        force * (0.31 * S(lag * 2.85 + phase) + 0.095 * S(4.5 * lag + phase * 1.84));
      let h = Math.max(50, 360 - first),
        bend = Math.max(-8, Math.min(8, lean * 5.4));
      g.save();
      g.translate(left, 360);
      g.transform(1, 0, -bend / h, 1 - 0.48 * (bend / h) ** 2, 0, 0);
      g.drawImage(tile, 0, first - 177, 64, 360 - first, 0, first - 360, 64, 360 - first);
      g.restore();
    }
  }
  function seaClip() {
    g.beginPath();
    g.moveTo(0, 202);
    g.lineTo(422, 202);
    g.lineTo(570, 205);
    g.lineTo(622, 211);
    g.lineTo(724, 218);
    g.lineTo(799, 221);
    g.lineTo(791, 227);
    g.quadraticCurveTo(747, 215, 736, 242);
    g.lineTo(689, 249);
    g.lineTo(648, 253);
    g.lineTo(606, 265);
    g.lineTo(583, 261);
    g.lineTo(564, 274);
    g.lineTo(517, 287);
    g.lineTo(463, 310);
    g.lineTo(341, 326);
    g.lineTo(293, 360);
    g.lineTo(0, 360);
    g.closePath();
    g.clip();
  }
  function sea() {
    let r = smooth(seaWind / 6),
      stormy = smooth((seaWind - 5) / 19);
    let position = (18 * t) % 144,
      frame = Math.floor(position),
      blend = position - frame,
      num = Math.floor(frame / 12),
      y = (frame % 12) * 160;
    let small = r > 0 && stormy < 1 ? atlas(0, num) : null,
      big = stormy > 0 ? atlas(1, num) : null;
    if (r > 0 && !small && !big) {
      const prior = (num + 11) % 12;
      const mild = motionSets.get(prior),
        rough = motionSets.get(12 + prior);
      if (mild?.ready || rough?.ready) {
        small = mild?.img;
        big = rough?.img;
        frame = prior * 12 + 11;
        num = prior;
        y = 1760;
        blend = 0;
      }
    }
    g.save();
    g.beginPath();
    g.rect(0, 202, 800, 158);
    g.clip();
    if ((!small && !big) || r < 1) {
      g.drawImage(layers.still, 0, 202);
      if (r > 0.001)
        for (let j = 4; j < 158; j += 2) {
          let u = S(0.32 * j + 0.74 * t) + 0.76 * S(0.69 * j - 0.87 * t);
          g.drawImage(layers.still, 0, j, 800, 2, u * (7 * r) - 0.6, 202 + j, 802, 2);
        }
    }
    if (small || big) {
      function waterFrames(sheet, level, opacity) {
        let next = blend > 0 && frame % 12 === 11 ? loadChunk(level, (num + 1) % 12) : null;
        let adjacent = next ? (next.ready ? next.img : null) : sheet,
          alpha = adjacent ? blend : 0;
        let newWeight = opacity * alpha;
        g.globalAlpha = (opacity * (1 - alpha)) / (1 - newWeight);
        g.drawImage(sheet, 0, y, 800, 160, 0, 202, 800, 160);
        if (newWeight > 0.001) {
          g.globalAlpha = newWeight;
          g.drawImage(adjacent, 0, next ? 0 : y + 160, 800, 160, 0, 202, 800, 160);
        }
      }
      waterFrames(small || big, small ? 0 : 1, r);
      if (big && small) waterFrames(big, 1, stormy);
      g.globalAlpha = r;
      if (night) box(0, 202, 800, 160, '#000f319b');
      if (d === 2) {
        g.globalCompositeOperation = 'screen';
        box(0, 202, 800, 160, grad(202, 360, '#bd663e95', '#852a1549'));
        g.globalCompositeOperation = 'source-over';
      }
      if (cover) box(0, 202, 800, 160, 'rgba(19,31,53,' + cover * 0.0039 + ')');
    }
    g.globalAlpha = 1;
    if (r < 1) {
      g.globalAlpha = 1 - r;
      let f = g.createLinearGradient(0, 339, 9, 382);
      f.addColorStop(0, '#52778e00');
      f.addColorStop(0.67, night ? '#12223e' : d === 2 ? '#93696a' : '#507f9c');
      f.addColorStop(1, night ? '#091b2d' : '#456380');
      box(0, 202, 800, 160, f);
      for (let j = 0; j < 320; j++) {
        let [a, b, u, v] = parts[j],
          X = 690 * a,
          Y = 360 - 0.2 * X + 2 * S(X * 0.048) + b * 16 + 1.6 * r * S(t * 1.5 + X * 0.02);
        g.globalAlpha = (1 - r) * (0.06 + v * 0.45) * (night ? 0.44 : 1);
        box(X, Y, 1 + u * 13, 0.35 + 0.7 * v, v > 0.5 ? '#b8d5ea' : '#142a3b');
      }
      g.globalAlpha = 1;
    }
    let shine = (night ? (1 - C(T * p)) * 0.5 : 1) * (1 - smooth(cover / 81)),
      X = sunX;
    if (shine > 0.01) {
      g.globalCompositeOperation = 'screen';
      if (r < 1) {
        let cy = 404 - sunY;
        g.globalAlpha = 0.64 * (1 - r) * shine;
        glow(X, cy, 81, night ? '#9cc9ff8c' : '#ffce658a');
        if (night) {
          g.save();
          g.translate(X, cy);
          g.scale(1, -0.89);
          let a = (1 - C(T * p)) * 0.5;
          g.beginPath();
          for (let j = -25; j < 25; j++) {
            let v = Math.sqrt(625 - (j + 0.5) ** 2);
            g.rect((p < 0.5 ? 1 - 2 * a : -1) * v, j, 2 * v * a, 1.1);
          }
          g.clip();
          g.drawImage(moonImg, -25, -25, 50, 50);
          g.restore();
        } else oval(X, cy, 18, 16, '#fff9cc');
      }
      for (let j = 0; j < 250 * density; j++) {
        let [a, b, k, z] = parts[j],
          v = b * 150,
          roll = S(t * r * (1 + k) + a * 47 + v * 0.32),
          span = 3 + (4 + v * 0.18) * (1 + 2 * r);
        let x = X + (a - 0.5) * span * 2.4 + span * 0.43 * roll * (0.035 + r),
          sz = (2 + k * 16) * (0.56 + 0.44 * roll);
        g.globalAlpha =
          shine *
          (0.14 + 0.86 * smooth(seaWind / 3)) *
          (0.15 + 0.73 * z) *
          (0.57 + 0.43 * roll) *
          (1 - 0.19 * r);
        box(
          x - sz * 0.5,
          203 + v + roll * r,
          sz,
          0.55 + 1.15 * k,
          night ? '#addaff' : d === 2 ? '#ffb75a' : '#fffad4',
        );
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  function lighthouse() {
    if (!lightOn) return;
    let x = 641,
      y = towerY - 81,
      angle = (t * T) / 8 + 0.42,
      a = -C(angle),
      depth = S(angle),
      haze = night ? 1 : d === 2 ? 0.66 : 0.21 + (0.3 * cover) / 100;
    g.drawImage(layers.fyr, x - 30.5, towerY - 102);
    g.save();
    g.globalCompositeOperation = 'screen';
    let reach = (730 * a) / (1.16 - 0.48 * depth),
      down = depth * 48 + 13;
    g.translate(x, y);
    g.rotate(Math.atan2(down, reach));
    let len = Math.hypot(reach, down);
    for (let k = 1; k <= 8; k++) {
      let width = (36 + 22 * depth + Math.abs(a) * 11) * (0.5 + 0.075 * k);
      g.globalAlpha = haze * (0.63 + 0.37 * depth) * 0.088;
      let f = g.createLinearGradient(0, 0, len, 0);
      f.addColorStop(0, '#ffec9f');
      f.addColorStop(0.37, '#fff0b49a');
      f.addColorStop(1, '#ffdc9400');
      poly(f, 0, -3, len, -width, len, width, 0, 3);
    }
    g.restore();
    let pulse = smPulse(depth);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = haze;
    glow(x, y, 21 + 48 * pulse, '#ffae43');
    glow(x, y, 10 + 19 * pulse, '#ffeb99');
    oval(x, y, 5.6, 4.2, '#fff8bd');
    if (night || d === 2) {
      box(x + 12, towerY - 9, 2, 3, '#ffc671');
      box(x + 17, towerY - 9, 2, 3, '#ffc671');
      box(x - 1.6, towerY - 33, 3, 5, '#ffba61');
    }
    g.restore();
  }
  const smPulse = (v) => smooth((v - 0.93) / 0.07);
  function wildlife() {
    if (!birdsOn || night || snow || rain) return;
    let u = ((t * 25 + stream * 17 + 235) % 1350) - 120;
    for (let k = 0; k < 3; k++) {
      let x = u - 45 * k,
        y = 118 + 23 * S(t * 0.43 + k * 0.85) + 13 * k + force * 11 * C(t * 0.96 + k);
      at(
        x,
        y,
        0.94 - k * 0.21,
        () => {
          let flap = S(t * 9.4 + k * 3) * smooth((S(t * 1.64 + k) - 0.17) * 2.1) * (1 - 0.56 * force),
            top = -3 - 6 * flap;
          for (let j of [-1, 1]) {
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(j * 5, top - 3, j * 12, top + 1);
            g.quadraticCurveTo(j * 7, top - 1, j * 0.5, 2);
            g.fillStyle = '#192e42';
            g.fill();
            line(0, 0, j * 6, top * 0.8, '#e1e6e9', 1.25);
          }
          oval(0, 1, 2.4, 1, '#f9f8ed');
        },
        0.23 * S(t * 0.93 + k) + 0.14 * side * force,
      );
    }
  }
  let grassMonth = -1,
    tufts,
    flowers;
  function stems() {
    if (grassMonth !== m) {
      grassMonth = m;
      seed = 1021;
      tufts = Array.from({ length: 6 }, () => []);
      for (let j = 0; j < 166; j++) {
        let x = 715 + 250 * R(),
          y = 365 - R() * Math.min(107, (x - 700) * 0.51),
          h = (13 + R() * 54) * [0.64, 0.52, 0.57, 0.74, 0.85, 0.96, 1, 1, 0.95, 0.79, 0.69, 0.66][m];
        tufts[(j % 3 ? 3 : 0) + Math.floor(3 * R())].push({
          x,
          y,
          h,
          lean: (R() - 0.37) * 0.82,
          seed: j % 5 === 0,
          flower: j % 10 === 0 && m > 1 && m < 9,
        });
      }
      flowers = layer(
        () => {
          for (let q = 0; q < 5; q++)
            oval(
              6 + C(q * 1.257) * 2.7,
              6 + S(q * 1.257) * 2.7,
              2,
              1.4,
              ['', '', '#bd99ea', '#fff6f0', '#fca2a2', '#fffbec', '#f0af58', '#c994e8', '#e89969'][m] ||
                '#fff',
              q * 1.257,
            );
        },
        12,
        12,
      );
    }
    let c = season === 3 ? '#c5ceda' : season === 2 ? '#dca058' : season === 1 ? '#c3b867' : '#b8c76d';
    g.globalAlpha = (night ? 0.31 : 0.74) * (1 - cover * 0.004);
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      for (let v of tufts[k]) {
        let { x, y, h, lean } = v,
          lag = t - 0.0026 * x * side,
          q = lean + air * (side * 0.32 + 0.14 * S(lag * 2.36 + x * 0.022) + 0.065 * C(lag * 4 + x * 0.15));
        let tip = x + h * q,
          Y = y - h + Math.min(0.56, q * q * 0.42) * h;
        v.tip = tip;
        v.Y = Y;
        g.moveTo(x, y);
        g.quadraticCurveTo(x + (tip - x) * 0.28, y - h * 0.78, tip, Y);
      }
      g.lineWidth = 0.6 + 0.26 * (k % 3);
      g.strokeStyle = k < 3 ? '#353727' : c;
      g.stroke();
    }
    g.beginPath();
    for (let group of tufts)
      for (let v of group)
        if (v.seed) {
          let q = (v.tip - v.x) / v.h;
          g.moveTo(v.tip + 1.2 * C(q), v.Y + 1.2 * S(q));
          g.ellipse(v.tip, v.Y, 1.2, 4.5, q, 0, T);
        }
    g.fillStyle = c;
    g.fill();
    for (let group of tufts) for (let v of group) if (v.flower) g.drawImage(flowers, v.tip - 6, v.Y - 6);
    g.globalAlpha = 1;
  }
  const flakeTiles = new Map();
  let precipKey = -1,
    drops,
    rings;
  function preparePrecipitation() {
    precipKey = w;
    drops = Array.from({ length: 24 }, () => []);
    rings = Array.from({ length: 4 }, () => []);
    let count = [0, 0, 0, 0, 0, 0, 0, 113, 139, 446, 834, 94, 493, 863, 221, 238, 485, 472, 832][w];
    for (let j = 0; j < count; j++) {
      const [a, b, q, h] = parts[j],
        fl = snow && (w !== 14 || a > 0.5),
        depth = 0.23 + 0.77 * q * q,
        spd = fl ? 21 + depth * 47 : w === 7 ? 146 + depth * 96 : 263 + depth * 268,
        vx = (fl ? 105 : 186) * (0.28 + depth * 0.89);
      const kind = fl ? 1 : w === 15 ? 2 : 0;
      drops[8 * kind + Math.min(7, (q * 8) | 0)].push({
        x: 960 * a,
        y: 360 * b,
        q,
        h: T * h,
        a: 19 * a,
        spd,
        vx,
      });
      if (!fl && j % 6 === 0) rings[(h * 4) | 0].push({ a, b: 1.12 + b * 0.54, h });
    }
  }
  function precipitation() {
    if (precipKey !== w) preparePrecipitation();
    const exposure = w === 7 ? 0.018 : 0.034,
      lean = air * side,
      offset = stream % 1e7;
    for (let k = 0; k < 24; k++) {
      const set = drops[k];
      if (!set.length) continue;
      let q = ((k % 8) + 0.5) / 8,
        depth = 0.23 + 0.77 * q * q,
        kind = k >> 3;
      const dy = 21 + depth * 47;
      const r = 0.32 + depth * 1.63;
      let sprite;
      if (kind) {
        const tilt = kind === 2 ? 0 : Math.round(lean * 5);
        let id = k * 100 + tilt;
        sprite = flakeTiles.get(id);
        if (!sprite) {
          const dx = 105 * (0.28 + depth * 0.89) * tilt * 0.2;
          sprite = layer(
            () => {
              if (kind === 1) oval(5, 5, r + Math.hypot(dx, dy) * 0.00714, r, '#f1f8ff', Math.atan2(dy, dx));
              else oval(5, 5, 0.6 + depth, 1 + depth, '#eff8ff');
            },
            10,
            10,
          );
          flakeTiles.set(id, sprite);
        }
        g.globalAlpha = kind === 1 ? (0.28 + 0.61 * depth) * (0.86 + 0.09 * S(k * 3.1 + t * 2)) : 0.7;
      } else g.beginPath();
      for (let j = 0, stop = Math.ceil(set.length * density); j < stop; j++) {
        const v = set[j];
        let x = v.x + v.vx * offset,
          y = v.y + t * v.spd;
        if (kind === 1) {
          x += (8 + v.q * 7) * S(0.81 * t + v.h) + 3 * S(1.48 * t + v.a);
          y += 6 * S(0.7 * t + T * v.q);
        }
        x -= W * Math.floor(x / W);
        y -= H * Math.floor(y / H);
        if (kind === 0) {
          g.moveTo(x, y);
          g.lineTo(x - v.vx * lean * exposure, y - v.spd * exposure);
        } else g.drawImage(sprite, x - 5, y - 5);
      }
      if (!kind) {
        g.globalAlpha = 0.12 + 0.34 * depth;
        g.strokeStyle = '#e1efff';
        g.lineWidth = 0.43 + depth * 0.84;
        g.stroke();
      }
    }
    if (wet.length && rain && density > 0.66) {
      g.strokeStyle = '#d9edff';
      g.lineWidth = 0.72;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        for (let group of rings)
          for (let v of group) {
            let l = (t * v.b + v.h) % 1;
            if (((l * 4) | 0) !== k) continue;
            let [x, y] = wet[Math.floor(v.a * wet.length)],
              r = 0.3 + l * 8;
            g.moveTo(x + r, y);
            g.ellipse(x, y, r, 0.15 + l * 1.28, 0, 0, T);
          }
        g.globalAlpha = 0.33 * (1 - (k + 0.5) / 4);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  function render() {
    sky();
    wildlife();
    lighthouse();
    sea();
    surface();
    stems();
    weatherFx();
  }
  function weatherFx() {
    if (w === 5 || w === 6 || rain || snow) {
      let a =
        w === 6
          ? 0.79
          : w === 5
            ? 0.4
            : w === 13
              ? 0.4
              : w === 18
                ? 0.29
                : w === 11
                  ? 0.06
                  : w === 8
                    ? 0.1
                    : 0.16;
      box(0, 0, 960, 360, grad(0, 360, '#a8c0d000', 'rgba(158,181,201,' + a + ')', '#c1ccd500'));
    }
    if (snow || rain) precipitation();
    if (storm) {
      let l = t % 9.5;
      if (l > 2.9 && l < 3.19) {
        seed = 75;
        let x = sunX;
        for (let j = 0; j < 18; j++) {
          let u = x + R() * 38 - 21;
          line(x, j * 10, u, j * 10 + 10, '#e0ebff', 1.8);
          x = u;
        }
        box(0, 0, 960, 360, 'rgba(185,208,255,' + (0.22 + 0.09 * C(l * 48)) + ')');
      }
    }
  }

  const motionSets = new Map();
  function decodeSheet(key) {
    // Decode off the animation path. Only retain compressed bytes after the sheet leaves view.
    const fallback = () => {
      let img = new Image();
      img.src = seaFrames[key];
      return img.decode().then(() => img);
    };
    if (typeof createImageBitmap !== 'function' || typeof fetch !== 'function') return fallback();
    // Original data URLs are shared by all cards. Do not retain a second
    // copy of the complete sea animation for each card.
    return fetch(seaFrames[key]).then((r) => r.blob()).then((b) => createImageBitmap(b)).catch(fallback);
  }
  function loadChunk(level, num) {
    let key = level * 12 + num,
      entry = motionSets.get(key);
    if (!entry) {
      entry = { img: null, ready: false };
      motionSets.set(key, entry);
      entry.wait = decodeSheet(key)
        .then((img) => {
          if (motionSets.get(key) !== entry) {
            img.close?.();
            return;
          }
          entry.img = img;
          entry.ready = true;
          if (frozen && !disposed) redraw();
        })
        .catch(() => {
          if (motionSets.get(key) === entry) entry.failed = true;
        });
    }
    return entry;
  }
  function atlas(level, num) {
    const entry = loadChunk(level, num);
    const ahead = (num + 1) % 12;
    if (!motionSets.has(level * 12 + ahead)) loadChunk(level, ahead);
    for (let [key, item] of motionSets) {
      const n = key % 12;
      if (n === num || n === ahead) continue;
      if (n === (num + 11) % 12 && motionSets.get(key - n + num)?.ready === false) continue;
      item.img?.close?.();
      motionSets.delete(key);
    }
    return entry.ready ? entry.img : null;
  }
  const { art, seaFrames, tower: towerUrl, moon: moonUrl } = getChalkAssets(),
    images = [],
    tower = new Image(),
    moonImg = new Image();
  tower.src = towerUrl;
  moonImg.src = moonUrl;
  const lamps = Promise.all([tower.decode(), moonImg.decode()]);
  const conditionsMap = {
    sunny: 0,
    'clear-night': 0,
    partlycloudy: 2,
    cloudy: 4,
    fog: 6,
    rainy: 8,
    pouring: 10,
    snowy: 11,
    'snowy-rainy': 14,
    hail: 15,
    lightning: 16,
    'lightning-rainy': 16,
    windy: 1,
    'windy-variant': 3,
    exceptional: 17,
  };
  let disposed = false,
    frozen = false,
    sign = 1,
    density = 1,
    speed = null,
    cloud = null,
    target = -1,
    lastTime = null,
    request = 0,
    pressure = 0;
  return {
    key: 'kridtkysten',
    seasonal: true,
    focus: 67,
    ready: false,
    setMonth(month) {
      const next = seasonMap[month - 1];
      if (target === next) return;
      target = next;
      const serial = ++request,
        img = new Image();
      img.src = art[next];
      Promise.all([lamps, img.decode()])
        .then(() => {
          if (disposed || request !== serial) return;
          images.length = 0;
          images[next] = img;
          this.ready = true;
          redraw();
        })
        .catch(() => {
          if (!disposed && request === serial) target = -1;
        });
    },
    setWind(value, unit, bearing, coverage) {
      speed = Number.isFinite(value)
        ? Math.min(
            60,
            Math.max(
              0,
              value *
                ({ 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, kn: 0.514444, kt: 0.514444, 'ft/s': 0.3048 }[
                  unit
                ] ?? 1 / 3.6),
            ),
          )
        : null;
      sign =
        typeof bearing === 'number'
          ? bearing > 0 && bearing < 180
            ? -1
            : 1
          : String(bearing).includes('E')
            ? -1
            : 1;
      cloud = Number.isFinite(coverage) ? Math.max(0, Math.min(100, coverage)) : null;
    },
    paint(ctx, state, paused, rate) {
      if (disposed || !images[seasonMap[state.month - 1]]) return;
      frozen = paused;
      const dt = lastTime === null ? 0 : Math.min(0.2, Math.max(0, state.t - lastTime));
      lastTime = state.t;
      const kind = conditionsMap[state.weather] ?? 2;
      const phase =
        ((((Math.floor(Date.now() / 60000) * 60000 - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.53058885) %
          1) +
          1) %
        1;
      g = ctx;
      setup(
        state.month - 1,
        phase,
        kind,
        state.night ? 0 : state.dusk > 0.42 ? 2 : 1,
        speed ?? winds[kind],
        cloud ?? covers[kind],
      );
      if (initial || paused) {
        force = air = breeze(wind);
        side = sign;
        seaWind = wind;
        initial = false;
      }
      if (!paused && dt) {
        pressure = Math.max(0, Math.min(3, pressure + (dt * rate > 1.3 ? dt : -dt * 0.32)));
        density += ((pressure > 1.5 ? 0.6 : 1) - density) * Math.min(1, dt * 2);
        advance(dt);
      }
      render();
    },
    disconnect() {
      disposed = true;
      request++;
      for (const item of motionSets.values()) item.img?.close?.();
      motionSets.clear();
      images.length = 0;
    },
  };
}
