const DEFAULTS = {
  entity: '', fallback_entity: '', temperature_entity: '', language: 'auto',
  layout: 2, days: 5, precision: 0, auto_width: true, width: 440,
  strip_view: 'curve', strip_theme: 'fjord', scene_scale: 100, forecast_scale: 100,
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
const STRIP_VIEWS = {
  curve: ['Kurve', 'Curve'], mini: ['Mini', 'Mini'], side: ['Side om side', 'Side by side'],
  glass: ['Glas', 'Glass'], rows: ['Dagslinjer', 'Daily rows'],
  full: ['Fuld størrelse', 'Full size'], classic: ['Klassisk', 'Classic']
};
// Theme colours are defaults only. Explicit overrides survive design changes.
const STRIP_THEMES = {
  coast: { name: ['Vesterhavet', 'North Sea'], colours: {
    background: '#101f2e', text_color: '#f1f8ff', warm_color: '#ffdb91', cold_color: '#94e6e1', rain_color: '#a4d8ff'
  } },
  paper: { name: ['Papirbjerge', 'Paper peaks'], colours: {
    background: '#fff6e3', text_color: '#203844', muted_color: '#425567', warm_color: '#93371e', cold_color: '#1a5667', rain_color: '#1b4858'
  } },
  city: { name: ['Bylys', 'City lights'], colours: {
    background: '#0d1925', text_color: '#e9f4fb', warm_color: '#ffe2ae', cold_color: '#bcd8e9', rain_color: '#9ddeff'
  } },
  pixel: { name: ['Pixelhytten', 'Pixel cabin'], colours: {
    background: '#211e45', warm_color: '#ffda8b', cold_color: '#89e1fb', rain_color: '#b9d1ff'
  } },
  fjord: { name: ['Nordlys', 'Northern lights'], colours: {
    background: '#071522', text_color: '#ffffff', warm_color: '#ffce87', cold_color: '#8ec8ff', rain_color: '#adcddd'
  } },
  sakura: { name: ['Kirsebærhaven', 'Cherry garden'], colours: {
    background: '#fff3ec', text_color: '#54233c', muted_color: '#765062', warm_color: '#922541', cold_color: '#6b4760', rain_color: '#514867'
  } },
  reef: { name: ['Koralrevet', 'Coral reef'], colours: {
    background: '#022e41', warm_color: '#ffdb93', cold_color: '#69ecde', rain_color: '#a7eaff'
  } },
  savanna: { name: ['Savannen', 'Savanna'], colours: {
    background: '#2f1821', text_color: '#fff4db', muted_color: '#dcc2b9', warm_color: '#ffc36f', cold_color: '#f3d9cd', rain_color: '#ffe3af'
  } },
  rail: { name: ['Damptoget', 'Steam train'], colours: {
    background: '#152c28', text_color: '#ffefcd', muted_color: '#b7cfc2', warm_color: '#ffd677', cold_color: '#c6e8d2', rain_color: '#b1dcca'
  } },
  orbit: { name: ['I kredsløb', 'In orbit'], colours: {
    background: '#100f2a', text_color: '#f6f7ff', warm_color: '#f6f1ff', cold_color: '#84d5fd', rain_color: '#c2baff'
  } }
};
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
  }
  for (const [key, min, max] of [
    ['layout', 1, 10], ['width', 200, 1200], ['precision', 0, 1], ['opacity', 0, 100],
    ['margin_top', 0, 64], ['margin_right', 0, 64], ['margin_bottom', 0, 64], ['margin_left', 0, 64],
    ['scale_x', 60, 150], ['scale_y', 60, 150], ['text_size', 75, 135],
    ['scene_scale', 70, 150], ['forecast_scale', 75, 140],
    ['icon_size', 75, 135], ['padding', 0, 32], ['radius', 0, 36]
  ]) {
    const n = Number(input[key]);
    if (Number.isFinite(n)) c[key] = limit(Math.round(n), min, max);
    else c[key] = DEFAULTS[key];
  }
  c.days = Number(input.days) === 7 ? 7 : 5;
  if (!Object.hasOwn(STRIP_THEMES, c.strip_theme)) c.strip_theme = DEFAULTS.strip_theme;
  if (!Object.hasOwn(STRIP_VIEWS, c.strip_view)) c.strip_view = DEFAULTS.strip_view;
  c.live = c.layout === 2 && c.strip_view !== 'classic';
  c.compact = c.live && c.strip_view !== 'full';
  const colours = c.live ? STRIP_THEMES[c.strip_theme].colours : {};
  for (const key of ['background', 'text_color', 'muted_color', 'warm_color', 'cold_color', 'rain_color']) {
    if (typeof input[key] !== 'string' || !/^#[a-f0-9]{6}$/i.test(input[key])) c[key] = colours[key] ?? DEFAULTS[key];
  }
  return c;
}
