const DEFAULTS = {
  entity: '', fallback_entity: '', temperature_entity: '', language: 'auto',
  layout: 2, days: 5, precision: 0, auto_width: true, width: 440,
  scale_x: 100, scale_y: 100, text_size: 100, icon_size: 100, padding: 16, radius: 16,
  margin_top: 0, margin_right: 0, margin_bottom: 0, margin_left: 0,
  background: '#192432', text_color: '#f5f9ff', muted_color: '#afc1d4', opacity: 96,
  warm_color: '#ffd17c', cold_color: '#8de3e1', rain_color: '#7ac4ff',
  animations: true, effects: true, show_source: true, show_wind: true,
  show_rain: true, show_current: true
};

const LAYOUTS = [
  ['Dobbeltkurve', 'Temperature curves'], ['Vejrstriber', 'Weather strips'],
  ['Temperaturspænd', 'Temperature ranges'], ['Fjordlandskab', 'Fjord panorama'],
  ['Termometre', 'Thermometers'], ['Dagens detaljer', 'Day in detail'],
  ['Vejrmatrix', 'Weather matrix'], ['Dagsliste', 'Daily list'],
  ['Regnsøjler', 'Rain columns'], ['Regnchancer', 'Chance of rain']
];
const CONDITIONS = {
  'clear-night': ['Klar nat', 'Clear night'], cloudy: ['Skyet', 'Cloudy'], fog: ['Tåge', 'Fog'],
  hail: ['Hagl', 'Hail'], lightning: ['Torden', 'Thunderstorms'],
  'lightning-rainy': ['Tordenbyger', 'Thunder showers'],
  partlycloudy: ['Let skyet', 'Partly cloudy'], pouring: ['Kraftig regn', 'Heavy rain'],
  rainy: ['Regn', 'Rain'], snowy: ['Sne', 'Snow'], 'snowy-rainy': ['Slud', 'Sleet'],
  sunny: ['Solskin', 'Sunny'], windy: ['Blæsende', 'Windy'],
  'windy-variant': ['Skyet og blæsende', 'Cloudy and windy'],
  exceptional: ['Ekstremt vejr', 'Extreme weather'], unavailable: ['Ikke tilgængelig', 'Unavailable']
};
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const limit = (n, low, high) => Math.min(high, Math.max(low, n));
function cardConfig(input = {}) {
  const c = { ...DEFAULTS };
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (typeof input[key] === typeof value) c[key] = input[key];
    if (key.endsWith('_color') || key === 'background') {
      if (!/^#[a-f0-9]{6}$/i.test(c[key])) c[key] = value;
    }
  }
  for (const [key, min, max] of [
    ['layout', 1, 10], ['width', 200, 1200], ['precision', 0, 1], ['opacity', 0, 100],
    ['margin_top', 0, 64], ['margin_right', 0, 64], ['margin_bottom', 0, 64], ['margin_left', 0, 64],
    ['scale_x', 60, 150], ['scale_y', 60, 150], ['text_size', 75, 135],
    ['icon_size', 75, 135], ['padding', 0, 32], ['radius', 0, 36]
  ]) {
    const n = Number(input[key]);
    if (Number.isFinite(n)) c[key] = limit(Math.round(n), min, max);
    else c[key] = DEFAULTS[key];
  }
  c.days = Number(input.days) === 7 ? 7 : 5;
  return c;
}
