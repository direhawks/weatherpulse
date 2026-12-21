import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => readFileSync(path, 'utf8');
const version = read('CHANGELOG.md').match(/^## (\d+\.\d+\.\d+)\b/m)?.[1];
if (!version) throw new Error('Missing release version');
const parts = ['config', 'art', 'data', 'forecast', 'editor', 'card'].map(name => read('src/' + name + '.js'));
const scenes = ['sky', 'coast', 'extras', 'city', 'pixel', 'sakura', 'reef', 'savanna', 'rail', 'orbit', 'weather', 'tiles', 'live']
  .map(name => read('src/scenes/' + name + '.js'));
const code = [
  '// WeatherPulse ' + version,
  '(() => {', '"use strict";',
  'const CARD_CSS = ' + JSON.stringify(read('src/card.css') + '\n' + read('src/compact.css')) + ';',
  'const LiveScene = (() => {', ...scenes, '})();',
  ...parts, '})();', ''
].join('\n');
new Script(code);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/weatherpulse-card.js', code);
