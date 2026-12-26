// Р—Р°РїСѓСЃРєР°РµС‚СЃСЏ РёР· РєРѕСЂРЅСЏ РїСЂРѕРµРєС‚Р° РїРѕСЃР»Рµ npm ci.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const { Script } = require('node:vm');
const read = file => fs.readFileSync(file, 'utf8');
const html = dir => fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => path.join(dir, f));
const pages = ['.', 'creatingMI', 'creatingSSH', 'history', 'docs', 'dist', 'src'].flatMap(html);
const origin = 'https://kondrashov-m.ru';

function checkAsset(ref, file) {
  const url = new URL(ref, new URL(file.replaceAll('\\', '/'), origin));
  if (url.origin !== origin) return;
  const name = decodeURIComponent(url.pathname.slice(1));
  assert(!name.startsWith('node_modules/'), file);
  assert(fs.existsSync(name), file + ' в†’ ' + name);
}

for (const file of pages) {
  const source = read(file);
  for (const [, ref] of source.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)) {
    if (!ref.startsWith('http')) checkAsset(ref, file);
  }
  for (const [, data] of source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(data);
}
for (const dir of ['js/pages', 'js', 'now', 'history']) {
  for (const name of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const filename = path.join(dir, name);
    new Script(read(filename), { filename });
  }
}
const releases = [...read('index.html').matchAll(/data-releases='([^']+)'/g)]
  .flatMap(([, data]) => Object.keys(JSON.parse(data)).map(version => path.join('history', version + '.html')));
assert.deepEqual(releases.sort(), html('history').sort());
assert.ok(releases.length >= 20, 'Archive is missing releases');
for (const project of JSON.parse(read('projects/projects.json')).projects) {
  checkAsset(project.image, 'index.html');
  checkAsset(project.url, 'index.html');
}
assert(Array.isArray(JSON.parse(read('automatics/lectures.json')).lectures));
console.log('РџСЂРѕРІРµСЂРµРЅРѕ HTML-С„Р°Р№Р»РѕРІ:', pages.length, 'РёР· РЅРёС… Р°СЂС…РёРІРЅС‹С…:', releases.length);
