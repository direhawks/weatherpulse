import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const version = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+)\b/m)?.[1];
if (!version) throw new Error('Missing release version');
const parts = ['config', 'art', 'data', 'forecast', 'editor', 'card'].map(name => read('src/' + name + '.js'));
const scenes = ['sky', 'coast', 'extras', 'city', 'pixel', 'sakura', 'reef', 'savanna', 'rail', 'orbit', 'posters', 'weather', 'tiles', 'live']
  .map(name => read('src/scenes/' + name + '.js'));
// HACS installs one JS module. Keep photos embedded and defer image decoding
// and all landscape-specific setup until a nature theme is actually used.
const themes = new Script(parts[0] + '\nSTRIP_THEMES').runInNewContext();
const webp = path => 'data:image/webp;base64,' + readFileSync('src/' + path + '.webp').toString('base64');
const image = name => webp('nature/' + name);
const backgrounds = {};
for (const [key, theme] of Object.entries(themes)) {
  if (!theme.photoTiles || theme.chalk) continue;
  backgrounds[key] = theme.seasonal
    ? Object.fromEntries(['spring', 'summer', 'autumn', 'winter'].map(season =>
      [season, image('seasons/' + key + '-' + season)]))
    : { fixed: image(key) };
}
const nature = ['waves', 'weather', 'wildlife', 'landscape', 'botany', 'seasons', 'special', 'view']
  .map(name => read('src/nature/' + name + '.js'));
const chalk = name => webp('kridtkysten/' + name);
const chalkAssets = {
  art: ['spring','summer','autumn','winter'].map(chalk),
  tower: chalk('tower'), moon: chalk('moon'),
  seaFrames: Array.from({length:24}, (_,i) => chalk('sea-' + i))
};
const gallery = JSON.parse(read('src/gallery.json'));
if (Object.keys(themes).some(key => !gallery[key])) throw new Error('Missing theme preview');
const code = [
  '// WeatherPulse ' + version,
  '(() => {', '"use strict";',
  'const CARD_CSS = ' + JSON.stringify(read('src/card.css') + '\n' + read('src/compact.css')) + ';',
  'const GALLERY = ' + JSON.stringify(gallery) + ';',
  'let chalkAssets;',
  'function getChalkAssets() { return chalkAssets ??= ' + JSON.stringify(chalkAssets) + '; }',
  read('src/kridtkysten/scene.js'),
  'let NatureView;',
  'function createNature(theme, redraw) {',
  '  NatureView ??= (() => {', 'const backgrounds = ' + JSON.stringify(backgrounds) + ';',
  ...nature, '  })();', '  return new NatureView(theme, redraw);', '}',
  'const LiveScene = (() => {', ...scenes, '})();',
  ...parts, '})();', ''
].join('\n');
new Script(code);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/weatherpulse-card.js', code);
