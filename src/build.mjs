// Generates dist/ from content/*.json + src/templates.mjs + static/.
// Usage: node src/build.mjs            (no dependencies, Node.js >= 18)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_FILES, layout, pages, rootPage, notFoundPage } from './templates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

export function loadContent() {
  const read = (name) => JSON.parse(readFileSync(join(ROOT, 'content', name), 'utf8'));
  const site = read('site.json');
  const all = Object.fromEntries(site.languages.map((code) => [code, read(`${code}.json`)]));
  return { site, all };
}

function write(rel, html) {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html, 'utf8');
}

function sizeOf(dir) {
  return readdirSync(dir).reduce((sum, name) => {
    const p = join(dir, name);
    const s = statSync(p);
    return sum + (s.isDirectory() ? sizeOf(p) : s.size);
  }, 0);
}

export function build() {
  const { site, all } = loadContent();
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  let count = 0;
  for (const lang of site.languages) {
    for (const pageId of site.pages) {
      const ctx = { lang, t: all[lang], site, all, pageId, assets: '../assets/' };
      write(`${lang}/${PAGE_FILES[pageId]}`, layout(ctx, pages[pageId](ctx)));
      count++;
    }
  }
  write('index.html', rootPage(site, all));
  write('404.html', notFoundPage(site, all));
  cpSync(join(ROOT, 'static'), DIST, { recursive: true });

  const todos = [];
  const walk = (node, path) => {
    if (typeof node === 'string') {
      if (node.startsWith('TODO')) todos.push(path);
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, `${path}.${k}`);
    }
  };
  walk(site, 'site');
  for (const lang of site.languages) walk(all[lang], lang);

  console.log(`Built ${count} pages + index.html + 404.html into dist/ (${(sizeOf(DIST) / 1024).toFixed(1)} KB total)`);
  if (todos.length) {
    console.log(`\n⚠  ${todos.length} TODO fields still need real content (highlighted in yellow on the pages):`);
    for (const t of todos) console.log('   - ' + t);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build();
