const DEFAULTS = {
  entity: '', fallback_entity: '', temperature_entity: '', language: 'auto',
  layout: 2, days: 5, precision: 0, auto_width: true, width: 440,
  strip_view: 'curve', strip_theme: 'fjord', scene_scale: 100, forecast_scale: 100,
  scale_x: 100, scale_y: 100, text_size: 100, icon_size: 100, padding: 16, radius: 16,
  margin_top: 0, margin_right: 0, margin_bottom: 0, margin_left: 0,
  background: '#192432', text_color: '#f5f9ff', muted_color: '#afc1d4', opacity: 96,
  warm_color: '#ffd17c', cold_color: '#8de3e1', rain_color: '#7ac4ff',
  animations: true, effects: true, weather_tint: false, show_source: true, show_wind: true,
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
  kridtkysten: { name: ['Kridtkysten', 'Chalk Coast'], photoTiles: 'coast', seasonal: true, chalk: true, colours: {
    background: '#0e1c20', text_color: '#f1f8ff', warm_color: '#ffdb91', cold_color: '#94e6e1', rain_color: '#a4d8ff'
  } },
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
  } },
  islets: { name: ['Let · Skærgård', 'Light · Island sail'], lightTiles: 'coast', colours: {
    background: '#102d3a', warm_color: '#ffd28e', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  tuscany: { name: ['Let · Toscana', 'Light · Tuscan dawn'], lightTiles: 'savanna', colours: {
    background: '#352335', warm_color: '#ffba78', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  gondola: { name: ['Let · Alpebanen', 'Light · Alpine lift'], lightTiles: 'fjord', colours: {
    background: '#142940', warm_color: '#ffbd7d', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  kyoto: { name: ['Let · Kyotos haver', 'Light · Kyoto gardens'], lightTiles: 'sakura', colours: {
    background: '#30223e', warm_color: '#ffacaf', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  polder: { name: ['Let · Vindmøllen', 'Light · The windmill'], lightTiles: 'rail', colours: {
    background: '#132e32', warm_color: '#ffdb8d', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  stargazer: { name: ['Let · Kosmos', 'Light · Cosmos'], lightTiles: 'orbit', colours: {
    background: '#131c3b', warm_color: '#ffbbb0', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  skyline: { name: ['Let · Havnebroen', 'Light · Harbour bridge'], lightTiles: 'city', colours: {
    background: '#1a2141', warm_color: '#ffc179', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  ember: { name: ['Let · Skovhytten', 'Light · Forest hideaway'], lightTiles: 'rail', colours: {
    background: '#112831', warm_color: '#ffd188', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  mesa: { name: ['Let · Den røde kløft', 'Light · Red canyon'], lightTiles: 'savanna', colours: {
    background: '#39202a', warm_color: '#ffca83', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  lanterns: { name: ['Let · Lysfest', 'Light · Lantern festival'], lightTiles: 'coast', colours: {
    background: '#221c39', warm_color: '#ffb970', cold_color: '#a4e7ef', rain_color: '#a5d9ff'
  } },
  dunes: { name: ['Klitternes lys', 'Dune light'], photoTiles: 'coast', colours: {
    background: '#262224', warm_color: '#ffd091', cold_color: '#adceea', rain_color: '#b0d7fa'
  } },
  autumn: { name: ['Efterår ved broen', 'Autumn at the jetty'], photoTiles: 'coast', colours: {
    background: '#28211f', warm_color: '#ffcf8a', cold_color: '#c9dfed', rain_color: '#b0d7fa'
  } },
  lofoten: { name: ['Nordlysfjorden', 'Aurora fjord'], photoTiles: 'fjord', colours: {
    background: '#101b32', warm_color: '#ffd699', cold_color: '#93dff5', rain_color: '#b0d7fa'
  } },
  faroe: { name: ['Færøernes kyst', 'Faroese coast'], photoTiles: 'coast', colours: {
    background: '#13242c', warm_color: '#fbe2a7', cold_color: '#b9e5e3', rain_color: '#b0d7fa'
  } },
  orchard: { name: ['Æblehaven', 'Apple orchard'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#192327', warm_color: '#ffdd97', cold_color: '#9cdde1', rain_color: '#b0d7fa'
  } },
  boathouse: { name: ['Bådehuset', 'Boathouse'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#112539', warm_color: '#ffd580', cold_color: '#91cdea', rain_color: '#b0d7fa'
  } },
  windmill: { name: ['Møllemarken', 'Windmill fields'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#29221c', warm_color: '#ffda8b', cold_color: '#b7dff9', rain_color: '#b0d7fa'
  } },
  bridge: { name: ['Stenbroen', 'Stone bridge'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#16231e', warm_color: '#fae091', cold_color: '#97e1d3', rain_color: '#b0d7fa'
  } },
  cliffs: { name: ['Møns Klint', 'Cliffs of Møn'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#0c2933', warm_color: '#ffe098', cold_color: '#85eced', rain_color: '#b0d7fa'
  } },
  church: { name: ['Fjordkirken', 'Fjord church'], photoTiles: 'fjord', seasonal: true, colours: {
    background: '#151d37', warm_color: '#ffcf98', cold_color: '#9fcfee', rain_color: '#b0d7fa'
  } },
  pond: { name: ['Kirsebærdammen', 'Cherry pond'], photoTiles: 'sakura', seasonal: true, colours: {
    background: '#281f29', warm_color: '#ffd296', cold_color: '#cdb7fc', rain_color: '#b0d7fa'
  } },
  beeches: { name: ['Bøgealléen', 'Beech avenue'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#172524', warm_color: '#fad489', cold_color: '#bcdcd4', rain_color: '#b0d7fa'
  } },
  harbour: { name: ['Fiskerlejet', 'Fishing village'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#112b39', warm_color: '#ffc693', cold_color: '#a4ddfb', rain_color: '#b0d7fa'
  } },
  oak: { name: ['Den gamle eg', 'Old oak'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#241f25', warm_color: '#ffd192', cold_color: '#add4f0', rain_color: '#b0d7fa'
  } },
  diner: { name: ['Neon & krom', 'Neon and chrome'], photoTiles: 'city', seasonal: true, colours: {
    background: '#291d25', warm_color: '#ffc294', cold_color: '#8be7e2', rain_color: '#b0d7fa'
  } },
  steam: { name: ['Dampekspressen', 'Steam express'], photoTiles: 'rail', seasonal: true, colours: {
    background: '#202720', warm_color: '#ffce7e', cold_color: '#a6e2d0', rain_color: '#b0d7fa'
  } },
  camper: { name: ['Feriebussen', 'Camper van'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#272522', warm_color: '#ffd080', cold_color: '#acddea', rain_color: '#b0d7fa'
  } },
  tram: { name: ['Sporvognen', 'Tram'], photoTiles: 'city', seasonal: true, colours: {
    background: '#1c2826', warm_color: '#ffd28f', cold_color: '#a2e8e1', rain_color: '#b0d7fa'
  } },
  pier: { name: ['Sommerparken', 'Summer fair'], photoTiles: 'city', seasonal: true, colours: {
    background: '#291b2e', warm_color: '#ffbf9d', cold_color: '#acdbfe', rain_color: '#b0d7fa'
  } },
  lighthouse: { name: ['Fyrtårnet', 'Lighthouse'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#0e2032', warm_color: '#ffdc99', cold_color: '#89e1ff', rain_color: '#b0d7fa'
  } },
  cabin: { name: ['Skovhytten', 'Forest cabin'], photoTiles: 'fjord', seasonal: true, colours: {
    background: '#101f36', warm_color: '#ffce86', cold_color: '#8fd6ff', rain_color: '#b0d7fa'
  } },
  glacier: { name: ['Isfjorden', 'Ice fjord'], photoTiles: 'fjord', seasonal: true, colours: {
    background: '#102845', warm_color: '#e8f4ff', cold_color: '#79eff3', rain_color: '#b0d7fa'
  } },
  waterfall: { name: ['Det blå vandfald', 'Blue waterfall'], photoTiles: 'coast', seasonal: true, colours: {
    background: '#0f2433', warm_color: '#e1e7ff', cold_color: '#6ae0fc', rain_color: '#b0d7fa'
  } },
  observatory: { name: ['Stjernekig', 'Stargazing'], photoTiles: 'orbit', seasonal: true, colours: {
    background: '#141c38', warm_color: '#ffdfb4', cold_color: '#92bfff', rain_color: '#b0d7fa'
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
