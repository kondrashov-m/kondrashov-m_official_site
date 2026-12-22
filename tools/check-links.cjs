const fs = require('node:fs');
const path = require('node:path');
const {parse} = require('parse5');

const root = path.resolve(process.argv[2] || '.');
const origin = 'https://kondrashov-m.ru';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const list = dir => fs.readdirSync(path.join(root, dir)).map(name => dir ? dir + '/' + name : name);
const pages = ['', 'history', 'creatingMI', 'creatingSSH', 'docs', 'dist', 'src'].flatMap(list).filter(f => f.endsWith('.html'));
const refs = [], ids = new Map(), errors = new Set();

function walk(node, file) {
  const attrs = Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]));
  if (attrs.id) ids.get(file).add(attrs.id);
  for (const key of ['src', 'href', 'poster', 'action']) {
    // SVG use refers to symbols in the composed document, not navigation links.
    if (node.tagName === 'use' && attrs[key]?.startsWith('#')) continue;
    if (attrs[key] && attrs[key] !== '#') refs.push([file, attrs[key]]);
  }
  if (attrs.srcset && !attrs.srcset.includes('data:')) {
    for (const item of attrs.srcset.split(',')) refs.push([file, item.trim().split(/\s+/)[0]]);
  }
  if (node.content) walk(node.content, file);
  for (const child of node.childNodes || []) walk(child, file);
}

for (const file of pages) {
  ids.set(file, new Set());
  walk(parse(read(file)), file);
}
for (const file of ['', 'css', 'css/pages', 'now', 'history'].flatMap(list).filter(f => f.endsWith('.css'))) {
  for (const [, ref] of read(file).matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) {
    if (!ref.startsWith('#')) refs.push([file, ref]);
  }
}
for (const project of JSON.parse(read('projects/projects.json')).projects) {
  refs.push(['index.html', project.url], ['index.html', project.image]);
}
for (const [, ref] of read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)) refs.push(['sitemap.xml', ref]);

let checked = 0;
const dirs = new Map();
function exists(name) {
  let dir = root;
  for (const part of name.split('/')) {
    if (!dirs.has(dir)) dirs.set(dir, new Set(fs.readdirSync(dir)));
    if (!dirs.get(dir).has(part)) return false;
    dir = path.join(dir, part);
  }
  return fs.statSync(dir).isFile();
}
for (const [file, ref] of refs) {
  try {
    const url = new URL(ref, new URL(file, origin));
    if (url.origin !== origin) continue;
    if (/%(?:2f|5c)|\\/i.test(url.pathname)) throw new Error('invalid path');
    const target = decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)$/, '$1index.html');
    const id = decodeURIComponent(url.hash.slice(1));
    checked++;
    if (!exists(target) || (id && ids.has(target) && !ids.get(target).has(id))) {
      errors.add(file + ' в†’ ' + ref);
    }
  } catch {
    errors.add(file + ' в†’ РЅРµРІРµСЂРЅС‹Р№ РїСѓС‚СЊ');
  }
}
console.log('РџСЂРѕРІРµСЂРµРЅРѕ Р»РѕРєР°Р»СЊРЅС‹С… СЃСЃС‹Р»РѕРє:', checked);
if (errors.size) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
}
