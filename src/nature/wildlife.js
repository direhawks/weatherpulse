// Local coordinates are in the 1200 x 432 scene. Trajectories are evaluated
// from time so a paused or off-screen card needs no particle simulation.
function paintWildlife(g, s) {
  const {theme, weather, wind, night, cover, dusk} = s;
  const {sin, cos, abs, max, min, pow, PI} = Math;
  const t = s.still ? 0 : s.t;
  const mod = (v, n) => v - n * Math.floor(v / n);
  const seed = i => mod(sin(i * 156.387 + 31.726) * 43917.58, 1);
  const storm = /lightning|pouring|exceptional|hail/.test(weather);
  const wet = /rain|snow/.test(weather);
  const muted = weather === 'fog' ? .31 : wet ? .57 : 1;
  const dark = min(1, night + .42 * dusk);
  const alpha = g.globalAlpha;
  if (storm || weather === 'snowy' || weather === 'snowy-rainy') return;
  g.save();

  // A gull is projected from its longitudinal (z), vertical (y) and lateral
  // axes. The flexible outer wing lags the shoulder and folds on the upstroke.
  function gull(x, y, span, heading, roll, beat, effort, opacity, salt) {
    const ca = cos(heading), sa = sin(heading), cr = cos(roll), sr = sin(roll);
    const inner = .24 + effort * .66 * sin(beat);
    const outer = -.39 + effort * 1.06 * sin(beat - .71);
    const fold = effort * max(0, cos(beat - .32));
    const a = .46 * cos(inner), b = .46 * sin(inner);
    const c = .50 * cos(outer) * (1 - .20 * fold), d = .50 * sin(outer);
    const light = (.15 + .85 * pow(max(0, cos(t * 1.33 + salt)), 3)) *
      (1 - .65 * dark) * (1 - .4 * cover);
    g.save();
    g.translate(x, y);
    g.scale(span, span);
    g.globalAlpha = alpha * opacity;
    g.lineWidth = .55 / span;
    g.lineJoin = 'round';
    g.fillStyle = g.strokeStyle = '#15202b';
    for (const side of [-1, 1]) {
      // The wrist, primaries and the visible edge of the secondary feathers.
      const point = (r, u, z) => {
        const lateral = r * side * cr - u * sr;
        return [lateral * ca + z * sa, -r * side * sr - u * cr + .38 * (lateral * sa - z * ca)];
      };
      const wrist = point(a, b, .16);
      const tip = point(a+c, b+d, -.19 - .36*fold);
      const trailing = point(a, b, -.046);
      g.beginPath();
      g.moveTo(...point(0, 0, .10));
      g.quadraticCurveTo(...point(.56*a, b*.75, .155), ...wrist);
      g.quadraticCurveTo(...point(a+.55*c, b+.40*d, .143 - .15*fold), ...tip);
      g.quadraticCurveTo(...point(a+.50*c, b+.52*d-.047, -.075 - .22*fold), ...trailing);
      g.quadraticCurveTo(...point(.63*a, b*.48-.057, -.132), ...point(0, -.046, -.12));
      g.closePath();
      g.fill();
      g.stroke();
      // The pale underwing catches light on a bank, leaving dark wing tips.
      g.save();
      g.clip();
      g.globalAlpha *= light * (.61 + .34 * side * sr);
      g.fillStyle = '#faf4db';
      g.beginPath();
      g.moveTo(...point(0, 0, .18));
      g.lineTo(...point(a,b,.2));
      g.lineTo(...point(a+.65*c,b+.64*d,.064-.14*fold));
      g.lineTo(...point(a+.43*c,b+.47*d-.04,-.085-.14*fold));
      g.lineTo(...trailing);
      g.lineTo(...point(0,-.013,-.092));
      g.fill();
      g.restore();
    }
    g.transform(ca, .38*sa, sa, -.38*ca, 0, 0);
    g.beginPath();
    g.moveTo(-.11,-.39);
    g.lineTo(-.063,-.18);
    g.bezierCurveTo(-.136,-.06,-.107,.20,-.057,.278);
    g.quadraticCurveTo(-.051,.34,-.014,.34);
    g.lineTo(0,.444);
    g.lineTo(.018,.34);
    g.bezierCurveTo(.089,.34,.145,-.05,.061,-.18);
    g.lineTo(.11,-.39);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  if (['dunes','lofoten','faroe','boathouse','windmill','cliffs','church','harbour','oak',
    'diner','camper','pier','lighthouse','cabin','glacier','observatory'].includes(theme) && night < .98) {
    const lake = ['boathouse','church','oak','diner','cabin','observatory'].includes(theme);
    const h = max(76, min(242, s.sky * 432));
    const direction = ['cliffs','harbour','faroe','pier','lighthouse'].includes(theme) ? -1 : 1;
    const visible = (1 - night * night) * muted;
    const amount = wet ? 2 : lake || theme === 'windmill' || theme === 'camper' ? 3 : s.cal ? 5 : 6;
    for (let i=0; i<amount; ++i) {
      const salt = 49*i + 17*s.seed;
      const far = i>2;
      const q = t + seed(salt)*3.1;
      const distance = (far ? .54 : 1) * (lake ? .69 : 1);
      const speed = (35 + 22*wind + 12*seed(salt+4)) * distance;
      const x = mod((far ? 480 : direction<0 ? 620 : 789) + direction*(t*speed - (i%3)*78) +
        27*sin(q*.68+i) + seed(salt+9)*52 + 66, 1332) - 66;
      const swoop = pow(.5+.5*cos(.69*q+salt), 6);
      const y = h*((far ? .27 : .45) + .11*sin(.57*q+i) + .24*swoop +
        .12*sin(q*.19+salt*3) + .052*(i%3));
      const span = (14 + 8*seed(salt+7)) * distance * (1 + .21*swoop);
      const heading = direction*(.66 + .39*sin(q*.54+salt));
      const roll = .41*sin(q*.74+salt) + .37*sin(q*1.12+i*2) * swoop;
      const beat = 2*PI*(2.37+.53*seed(salt+81))*q;
      const effort = pow(.5+.5*cos(1.43*q+salt), 4) * (.88-.27*wind);
      gull(x,y,span,heading,roll,beat,effort,visible*(far ? .62 : .9),salt);
    }
  }

  // Real leaves fall edge-on, turn broadside, then slip sideways again.
  if (theme === 'autumn' || (s.month>=2 && s.month<=10 && !wet && theme!=='windmill' && theme!=='glacier')) {
    const autumn = theme === 'autumn' || s.month>=8;
    const blossom=(s.month===3||s.month===4)&&['orchard','pond','harbour','diner','steam','camper','tram','pier','cabin','waterfall'].includes(theme);
    const count=theme==='autumn'?18:autumn?[8,24,15][s.month-8]:blossom?(s.month===3?42:19):s.month===2?0:(wind>.6?5:1);
    const colors = blossom ? ['#fff8ea','#ffbed3','#ffd0d0','#faeee7','#e8a9b5'] : s.month===10 ? ['#8c4c28','#6f301d','#99591a','#b37733','#a47465'] : autumn ? ['#9c3917','#cd5b12','#e38d20','#97331a','#eba634'] :
      ['#a7ad42','#918428','#719039','#799036','#579243'];
    for(let i=0; i<count; i++){
      const depth = seed(i+189);
      const speed = (blossom?.73:1)*(19 + 34*depth) * (1+.31*wind);
      const age = mod(t*speed+520*seed(i+202),520);
      const phase = i*6.37+t*(2.5+seed(i)*1.46);
      const x = mod(1340*seed(i+65)+t*(15+wind*88)*(.52+depth) +
        sin(t*.72+i)*wind*38 + cos(phase)*17 + 70,1340)-70;
      const y = age - 50 + 6*sin(phase*1.94);
      if (y < -20 || y > 450 || x < -16 || x > 1216) continue;
      const size = (2.1 + 8.6*depth*depth) * (blossom ? .5 : autumn ? .92 : .66);
      const twist = cos(phase*.82+2*i);
      g.save();
      g.translate(x,y);
      g.rotate(.63 - .63*wind + .93*sin(phase) + i*1.29);
      g.scale(size, size * (.09+.91*abs(twist)));
      g.globalAlpha = alpha*(.56+.39*depth)*(.96 - .83*night)*muted;
      g.fillStyle = colors[i%5];
      g.beginPath();
      g.moveTo(-1,0);
      g.quadraticCurveTo(-.87,-.39,-.32,-.45);
      g.lineTo(-.34,-.58);
      g.quadraticCurveTo(.03,-.57,.28,-.35);
      g.lineTo(.32,-.47);
      g.quadraticCurveTo(.76,-.28,1,.04);
      g.bezierCurveTo(.71,.03,.38,.55,-.16,.47);
      g.quadraticCurveTo(-.76,.36,-1,0);
      g.fill();
      g.fillStyle = twist>0 ? '#fff1ab73' : '#2c1e1c61';
      g.beginPath();
      g.moveTo(-1,0);
      g.quadraticCurveTo(-.18,-.21,1,.04);
      g.quadraticCurveTo(-.1,-.05,-1.31,.11);
      g.fill();
      g.restore();
    }
  }

  if (!wet && weather !== 'fog' && (theme==='autumn' || (s.month>1 && s.month<9 && !['cliffs','harbour','lighthouse','glacier'].includes(theme)))) {
    const evening = min(1, night + .78*dusk);
    const fireflies = evening * (s.month<4||s.month>7 ? 0 : 1) * (1-.85*wind);
    const sun = (1-night)*(1-cover*.87);
    g.globalCompositeOperation = 'screen';
    for (let i=0;i<42;i++) {
      const phase = seed(i+10)*6.283;
      const distance = seed(i+280);
      const firefly = theme!=='autumn' && i%3===0;
      const x = mod(1300*seed(i+501) + (firefly ? 25 : t*(11+wind*70)*(.35+distance)) +
        21*cos(t*.81+phase)+50,1300)-50;
      const y = firefly ?
        200+190*seed(i+299)+21*sin(t*1.55+phase)+11*cos(t*2.7+i) :
        mod(seed(i+903)*494 - t*(3+11*distance) + 13*cos(t*1.65+phase),494)-31;
      const glow = firefly ? fireflies * pow(.5+.5*cos(t*(1.9+seed(i))+phase),4) :
        sun * ((theme==='beeches'||theme==='waterfall') ? 1 : .63) * (.71+.29*sin(t*2.43+i)) *
        (.49+.51*pow(.5+.5*cos((x-725)*.017+y*.011),2));
      if (glow < .025 || x<0 || x>1200 || y<0 || y>432) continue;
      const r = .68 + distance*distance*(firefly ? 2.45 : 2.11);
      g.globalAlpha = alpha * glow;
      if(firefly || r>1.25){
        const radius = r*(firefly ? 6.7 : 3.35);
        const haze = g.createRadialGradient(x,y,0,x,y,radius);
        haze.addColorStop(0,firefly ? '#ffe669c7' : '#fff1ac7a');
        haze.addColorStop(.31,firefly ? '#dfec6930' : '#f6f0a31f');
        haze.addColorStop(1,'#ffee6200');
        g.fillStyle = haze;
        g.fillRect(x-radius,y-radius,2*radius,2*radius);
      }
      g.fillStyle = firefly ? '#fbffc6' : '#fff5db';
      g.beginPath();
      g.arc(x,y,r,0,PI*2);
      g.fill();
      if (!firefly && r>2.14 && (theme==='beeches'||theme==='waterfall')) {
        g.save();
        g.translate(x,y);
        g.rotate(.67*sin(t*2.83+i) + .71*wind);
        g.strokeStyle = '#fff5d5c7';
        g.lineWidth = .73;
        g.beginPath();
        g.moveTo(0,0);
        g.lineTo(-1,7);
        for(let k=-4;k<=4;k++){
          g.moveTo(0,1.3);
          g.quadraticCurveTo(k*.72,-1.7,k*1.26,-3.75+.17*k*k);
        }
        g.stroke();
        g.restore();
      }
    }
  }
  g.restore();
}
