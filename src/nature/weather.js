// Display coordinates are 1200 × 432. All trajectories are evaluated from the
// clock so different refresh rates do not change precipitation speeds.
const paintWeather = (() => {
  const tau = 2 * Math.PI;
  const {sin, cos, floor, exp, min, max} = Math;
  const fract = x => x - floor(x);
  const wrap = (x, period) => period * fract(x / period);
  const smooth = x => (x = max(0, min(1, x)), x*x*(3-2*x));
  const hash = i => fract(sin(187.391 * i + 35.1) * 41729.875);
  const pool = Array.from({length: 1000}, (_, i) => {
    const n = i * 7;
    return {
      x: hash(n), y: hash(n+1), phase: tau*hash(n+2), size: hash(n+3),
      speed: hash(n+4), tilt: hash(n+5)-.5, decay: hash(n+6)
    };
  });

  // Integrated lateral drift and its derivative, for consistent motion blur.
  function breeze(t, wind) {
    const v = .045 + .74*wind;
    return [v*(t - .68*cos(.49*t) - .08*cos(1.87*t)),
            v*(1 + .3332*sin(.49*t) + .1496*sin(1.87*t))];
  }

  function rain(g, s, density, drift, slope) {
    const {t,night} = s;
    const squall = .98 + .12*sin(1.13*t) + .09*sin(2.17*t);
    const count = [247,225,171,56];
    const speeds = [312,430,651,855];
    g.lineCap = 'round';
    for (let l = 0; l < 4; l++) {
      const alpha = [.28,.43,.57,.29][l] * squall * (1-.23*night);
      const smear = [.92,1,1.12,1.44][l] * (.85+.31*density);
      const width = [.95,1.35,1.77,2.77][l];
      const n = count[l] * density;
      // Two exposure bands break up the appearance of an even curtain.
      for (let k=0; k<2; k++) {
        const drops = new Path2D(), glints = new Path2D();
        for (let i=k;i<n;i+=2) {
          const p = pool[l*250+i];
          const v = speeds[l]*(.78+.48*p.speed);
          const x = wrap(1480*p.x + v*(drift+.08*p.tilt*t) + 2.8*sin(t*3+p.phase), 1480) - 140;
          const y = wrap(608*p.y + t*v,608) - 112;
          const d = v*(.018+.028*p.size)*smear;
          drops.moveTo(x,y);
          const dx=d*(slope+.08*p.tilt);
          drops.lineTo(x+dx,y+d);
          if(l>0){
            const start=.23+.28*p.decay;
            glints.moveTo(x+start*dx,y+start*d);
            glints.lineTo(x+dx*.94,y+d*.94);
          }
        }
        // The refractive dark edge keeps a drop distinct across sky or snow.
        // Offset it by less than a pixel at typical dashboard sizes.
        if(l>0){
          g.save();
          g.translate(width*.59,0);
          g.globalAlpha = (l===3 ? .16 : .245)*(1-.58*night)*(k ? 1 : .64);
          g.strokeStyle='#102236';
          g.lineWidth=width*1.17;
          g.stroke(drops);g.restore();
        }
        const exposure = alpha * (k ? 1 : .66);
        g.globalAlpha = exposure * (l===0 ? 1 : l===3 ? .56 : .82);
        g.strokeStyle = '#dbedff';
        g.lineWidth = width;
        g.stroke(drops);
        if(l>0){
          g.globalAlpha = exposure*.76;
          g.lineWidth = width*.73;
          g.strokeStyle = '#f9fdff';
          g.stroke(glints);
        }
      }
    }
    g.globalAlpha = 1;
  }

  // Tiny crystal aggregates and defocused near flakes; the three sharp
  // layers are drawn in batches, with slow turbulence as a function of depth.
  const blur = [];
  function softFlake(i) {
    if (blur[i]) return blur[i];
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 40;
    const c = canvas.getContext('2d');
    const grad = c.createRadialGradient(20,20,0,20,20,20);
    grad.addColorStop(0,'rgba(250,254,255,.94)');
    grad.addColorStop(i ? .48 : .30,'rgba(235,247,255,.83)');
    grad.addColorStop(.71,'rgba(103,125,155,.16)');
    grad.addColorStop(1,'rgba(103,125,155,0)');
    c.fillStyle = grad;
    c.fillRect(0,0,40,40);
    return blur[i] = canvas;
  }

  function flakes(g,s,density,drift,ice) {
    const {t,night} = s;
    const count = ice ? [133,103,63,12] : [247,205,136,35];
    const speeds = ice ? [370,554,776,950] : [32,48,74,116];
    g.fillStyle = '#fbfdff';
    g.strokeStyle = '#30455e58';
    for (let l=0;l<4;l++) {
      const n = count[l]*density;
      const light = [.57,.8,.97,.78][l] * (1-night*.22);
      g.lineWidth=[1.2,1.65,2.0,1][l];
      for (let k=0;k<2;k++) {
        g.globalAlpha = light*(k ? .79 : 1);
        g.beginPath();
        for (let i=k;i<n;i+=2) {
          const p = pool[l*250+i];
          const v = speeds[l]*(.65+.65*p.speed);
          const f = t*(1.1 + p.decay*1.45)+p.phase;
          const gust = 11*sin(t*1.27+p.phase) + 24*s.wind*sin(t*2.35+p.y*5);
          const x = wrap(1260*p.x + v*((ice ? .43 : 2.12)*drift+.19*p.tilt*t)
            + (ice?0:(6+l*3)*cos(f*.71) + gust),1260)-30;
          const y = wrap(500*p.y + v*t + (ice?0:4*sin(f)),500)-34;
          const r = [1.12,1.99,3.23,9.3][l]*(.63+.8*p.size);
          if (l===3) {
            g.globalAlpha = light*(.33+.67*p.decay);
            g.drawImage(softFlake(i%2),x-r,y-r,2*r,2*r);
          } else {
            const h = ice ? r*1.65 : r*(.55+.45*Math.abs(sin(f)));
            const a = ice ? -.32*s.wind : p.phase+t*1.6;
            g.moveTo(x+r*cos(a),y+r*sin(a));
            g.ellipse(x,y,r,h,a,0,tau);
          }
        }
        if(l!==3){g.stroke();g.fill();}
      }
    }
    g.globalAlpha = 1;
  }

  // Backlit spray and dust drifting at different heights through a gust.
  function wind(g,s,drift,slope) {
    const t = s.t;
    g.lineCap = 'round';
    g.strokeStyle = '#fff5db';
    for(let k=0;k<3;k++){
      g.lineWidth = .7 + .48*k;
      g.globalAlpha = (.18+.055*k)*(.89+.41*cos(t*1.83))*(1-s.night*.42);
      g.beginPath();
      for(let i=0;i<36;i++){
        const p=pool[i+k*60];
        const speed=(.62+.58*p.speed)*(184+87*k);
        const x=wrap(1300*p.x+speed*drift,1300)-50;
        const f=p.phase+t*(1.35+p.size);
        const y=114+p.y*294+20*cos(f)+15*sin(.011*x+f*.23);
        const dx=(2+p.size**3*16)*slope;
        const dy=dx*(.17*cos(.011*x+f*.23)-.15*sin(f));
        g.moveTo(x,y); g.lineTo(x+dx,y+dy);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // A refracted, inverted image of the surrounding scene inside each bead.
  // One low-resolution copy, then small cropped draws; no pixel reads.
  let lens;
  // Only fully formed beads have a stable radius. Keep at most one
  // gradient per pool entry and context, never a cache of rolling shapes.
  const rims = new WeakMap();
  function glass(g,s,density) {
    if (!lens) {
      const c=document.createElement('canvas');
      c.width=600; c.height=216;
      lens=c.getContext('2d');
    }
    let fixed = rims.get(g);
    if (!fixed) rims.set(g, fixed=[]);
    lens.drawImage(g.canvas,0,0,600,216);
    const t=s.t;
    g.lineCap='round';
    for(let i=0; i<148*density; i++){
      const p=pool[432+i];
      const fall=fract(p.y+t*(.054+.115*p.speed));
      const size=(1.08+7.61*p.size**3);
      const rolling=p.size>.74;
      const ramp=rolling?smooth((fall-.47)/.5):0;
      const h=rolling?(54+p.decay*354):0;
      const x=10+p.x*1180+4*ramp*sin(17*ramp+2*p.phase);
      const y=wrap(475*p.decay + ramp*h,475)-17;
      const r=size*(.46+.54*smooth(fall*3));
      const v=4*ramp*(1-ramp);
      const dy=r*(1.07+.56*v);
      const alpha=.86*smooth(fall/.09)*smooth((1-fall)/.08);
      if(y<-20||y>466||alpha<.012)continue;
      if(r<1.6){
        g.globalAlpha=alpha*.52;
        g.fillStyle='#ddf2ff';
        g.beginPath();g.ellipse(x,y,r,r*.75,0,0,tau);g.fill();
        continue;
      }
      g.save();
      g.translate(x,y);
      if(rolling&&ramp>.02) {
        const d=min(h*ramp,94);
        const streak=g.createLinearGradient(0,-d,0,0);
        streak.addColorStop(0,'rgba(136,171,211,0)');
        streak.addColorStop(.83,'rgba(200,218,237,.19)');
        streak.addColorStop(1,'rgba(202,235,255,.09)');
        g.globalAlpha=alpha;
        g.strokeStyle=streak;
        g.lineWidth=r*.39;
        g.beginPath();g.moveTo(0,0);
        for(let j=1;j<=7;j++) {
          const q=ramp-j*d/(7*h);
          g.lineTo(10+p.x*1180-x+4*q*sin(17*q+2*p.phase),-d*j/7);
        }
        g.stroke();
      }
      g.rotate(.22*p.tilt);
      g.beginPath();
      g.moveTo(0,-dy);
      g.bezierCurveTo(.75*r,-dy,r,-.16*dy,r,.16*dy);
      g.bezierCurveTo(r,1.31*dy,-r,1.33*dy,-r,.13*dy);
      g.bezierCurveTo(-r,-.27*dy,-.83*r,-dy,0,-dy);
      g.closePath();
      g.clip();
      g.globalAlpha=alpha*.8;
      g.save();
      g.scale(-1,-1);
      const u=4*r, sy=max(0,min(216-2*u,y*.36+17-u));
      g.drawImage(lens.canvas,max(0,min(600-2*u,x/2-u)),sy,2*u,2*u,-r,-dy,2*r,2*dy);
      g.restore();
      const stable=fall>=1/3 && v===0;
      let rim=stable && fixed[i];
      if(!rim){
        rim=g.createLinearGradient(0,-dy,0,dy);
        rim.addColorStop(0,'rgba(3,14,24,.87)');
        rim.addColorStop(.44,'rgba(10,21,29,.22)');
        rim.addColorStop(.78,'rgba(173,216,248,.19)');
        rim.addColorStop(1,'rgba(223,238,253,.67)');
        if(stable)fixed[i]=rim;
      }
      g.fillStyle=rim;g.fillRect(-r,-dy,2*r,2*dy);
      g.fillStyle='#f8fcff';
      g.globalAlpha=alpha;
      g.beginPath();g.ellipse(-r*.34,-dy*.52,r*.36,.16*dy,-.42,0,tau);g.fill();
      g.beginPath();g.arc(.48*r,.59*dy,.12*r,0,tau);g.fill();
      g.restore();
    }
    g.globalAlpha=1;
  }

  // A single discharge with a soft decay. The fractal channel and its thin
  // branches stay fixed throughout the flash and change on the next storm beat.
  function lightning(g,s) {
    if(s.still) return;
    const idx=floor((s.t+1.6)/6.7);
    const age=s.t-idx*6.7-.64-.68*hash(31+idx);
    if(age<0||age>1.08) return;
    let seed=idx*331+17*s.seed+388;
    const random=()=>hash(seed++);
    const x=(s.boltX ?? 670)+135*(random()-.5);
    const h=max(1,min(432,s.sky*432));
    const a=exp(-age*4.5)*smooth(age/.045);
    const open=Boolean(s.horizon);
    const halo=g.createRadialGradient(x,8,2,x,h*.1,536);
    halo.addColorStop(0,'rgba(245,245,255,.90)');
    halo.addColorStop(.43,'rgba(185,194,249,.42)');
    halo.addColorStop(1,'rgba(147,154,219,0)');
    g.globalCompositeOperation='screen';
    g.globalAlpha=a*(open ? .91 : .48);
    g.fillStyle=halo;g.fillRect(0,0,1200,432);
    if(!open || age>.72) return;
    const core=new Path2D(), forks=new Path2D();
    function trace(path,x1,y1,x2,y2,n,branch){
      if(n===0){path.moveTo(x1,y1);path.lineTo(x2,y2);return;}
      const d=Math.hypot(x1-x2,y1-y2);
      const mx=(x1+x2)/2 + (.54*random()-.27)*d;
      const my=(y1+y2)/2 + (.28*random()-.14)*d;
      trace(path,x1,y1,mx,my,n-1,branch);
      trace(path,mx,my,x2,y2,n-1,branch);
      if(branch && n>2 && n<6 && random()>.38) {
        const len=(h-my)*(.32+.58*random());
        trace(forks,mx,my,mx+len*(random()>.5?1:-1)*(.5+random()),my+len,4,false);
      }
    }
    trace(core,x,-8,x+130*(random()-.5),h,6,true);
    g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='#c2c7ff';
    g.globalAlpha=a*.11;g.lineWidth=11;g.stroke(core);
    g.globalAlpha=a*.23;g.lineWidth=5;g.stroke(core);
    g.globalAlpha=a*.77;g.lineWidth=.85;g.stroke(forks);
    g.strokeStyle='#fff';g.globalAlpha=min(1,a*1.8);g.lineWidth=1.86;g.stroke(core);
  }
  const wet={rainy:.68,pouring:1,'lightning-rainy':.85,'snowy-rainy':.44,hail:.23,exceptional:1};
  return function paintWeather(g,s) {
    const w=s.weather;
    const rainLevel=Object.hasOwn(wet,w) ? wet[w] : 0;
    const [drift,slope]=breeze(s.t,s.wind);
    g.save();
    if(w==='windy'||w==='windy-variant')wind(g,s,drift,slope);
    if(rainLevel) rain(g,s,rainLevel,drift,slope);
    if(w==='snowy'||w==='snowy-rainy'||w==='hail')
      flakes(g,s,w==='snowy-rainy' ? .61 : 1,drift,w==='hail');
    if(w==='lightning'||w==='lightning-rainy'||w==='exceptional'){
      g.save(); lightning(g,s); g.restore();
    }
    if(rainLevel)glass(g,s,rainLevel);
    g.restore();
  };
})();
