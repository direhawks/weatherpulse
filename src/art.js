// SVG paint servers need distinct IDs, including when several cards share a page.
let artSerial = 0;
const artId = () => 'wp-art-' + (++artSerial) + '-';

function weatherIcon(condition, night = false) {
  const id = artId();
  const defs = [];
  function paint(name, stops, radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    const axis = radial ? 'cx=".35" cy=".2" r=".82"' : 'x1=".32" y1="0" x2=".6" y2="1"';
    defs.push(`<${tag} id="${id}${name}" ${axis}>` +
      stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('') +
      `</${tag}>`);
    return `url(#${id}${name})`;
  }
  function glow(x, y, radius, color) {
    defs.push(`<radialGradient id="${id}halo"><stop stop-color="${color}" stop-opacity=".58"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#${id}halo)"/>`;
  }
  const group = (name, body) => `<g class="wp-${name}">${body}</g>`;
  const place = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');

  function sun() {
    const gold = paint('gold', ['#fff8b6','#ffe06a','#ffac27'], true);
    const rays = repeat(12, i => `<path transform="rotate(${i * 30} 48 48)" d="M48 17V${i % 2 ? 10 : 6}"/>`);
    return glow(48, 48, 48, '#ffb831') +
      group('turn', `<g stroke="#ffcd52" stroke-width="4.3" stroke-linecap="round">${rays}</g>`) +
      `<circle cx="48" cy="48" r="24.8" fill="${gold}" stroke="#ffe075" stroke-width="1.3"/>
       <path d="M30 43Q33 30 48 28" stroke="#fff9cd" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>`;
  }
  function moon() {
    const ivory = paint('ivory', ['#fffce3','#fff1af','#f6c56a'], true);
    const star = '<path fill="#fff9cc" d="M0-10C1-3 2-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"/>';
    return glow(44, 49, 45, '#a8c6ff') +
      group('tilt', `<path d="M52 15A34 34 0 1 0 80 61A29 29 0 0 1 52 15Z" fill="${ivory}" stroke="#fff0b0" stroke-width="1.25"/>`) +
      group('star', place(68, 23, 1, star) + place(56, 38, .45, star)) +
      group('star-alt', place(80, 44, .6, star) + place(24, 13, .45, star));
  }
  function cloud(x = 9, y = 10, s = 1, shade = 'ice') {
    const colors = {
      ice: ['#ffffff', '#edf6ff', '#adc9e4'],
      far: ['#d6e8f9', '#99b5cf', '#7495b8'],
      storm: ['#d9e8ff', '#9eb6dd', '#5a77a7'],
      mist: ['#fbfdff','#d6e9ff','#88a3bf']
    };
    const fill = paint(shade, colors[shade]);
    return place(x, y, s, `
      <path d="M16 48C-3 48-7 21 12 17C17-4 47-6 55 14C82 9 86 48 61 48Z" fill="${fill}"/>
      <path d="M3 31Q4 21 14 19C18 0 46-5 55 16Q70 13 75 29C74 19 65 12 55 14C47-6 17-4 12 17Q2 20 3 31Z" fill="#fff" opacity=".65"/>
      <path d="M6 38Q9 45 18 45H60Q71 45 76 35Q73 48 61 48H16Q8 47 6 38Z" fill="#7595b7" opacity=".21"/>`);
  }
  function rain(xs, heavy = false) {
    return xs.map((x, i) => `<path class="wp-rain" style="animation-delay:${-((i * 7) % 11) / 10}s"
      d="M${x} ${62 + (i % 2) * 5}l${heavy ? '-8 19' : '-5 12'}" stroke="${i % 2 ? '#579dff' : '#58d8ff'}"
      stroke-width="${heavy ? 4.7 : 5.2}" stroke-linecap="round"/>`).join('');
  }
  function frozen(hail = false, mixed = false) {
    const particle = hail ? '<circle r="4.6" fill="#dafbff" stroke="#85d4ff" stroke-width="1.4"/>' :
      '<path d="M0-7V7M-6-3.5L6 3.5M-6 3.5L6-3.5" stroke="#cef5ff" stroke-width="2.9" stroke-linecap="round"/>';
    return (mixed ? [41, 69] : [25, 48, 71]).map((x, i) =>
      place(x, 68 + (i % 2) * 10, 1, `<g class="wp-${hail ? 'hail' : 'flake'}" style="animation-delay:-${i * .66}s">${particle}</g>`)).join('');
  }
  function bolt() {
    return glow(48, 64, 32, '#ffc83d') +
      group('flash', `<path fill="${paint('bolt', ['#ffffb3','#ffc335','#ff9425'])}" stroke="#ffe588" stroke-width="1.5" stroke-linejoin="round" d="M49 41H64L51 59H61L34 89L43 66H34Z"/>`);
  }
  function wind() {
    return `<g fill="none" stroke-linecap="round" stroke-width="5.6" stroke="#bceaff">
      <path class="wp-gust" d="M15 31H49C69 31 63 6 48 12Q42 14 42 20"/>
      <path class="wp-gust-alt" d="M7 47H75C92 47 92 25 77 25Q70 25 69 32" stroke="#ecfaff"/>
      <path class="wp-gust" d="M25 63H58C75 63 74 85 60 85Q52 85 51 79" stroke="#81c6fa"/>
    </g>`;
  }

  let body;
  switch (condition) {
    case 'sunny': body = sun(); break;
    case 'clear-night': body = moon(); break;
    case 'partlycloudy':
      body = place(25, 0, .74, night ? moon() : sun()) + group('drift', cloud(6, 34, 1));
      break;
    case 'cloudy':
      body = group('drift-back', cloud(25, 16, .86, 'far')) + group('drift', cloud(6, 32, 1));
      break;
    case 'fog':
      body = cloud(10, 11, .96, 'mist') + `<g stroke-width="5.2" stroke-linecap="round" stroke="#e0f5ff">
        <path class="wp-gust" d="M14 53H83"/><path class="wp-gust-alt" d="M20 66H74" opacity=".8"/>
        <path class="wp-gust" d="M29 79H68" opacity=".55"/></g>`;
      break;
    case 'hail': body = cloud(9, 10, 1, 'storm') + frozen(true); break;
    case 'lightning': body = cloud(9, 10, 1, 'storm') + bolt(); break;
    case 'lightning-rainy': body = cloud(9, 10, 1, 'storm') + rain([27, 68, 78]) + bolt(); break;
    case 'pouring': body = cloud(9, 7, 1, 'storm') + rain([24, 37, 50, 63, 76], true); break;
    case 'rainy': body = cloud() + rain([30, 50, 70]); break;
    case 'snowy': body = cloud() + frozen(); break;
    case 'snowy-rainy': body = cloud() + rain([25, 57]) + frozen(false, true); break;
    case 'windy': body = wind(); break;
    case 'windy-variant': body = cloud(7, 5, .82) + place(21, 43, .61, wind()); break;
    case 'exceptional':
      body = glow(48, 49, 46, '#ff8839') +
        group('flash', `<path d="M42 16Q48 6 54 16L87 72Q92 82 80 82H16Q4 82 9 72Z" fill="${paint('warn', ['#ffe99b','#ffc455','#f67a38'])}"/>
        <path d="M48 36V55M48 68V68.2" stroke="#5b3524" stroke-linecap="round" stroke-width="8"/>`);
      break;
    default:
      body = `<circle cx="48" cy="48" r="31" fill="none" stroke="#a2bdd4" stroke-width="4" stroke-dasharray="6 5"/>
        <path d="M38 40C38 26 60 26 58 40C57 47 48 47 48 54M48 65V65.2" stroke="#c3d6e5" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  }
  return `<svg class="wp-icon" viewBox="0 0 96 96" aria-hidden="true" focusable="false">${defs.length ? '<defs>' + defs.join('') + '</defs>' : ''}${body}</svg>`;
}

function weatherSky(condition, night = false) {
  const dark = night || condition === 'clear-night';
  const fair = condition === 'partlycloudy' || condition === 'sunny';
  const storm = condition === 'lightning' || condition === 'lightning-rainy';
  const snowy = condition === 'snowy' || condition === 'snowy-rainy' || condition === 'hail';
  const mist = condition === 'fog';
  const wet = ['rainy', 'lightning-rainy', 'pouring', 'snowy-rainy'].includes(condition);
  const clouds = wet || snowy || storm || mist ||
    ['partlycloudy', 'cloudy', 'windy-variant'].includes(condition);
  const tone = dark ? '#5875b9' : storm ? '#9a91e0' : fair ? '#ffc266' : snowy ? '#bde6ff' :
    condition === 'exceptional' ? '#ffa25b' : '#86c6f7';
  const id = artId();
  const field = (count, draw) => Array.from({length: count}, (_, i) =>
    draw(((i * 131) % 529), ((i * 37) % 128), i)).join('');
  let scene = '';
  if (dark) {
    scene += `<g class="wp-stars" fill="#eff3ff">${field(30, (x, y, i) =>
      `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.5}"/>`)}</g>`;
  } else if (fair) {
    scene += `<g class="wp-rays" fill="#ffdb92">
      <path d="M322 -10L105 128H157L348 -10ZM369 -10L344 128H362L382 -10ZM356 -10L228 128H278L367 -10ZM405 -10L466 128H513L419 -10Z"/>
    </g>`;
  }
  if (clouds) {
    const bank = 'M0 81Q20 57 62 61C73 37 108 33 136 38C171-9 259 0 278 46C301 33 331 35 350 57Q401 43 438 77V128H0Z';
    scene += `<defs><linearGradient id="${id}vapor" x2="0" y2="1">
      <stop stop-color="#e1f3ff" stop-opacity=".85"/><stop offset="1" stop-color="#b9ddff" stop-opacity="0"/>
      </linearGradient></defs>
      <g fill="url(#${id}vapor)" opacity="${mist ? .35 : dark ? .12 : .21}">
        <path class="wp-cloud-back" transform="translate(49 -27) scale(1.3 .94)" d="${bank}"/>
        <path class="wp-cloud-front" transform="translate(219 22) scale(.92 .81)" d="${bank}"/>
      </g>`;
  }
  if (storm) {
    scene += '<path class="wp-sky-bolt" d="M380 0L338 51H358L312 107L371 46H352L386 0Z" fill="#edeaff"/>';
  }
  if (wet) {
    const heavy = condition === 'pouring';
    const streaks = field(heavy ? 58 : 30, (x, y, i) => `M${x} ${y}l-4 ${heavy ? 17 : 10 + i % 3}`);
    scene += `<path class="wp-shower" stroke="#90d5ff" stroke-width="1.5" stroke-linecap="round" fill="none" d="${streaks}"/>`;
  }
  if (snowy) {
    const flakes = field(condition === 'snowy-rainy' ? 15 : 27,
      (x, y, i) => `<circle cx="${x}" cy="${y}" r="${(i % 3) * .5 + 1}"/>`);
    scene += `<g class="wp-flurry" fill="#e1f5ff">${flakes}</g>`;
  }
  if (mist || condition === 'windy' || condition === 'windy-variant') {
    scene += `<path class="wp-breeze" stroke="#d3eeff" stroke-width="${mist ? 10 : 2}" stroke-linecap="round"
      fill="none" d="M225 31q42 -5 109 1M150 76q43 8 100 2M278 60q60 -8 146 1M324 94q34 3 76 1"/>`;
  }
  return `<div class="wp-sky" aria-hidden="true" style="--wp-sky-tone:${tone}"><svg viewBox="0 0 500 128" preserveAspectRatio="none" focusable="false">${scene}</svg></div>`;
}

const ART_CSS = `
.wp-icon{display:block;width:1em;height:1em;flex:none;overflow:visible}
.wp-icon .wp-turn,.wp-icon .wp-tilt{transform-origin:48px 48px}
.wp-icon .wp-turn{animation:wp-turn 48s linear infinite}
.wp-icon .wp-tilt{animation:wp-tilt 9s ease-in-out infinite alternate}
.wp-icon .wp-star{animation:wp-sparkle 2.4s ease-in-out infinite alternate}
.wp-icon .wp-star-alt{animation:wp-sparkle 3s -2.6s ease-in-out infinite alternate-reverse}
.wp-icon .wp-drift{animation:wp-drift 5.2s ease-in-out infinite alternate}
.wp-icon .wp-drift-back{animation:wp-drift 6s ease-in-out infinite alternate-reverse}
.wp-icon .wp-rain{animation:wp-rain 1.16s linear infinite}
.wp-icon .wp-hail{animation:wp-hail 1.4s ease-in infinite}
.wp-icon .wp-flake{animation:wp-flake 2.4s linear infinite}
.wp-icon .wp-flash{animation:wp-flash 5.6s ease-out infinite}
.wp-icon .wp-gust{animation:wp-gust 2.6s ease-in-out infinite alternate}
.wp-icon .wp-gust-alt{animation:wp-gust 2.2s ease-in-out infinite alternate-reverse}
.wp-sky{position:absolute;inset:0;pointer-events:none;overflow:hidden;
  background:radial-gradient(ellipse 66% 133% at 76% -21%,var(--wp-sky-tone),transparent 96%);
  opacity:.75;mask-image:linear-gradient(180deg,#000 0%,#000b 48%,transparent 100%);
  -webkit-mask-image:linear-gradient(180deg,#000 0%,#000b 48%,transparent 100%)}
.wp-sky>svg{display:block;width:100%;height:100%}
.wp-sky .wp-stars{opacity:.6;animation:wp-sparkle 4s ease-in-out infinite alternate}
.wp-sky .wp-rays{opacity:.16;transform-origin:370px 0;animation:wp-tilt 12s ease-in-out infinite alternate}
.wp-sky .wp-cloud-front{animation:wp-bank 17s ease-in-out infinite alternate}
.wp-sky .wp-cloud-back{animation:wp-bank 24s ease-in-out infinite alternate-reverse}
.wp-sky .wp-sky-bolt{opacity:.25;animation:wp-lightning 6s ease-out infinite}
.wp-sky .wp-shower{opacity:.48;animation:wp-shower 1.65s linear infinite}
.wp-sky .wp-flurry{opacity:.76;animation:wp-flurry 4s ease-in-out infinite}
.wp-sky .wp-breeze{opacity:.22;animation:wp-bank 5s ease-in-out infinite alternate}
@keyframes wp-turn{to{transform:rotate(360deg)}}
@keyframes wp-tilt{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes wp-sparkle{from{opacity:.38}to{opacity:.98}}
@keyframes wp-drift{from{transform:translate(-3px,1px)}to{transform:translate(3px,-1px)}}
@keyframes wp-rain{0%{opacity:0;transform:translate(2px,-5px)}25%,72%{opacity:1}100%{opacity:0;transform:translate(-4px,10px)}}
@keyframes wp-hail{0%{opacity:0;transform:translateY(-5px)}25%{opacity:1}68%{transform:translateY(8px)}86%{opacity:1;transform:translateY(2px)}100%{opacity:0;transform:translateY(6px)}}
@keyframes wp-flake{0%{opacity:0;transform:translate(-2px,-6px)}26%,70%{opacity:1}50%{transform:translate(2px,2px) rotate(20deg)}100%{opacity:0;transform:translate(-2px,9px) rotate(40deg)}}
@keyframes wp-flash{0%,70%,79%,100%{opacity:1}74%{opacity:.5}}
@keyframes wp-gust{from{transform:translateX(-4px)}to{transform:translateX(4px)}}
@keyframes wp-bank{from{translate:-48px 0}to{translate:48px 0}}
@keyframes wp-lightning{0%,68%,76%,100%{opacity:0}70%{opacity:.8}}
@keyframes wp-shower{0%{opacity:0;transform:translate(16px,-43px)}18%,78%{opacity:.54}100%{opacity:0;transform:translate(-16px,43px)}}
@keyframes wp-flurry{0%{opacity:0;transform:translate(-8px,-29px)}25%,65%{opacity:.78}50%{transform:translate(4px,0)}100%{opacity:0;transform:translate(-8px,29px)}}
.wp-static .wp-icon *,.wp-static .wp-sky *{animation:none}
@media (prefers-reduced-motion:reduce){.wp-icon *,.wp-sky *{animation:none!important}}
`;
