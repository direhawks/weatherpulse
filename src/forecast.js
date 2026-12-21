const drop = '<svg aria-hidden="true" viewBox="0 0 16 20" fill="currentColor"><path d="M8 0C6 4 1 9 1 12a7 7 0 1 0 14 0C15 9 10 4 8 0Z"/></svg>';
const gust = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3"/></svg>';

function cardFormat(c, data, language, zone) {
  const da = language === 'da';
  const t = (a, b) => da ? a : b;
  const condition = value => CONDITIONS[value]?.[da ? 0 : 1] ?? t('Ukendt', 'Unknown');
  const locale = da ? 'da-DK' : 'en-GB';
  const clock = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', timeZone: zone });
  function date(row) {
    const isoDay = /^\d{4}-\d{2}-\d{2}$/.test(row.datetime);
    const time = new Date(row.datetime + (isoDay ? 'T12:00:00Z' : ''));
    const fmt = isoDay ? new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', timeZone: 'UTC' }) : clock;
    const parts = Object.fromEntries(fmt.formatToParts(time).map(p => [p.type, p.value]));
    const name = parts.weekday.replace('.', '').slice(0, 3);
    return [name[0].toUpperCase()+name.slice(1), parts.day];
  }
  const numbers = [0, 1, 2].map(n => new Intl.NumberFormat(locale, { maximumFractionDigits: n, useGrouping: false }));
  const number = (v, decimals=1) => v == null ? '–' : numbers[decimals].format(Object.is(+v.toFixed(decimals), -0) ? 0 : v);
  const temp = v => v == null ? '–' : number(v, c.precision) + '°';
  const unit = escapeHTML(data.precipitationUnit);
  const wind = escapeHTML(data.windUnit);
  const amount = row => number(row.precipitation, unit === 'in' ? 2 : 1);
  const chance = row => row.probability == null ? '–' : number(row.probability, 0) + '%';
  function direction(b) {
    if (b == null) return '';
    const sectors = ['N','NE','E','SE','S','SW','W','NW'];
    const point = typeof b === 'number' ? sectors[((Math.round(b/45) % 8) + 8) % 8] : b;
    return ' ' + escapeHTML(da ? point.replaceAll('E','Ø').replaceAll('W','V') : point);
  }
  return { t, condition, date, temp, number, unit, wind, amount, chance, direction };
}

function headerMarkup(c, d, fmt) {
  if (!c.show_current || !d.entity) return '';
  const { t, number, condition, wind, direction } = fmt;
  const source = c.show_source ? '<small class="provider" title="' + escapeHTML(d.source) + '">' +
    (d.fallback ? '<em>'+t('Reserve','Backup')+'</em>' : '') + escapeHTML(d.source) + '</small>' : '';
  const temperature = `<b>${number(d.temperature, c.precision)}<span>${d.temperature == null ? '' : escapeHTML(d.temperatureUnit)}</span></b>`;
  const breeze = c.show_wind && d.wind != null ? `${number(d.wind)} ${wind}${direction(d.bearing)}` : '';
  if (c.live && c.effects) {
    return `<header class="live-heading">
      <div class="current">${temperature}</div>
      <strong>${condition(d.condition)}</strong>
      <div class="station">${source}${breeze ? '<small>'+breeze+'</small>' : ''}</div>
    </header>`;
  }
  return `<header>
    <div class="observation">${weatherIcon(d.condition, d.night)}<div>
      <strong>${condition(d.condition)}</strong>${source}</div>
    </div>
    <div class="current">${temperature}${breeze ? `<small>${gust}${breeze}</small>` : ''}</div>
  </header>`;
}

// Continuous segments are kept separate across missing observations.
function curve(days, position, rainHeight, compact = false) {
  const x = i => (i + .5) * 500 / days.length;
  const y = n => compact ? 86 - position(n) * 72 : 75 - position(n) * 50;
  function path(key, stroke, dashed=false) {
    let line = '', points = '';
    days.forEach((row, i) => {
      if (row[key] == null) return;
      const prev = days[i-1]?.[key], px = x(i), py = y(row[key]), half = x(i) - x(0);
      line += prev == null ? `M${px} ${py}` : `C${half} ${y(prev)} ${half} ${py} ${px} ${py}`;
      if (compact) points += `M${px} ${py}h.001`;
    });
    // Non-scaling strokes keep markers round at any forecast height.
    return `<path d="${line}" stroke="${stroke}" stroke-width="${compact ? 1.7 : 2.4}" vector-effect="non-scaling-stroke" fill="none" ${dashed ? 'stroke-dasharray="4 5"' : ''}/>` +
      (points ? `<path d="${points}" stroke="${stroke}" stroke-width="5" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/>` : '');
  }
  const lines = path('low', 'var(--cold)',true) + path('high', 'var(--warm)');
  if (compact) return `<svg class="strip-curve" aria-hidden="true" viewBox="0 0 500 100" preserveAspectRatio="none">${lines}</svg>`;
  const grid = days.slice(1).map((_, i) => `<path stroke="currentColor" opacity=".14" stroke-dasharray="3 4" d="M${500*(i+1)/days.length} 3v97"/>`).join('');
  const rain = days.map((d,i) => {
    const h = rainHeight(d) * .32, w = 196/days.length;
    return h ? `<rect x="${x(i)-w/2}" y="${100-h}" width="${w}" height="${h}" rx="3" fill="var(--rain)" opacity=".34"/>` : '';
  }).join('');
  return `<svg class="curve" aria-hidden="true" viewBox="0 0 500 100" preserveAspectRatio="none">${grid}${rain}${lines}</svg>`;
}

// A layered, hand-drawn coastal panorama behind the fourth layout.
function coast() {
  const trees = Array.from({length: 50}, (_,i) => {
    const x = i*11, y = 131 + 14*Math.sin(i/7) - 5*Math.cos(i/4);
    return `<path transform="translate(${x} ${y}) scale(${.3+((i*37)%29)/48})" d="M0 0l-7 1 4-8h-2l4-8h-1l4-11 4 11H5l4 8H7l4 8Z"/>`;
  }).join('');
  return `<svg aria-hidden="true" class="panorama" viewBox="0 0 520 156" preserveAspectRatio="none">
    <defs><linearGradient id="wp-fjord" x2="0" y2="1"><stop stop-color="#285276" stop-opacity=".25"/><stop offset=".58" stop-color="#c88e7d" stop-opacity=".6"/><stop offset=".79" stop-color="#89cee8" stop-opacity=".6"/><stop offset="1" stop-color="#295064" stop-opacity=".7"/></linearGradient></defs>
    <rect width="520" height="156" fill="url(#wp-fjord)"/>
    <path d="M0 74L19 81 79 60 136 89 198 65 235 85 277 77 342 91 405 62 450 78 520 53V112H0" fill="#65769b"/>
    <path d="M0 91L75 79 109 88 168 75 235 106 318 91 356 98 434 72 493 87 520 75V112H0" fill="#304e6c"/>
    <path d="M0 84Q48 85 92 105L171 121H0M520 82Q466 85 439 106L347 116H520" fill="#17344c"/>
    <path d="M127 115h94m6 0h32m40 0h63m-97 5h64m-153 3h83m-10 5h82" stroke="#ffe0bf" opacity=".45"/>
    <g fill="#122b3d">${trees}<path d="M0 122Q70 148 140 141T270 125T392 118T520 147V156H0Z"/></g>
  </svg>`;
}

function forecastMarkup(c, data, fmt, selectedDate) {
  const { t, date, temp, number, condition, amount, unit, chance, wind, direction } = fmt;
  if (!data.entity) return '<div class="notice">' + (!c.entity && !c.fallback_entity
    ? t('Vælg en vejrkilde i indstillingerne.', 'Select a weather source in settings.')
    : t('Ingen vejrkilder er tilgængelige.', 'No weather sources are available.')) + '</div>';
  if (!data.days.length) return '<div class="notice">' + (data.status === 'loading'
    ? t('Henter prognosen …', 'Loading forecast …') : t('Prognosen mangler.', 'No forecast available.')) + '</div>';
  const days = data.days;
  const values = days.flatMap(d => [d.high,d.low]).filter(Number.isFinite);
  const min = values.length ? Math.min(...values) : 0, max = values.length ? Math.max(...values) : 0;
  const position = v => v == null || max === min ? .5 : limit((v-min)/(max-min), 0, 1);
  const precipMax = Math.max(.01, ...days.map(d => d.precipitation ?? 0));
  const rainHeight = d => c.show_rain ? limit((d.precipitation || 0)/precipMax, 0, 1)*100 : 0;
  const hasRain = c.show_rain && days.some(d => d.precipitation != null);
  const hasChance = c.show_rain && days.some(d => d.probability != null);
  const hasWind = c.show_wind && days.some(d => d.wind != null);
  const windows = (low, high) => {
    if (low == null || high == null) return '';
    const from = Math.min(position(low),position(high)), to = Math.max(position(low),position(high));
    return `<i style="--start:${from*94}%;--span:${6+94*(to-from)}%"></i>`;
  };
  const accent = d => {
    if (d.condition === 'sunny') return 'var(--warm)';
    if (/lightning|exceptional/.test(d.condition)) return '#baa6ff';
    if (/rain|pour/.test(d.condition)) return 'var(--rain)';
    if (/snow|hail/.test(d.condition)) return '#d9ecff';
    if (d.condition === 'partlycloudy') return '#8fe1c4';
    return 'var(--muted)';
  };
  const degree = (v, type) => `<span class="${type}">${temp(v)}</span>`;
  let selected = days.findIndex(d => d.datetime === selectedDate);
  if (selected === -1 && c.layout === 6) selected = 0;
  const list = days.map((d,i) => {
    const [day, dayNum] = date(d);
    const stamp = `<span class="stamp">${day}<small>${dayNum}</small></span>`;
    const icon = c.live && !c.compact ? '<canvas class="live-tile" width="192" height="424" aria-hidden="true"></canvas>' : weatherIcon(d.condition);
    const hi = degree(d.high,'hi'), lo = degree(d.low,'lo');
    const rain = hasRain ? `<span class="rain">${drop}${amount(d)}<small> ${unit}</small></span>` : '';
    const prob = hasChance ? `<span class="rain">${drop}${chance(d)}</span>` : '';
    const range = windows(d.low, d.high);
    const windText = hasWind ? `<span class="speed">${gust}${number(d.wind)}<small> ${wind}</small></span>` : '';
    const dayLabel = [day,dayNum,condition(d.condition), t('maks.', 'high'), temp(d.high),
      t('min.', 'low'),temp(d.low), hasRain && amount(d)+' '+unit, hasChance && chance(d)].filter(Boolean).join(' ');
    let body;
    switch(c.layout) {
      case 1:
        body = stamp+icon+`<span class="plot">
          ${d.high == null ? '' : `<span class="hi" style="top:${75-position(d.high)*50}%">${temp(d.high)}</span>`}
          ${d.low == null ? '' : `<span class="lo" style="top:${75-position(d.low)*50}%">${temp(d.low)}</span>`}</span>`+(rain || prob);
        break;
      case 2:
        body = stamp+icon+(c.live ? `<span class="${c.compact ? 'strip-temps' : 'live-degrees'}">${hi}${lo}</span>` : hi+lo)+(rain || prob);
        break;
      case 3:
        body = stamp+icon+(rain || prob)+lo+`<span class="span-track">${range}</span>`+hi;
        break;
      case 4:
        body = stamp+icon+`<span class="degrees">${hi}${lo}</span>`+(rain || prob);
        break;
      case 5:
        body = stamp+icon+`<span class="thermo">
          <span class="hi" style="bottom:${(d.high == null || d.low == null ? 1 : position(d.high))*94+6}%">${temp(d.high)}</span>${range}
          <span class="lo" style="top:${100-(d.high == null || d.low == null ? 0 : position(d.low))*94}%">${temp(d.low)}</span></span>`+(rain || prob);
        break;
      case 6:
        body = stamp+icon+`<span class="degrees">${hi}${lo}</span>`;
        break;
      case 7: {
        const heat = (v, name) => `<span class="cell ${name}" style="--heat:${v==null?0:8+24*position(v)}%">${temp(v)}</span>`;
        body = stamp+icon+heat(d.high, 'hi')+heat(d.low, 'lo')+(rain||prob)+windText;
        break;
      }
      case 8:
        body = stamp+icon+`<span class="phrase">${condition(d.condition)}</span>`+(rain || prob)+hi+lo;
        break;
      case 9:
        body = stamp+icon+`<span class="degrees">${hi}${lo}</span>` +
          (hasRain ? `<span class="hist"><i style="height:${rainHeight(d)}%"></i></span>${rain}${prob}` : prob);
        break;
      case 10: {
        const arc = hasChance && d.probability != null ? limit(d.probability,0,100) : null;
        body = stamp+`<span class="dial">${icon}${arc == null ? '' :
          `<svg aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" pathLength="100" stroke-dasharray="${arc} 100"/></svg>`}</span>`+
          prob+`<span class="degrees">${hi}${lo}</span>`+rain;
        break;
      }
    }
    return `<button data-day="${i}" type="button" aria-label="${dayLabel}" aria-pressed="${selected===i}" style="--tint:${accent(d)}">${body}</button>`;
  }).join('');
  const backdrop = c.compact && c.strip_view === 'curve' ? curve(days, position, rainHeight, true) :
    c.layout === 1 ? curve(days, position, rainHeight) : c.layout === 4 ? coast() : '';
  const row = days[selected];
  let detail = '';
  if (row) {
    const cell = (label, text) => `<div><small>${label}</small><b>${text}</b></div>`;
    const [day, dayNum] = date(row);
    detail = `<div class="detail" aria-live="polite">
      <div class="headline">${weatherIcon(row.condition)}<div><small>${day} ${dayNum}.</small><b>${condition(row.condition)}</b></div>
        <div class="degrees">${degree(row.high,'hi')}${degree(row.low,'lo')}</div></div>
      <div class="metrics">
        ${c.show_rain && row.precipitation != null ? cell(t('Nedbør','Rain'),amount(row)+' '+unit):''}
        ${c.show_rain && row.probability != null ? cell(t('Sandsynlighed','Chance'),chance(row)):''}
        ${c.show_wind && row.wind != null ? cell(t('Vind','Wind'),number(row.wind)+' '+wind+direction(row.bearing)):''}
        ${row.humidity != null ? cell(t('Fugt','Humidity'),number(row.humidity,0)+'%'):''}
      </div>
    </div>`;
  }
  const note = [];
  if (days.length < c.days) note.push(t('Kilden viser kun '+days.length+' af '+c.days+' dage', 'Source provides '+days.length+' of '+c.days+' days'));
  if (data.aggregated) note.push(t('Beregnet fra delprognoser', 'From interval forecasts'));
  const layout = c.compact ? 'compact' : 'l' + c.layout;
  return `<div class="forecast ${layout}${days.length>5?' seven':''}${hasRain||hasChance?' has-rain':''}" style="--cols:${days.length}">
    ${backdrop}${list}</div>${detail}${note.length ? '<small class="note">'+note.join(' · ')+'</small>' : ''}`;
}
