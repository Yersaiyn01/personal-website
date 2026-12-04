// Automated checks for content and the built site. Run after the build: `npm test`.
// `--release` additionally fails when any TODO placeholder is left.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../src/build.mjs';
import { PAGE_FILES } from '../src/templates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const RELEASE = process.argv.includes('--release');

const results = [];
function test(id, name, fn) {
  const problems = [];
  try {
    fn((msg) => problems.push(msg));
  } catch (e) {
    problems.push('exception: ' + e.message);
  }
  results.push({ id, name, problems });
}

const walkFiles = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walkFiles(p) : [p];
  });

const { site, all } = loadContent();
const htmlFiles = walkFiles(DIST).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(htmlFiles.map((f) => [relative(DIST, f), readFileSync(f, 'utf8')]));
const langPages = Object.keys(html).filter((p) => /^(kk|ru|en)\//.test(p));

// ---------------------------------------------------------------- content

test('AT-01', 'Three language files have identical structure (keys and list lengths)', (fail) => {
  const shape = (node, path, out) => {
    if (Array.isArray(node)) {
      out.push(`${path}[${node.length}]`);
      node.forEach((v, i) => shape(v, `${path}.${i}`, out));
    } else if (node && typeof node === 'object') {
      for (const k of Object.keys(node).sort()) shape(node[k], `${path}.${k}`, out);
    } else out.push(path);
    return out;
  };
  const [first, ...rest] = site.languages;
  const base = new Set(shape(all[first], '', []));
  for (const lang of rest) {
    const other = new Set(shape(all[lang], '', []));
    for (const k of base) if (!other.has(k)) fail(`${lang} is missing ${k}`);
    for (const k of other) if (!base.has(k)) fail(`${lang} has extra ${k}`);
  }
});

test('AT-02', 'No empty strings and no untranslated copies of English text in kk/ru', (fail) => {
  const flat = (node, path, out = {}) => {
    if (typeof node === 'string') out[path] = node;
    else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) flat(v, `${path}.${k}`, out);
    return out;
  };
  const en = flat(all.en, '');
  // Values that are legitimately identical in every language.
  // Kept narrow on purpose (review finding R-3): only fields that are proper names or codes.
  const sameOk = /\.(url|tech|page|period)$|^\.meta|^\.pages\.home\.h1$|\.projects\.\d+\.name$/;
  for (const lang of ['kk', 'ru']) {
    const f = flat(all[lang], '');
    for (const [k, v] of Object.entries(f)) {
      if (v === '' && !k.endsWith('.url')) fail(`${lang}${k} is empty`);
      if (v.length > 12 && v === en[k] && !sameOk.test(k)) fail(`${lang}${k} is identical to English`);
    }
  }
});

test('AT-03', 'Kazakh pages contain Kazakh-specific letters (UTF-8 intact)', (fail) => {
  for (const p of langPages.filter((p) => p.startsWith('kk/'))) {
    if (!/[әғқңөұүһі]/i.test(html[p])) fail(`${p} has no Kazakh-specific letters`);
  }
});

// ---------------------------------------------------------------- page structure

test('AT-04', 'Every language has all six pages, plus root index.html and 404.html', (fail) => {
  for (const lang of site.languages)
    for (const file of Object.values(PAGE_FILES)) if (!html[`${lang}/${file}`]) fail(`missing ${lang}/${file}`);
  if (!html['index.html']) fail('missing index.html');
  if (!html['404.html']) fail('missing 404.html');
});

test('AT-05', 'Correct lang attribute, UTF-8, viewport, title and description on every page', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    const lang = p.split('/')[0];
    if (!h.startsWith('<!DOCTYPE html>')) fail(`${p}: no doctype`);
    if (site.languages.includes(lang) && !h.includes(`<html lang="${lang}">`)) fail(`${p}: wrong html lang`);
    if (!/<meta charset="utf-8">/i.test(h)) fail(`${p}: no utf-8 meta`);
    if (!h.includes('name="viewport"')) fail(`${p}: no viewport`);
    if (!/<title>[^<]{3,}<\/title>/.test(h)) fail(`${p}: empty title`);
    if (p !== '404.html' && !/<meta name="description" content="[^"]{20,}">/.test(h)) fail(`${p}: no description`);
  }
});

test('AT-06', 'Page titles are unique within each language', (fail) => {
  for (const lang of site.languages) {
    const seen = new Map();
    for (const p of langPages.filter((x) => x.startsWith(lang + '/'))) {
      const t = html[p].match(/<title>([^<]*)<\/title>/)[1];
      if (seen.has(t)) fail(`${p} and ${seen.get(t)} share title "${t}"`);
      seen.set(t, p);
    }
  }
});

test('AT-07', 'Accessibility basics: one h1, skip link, main landmark, alt text, labelled form fields', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    const h1 = (h.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) fail(`${p}: ${h1} h1 elements`);
    if (!/<main id="main"/.test(h)) fail(`${p}: no <main id="main">`);
    if (langPages.includes(p) && !h.includes('class="skip-link" href="#main"')) fail(`${p}: no skip link`);
    for (const img of h.match(/<img\b[^>]*>/g) || []) if (!/\balt="/.test(img)) fail(`${p}: img without alt`);
    for (const m of h.matchAll(/<(input|textarea)\b[^>]*\bid="([^"]+)"/g))
      if (!h.includes(`<label for="${m[2]}"`)) fail(`${p}: field #${m[2]} has no label`);
    // headings must not skip levels (h1 -> h3)
    const levels = [...h.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
    for (let i = 1; i < levels.length; i++)
      if (levels[i] > levels[i - 1] + 1) fail(`${p}: heading jumps from h${levels[i - 1]} to h${levels[i]}`);
  }
});

test('AT-08', 'Navigation: same six links on every page and the current page is marked', (fail) => {
  for (const p of langPages) {
    const nav = html[p].match(/<nav id="site-nav"[\s\S]*?<\/nav>/)?.[0] || '';
    for (const file of Object.values(PAGE_FILES)) if (!nav.includes(`href="${file}"`)) fail(`${p}: nav lacks ${file}`);
    const current = nav.match(/href="([^"]+)" aria-current="page"/g) || [];
    if (current.length !== 1 || !current[0].includes(`"${p.split('/')[1]}"`)) fail(`${p}: current page not marked`);
  }
});

test('AT-09', 'Language switcher on every page opens the SAME page in kk, ru and en', (fail) => {
  for (const p of langPages) {
    const [lang, file] = p.split('/');
    const sw = html[p].match(/<nav class="lang"[\s\S]*?<\/nav>/)?.[0] || '';
    for (const code of site.languages) {
      if (!sw.includes(`href="../${code}/${file}"`)) fail(`${p}: no switch to ${code}/${file}`);
    }
    if (!sw.includes(`href="../${lang}/${file}" hreflang="${lang}" lang="${lang}" data-lang="${lang}" aria-current="true"`))
      fail(`${p}: current language not marked`);
  }
});

test('AT-10', 'All internal links and #anchors resolve to existing files/ids', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    for (const m of h.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(https?:|mailto:)/.test(url) || url === '#') continue;
      const [path, hash] = url.split('#');
      const target = path ? (path.startsWith('/') ? join(DIST, path) : resolve(DIST, dirname(p), path)) : join(DIST, p);
      if (!existsSync(target)) {
        fail(`${p}: broken link ${url}`);
        continue;
      }
      if (hash && target.endsWith('.html')) {
        const th = readFileSync(target, 'utf8');
        if (!th.includes(`id="${hash}"`)) fail(`${p}: missing anchor #${hash} in ${path || p}`);
      }
    }
  }
});

test('AT-11', 'External links open safely (target=_blank has rel="noopener noreferrer") and use HTTPS', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    for (const a of h.match(/<a\b[^>]*>/g) || []) {
      const href = a.match(/href="([^"]+)"/)?.[1] || '';
      if (a.includes('target="_blank"') && !a.includes('rel="noopener noreferrer"')) fail(`${p}: unsafe ${a}`);
      if (a.includes('target="_blank"') && !href.startsWith('https://')) fail(`${p}: external link is not https: ${href}`);
      if (/^\s*(javascript|data|vbscript):/i.test(href)) fail(`${p}: dangerous URL scheme ${href}`);
      if (href.startsWith('http://')) fail(`${p}: non-HTTPS link ${href}`);
    }
  }
});

test('AT-12', 'Contact form: required fields, localized validation messages, no server action', (fail) => {
  for (const lang of site.languages) {
    const h = html[`${lang}/contact.html`];
    const f = all[lang].pages.contact.form;
    const form = h.match(/<form[\s\S]*?<\/form>/)?.[0] || '';
    if (!form) return fail(`${lang}: no form`);
    // Either a mailto: action, or no action at all with the fields disabled (contact address not configured yet). R-1.
    const action = form.match(/\baction="([^"]*)"/)?.[1];
    if (action !== undefined && !action.startsWith('mailto:')) fail(`${lang}: form action "${action}" would send data to the server`);
    if (action === undefined && !/<fieldset disabled>/.test(form)) fail(`${lang}: form without mailto action is not disabled`);
    if (/\bnovalidate\b/.test(form)) fail(`${lang}: novalidate in markup disables validation without JS`);
    if (/method="get"/i.test(form)) fail(`${lang}: GET would leak data into URLs`);
    for (const key of ['nameRequired', 'emailInvalid', 'messageShort']) {
      const esc = f[key].replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      if (!form.includes(esc)) fail(`${lang}: message ${key} not in form`);
    }
    if ((form.match(/\brequired\b/g) || []).length < 3) fail(`${lang}: fields not required`);
    if (!form.includes('role="status"')) fail(`${lang}: no live status region`);
  }
});

test('AT-13', 'Privacy statement present on every contact page and linked from every footer', (fail) => {
  for (const p of langPages) {
    if (!html[p].includes('href="contact.html#privacy"')) fail(`${p}: footer lacks privacy link`);
  }
  for (const lang of site.languages) if (!html[`${lang}/contact.html`].includes('id="privacy"')) fail(`${lang}: no privacy section`);
});

test('AT-14', '404 page links to the home page in all three languages', (fail) => {
  const h = html['404.html'];
  for (const code of site.languages) if (!h.includes(`href="/${code}/index.html"`)) fail(`404 lacks /${code}/`);
  const ht = readFileSync(join(DIST, '.htaccess'), 'utf8');
  if (!ht.includes('ErrorDocument 404 /404.html')) fail('.htaccess does not register 404.html');
  if (!/RewriteRule \^ https:\/\//.test(ht)) fail('.htaccess does not force HTTPS');
});

// ---------------------------------------------------------------- privacy, security, quality

test('AT-15', 'No private identifiers in the built site (student ID, phone, personal addresses)', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    if (/\b\d{2}[A-Z]\d{6}\b/.test(h)) fail(`${p}: looks like a student ID`);
    if (/\+?7[\s(-]*7\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}/.test(h)) fail(`${p}: looks like a KZ phone number`);
    if (/(?:\b|_)(?:address|адрес|мекенжай)\s*:\s*\S+\s+(?:street|көшесі|улица)/i.test(h)) fail(`${p}: looks like a home address`);
  }
});

test('AT-16', 'No secrets committed (keys, passwords, private keys, FTP credentials)', (fail) => {
  const files = walkFiles(ROOT).filter((f) => !/\/(\.git|dist|node_modules|submission)\//.test(f) && !f.endsWith('check.mjs') && !/\.(svg|pdf|png)$/.test(f));
  const pattern = /(BEGIN (RSA|OPENSSH|EC) PRIVATE KEY|api[_-]?key\s*[:=]\s*['"][^'"]{8,}|password\s*[:=]\s*['"][^'"]+|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|ftp:\/\/[^\s]+:[^\s]+@)/i;
  for (const f of files) if (pattern.test(readFileSync(f, 'utf8'))) fail(`possible secret in ${relative(ROOT, f)}`);
});

test('AT-17', 'JavaScript never writes HTML from input (no innerHTML/eval/document.write)', (fail) => {
  const js = readFileSync(join(ROOT, 'static/assets/js/main.js'), 'utf8');
  for (const bad of ['innerHTML', 'outerHTML', 'eval(', 'document.write', 'new Function']) if (js.includes(bad)) fail(`main.js uses ${bad}`);
});

test('AT-18', 'Performance budget: every HTML page ≤ 100 KB, CSS+JS ≤ 40 KB, no third-party requests', (fail) => {
  for (const [p, h] of Object.entries(html)) {
    if (Buffer.byteLength(h) > 100 * 1024) fail(`${p} is larger than 100 KB`);
    for (const m of h.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="(https?:[^"]+)"/g))
      if (!m[0].includes('rel="alternate"') && !m[0].includes('rel="canonical"')) fail(`${p}: third-party resource ${m[1]}`);
  }
  const assets = ['assets/css/style.css', 'assets/js/main.js'].reduce((s, f) => s + statSync(join(DIST, f)).size, 0);
  if (assets > 40 * 1024) fail(`CSS+JS = ${assets} bytes`);
});

test('AT-19', 'Colour contrast: text ≥ 4.5:1, field borders ≥ 3:1 (light and dark theme)', (fail) => {
  const css = readFileSync(join(ROOT, 'static/assets/css/style.css'), 'utf8');
  const blocks = [css.match(/:root \{([\s\S]*?)\}/)[1], css.match(/prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\}/)[1]];
  const lum = (hex) => {
    const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  ['light', 'dark'].forEach((theme, i) => {
    const v = Object.fromEntries([...blocks[i].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
    const pairs = [['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['accent', 'bg'], ['accent', 'surface'], ['accent-ink', 'accent'], ['gold', 'bg'], ['gold', 'surface']];
    for (const [fg, bg] of pairs) {
      const r = ratio(v[fg], v[bg]);
      if (r < 4.5) fail(`${theme}: --${fg} on --${bg} = ${r.toFixed(2)}:1`);
    }
    // Non-text contrast (WCAG 1.4.11): form field borders ≥ 3:1 against both backgrounds (R-4).
    for (const bg of ['bg', 'surface']) {
      const r = ratio(v['field-border'], v[bg]);
      if (r < 3) fail(`${theme}: --field-border on --${bg} = ${r.toFixed(2)}:1 (needs 3:1)`);
    }
  });
});

test('AT-20', RELEASE ? 'Release gate: no TODO placeholders left' : 'TODO placeholders (warning only; use --release to enforce)', (fail) => {
  const count = Object.values(html).reduce((n, h) => n + (h.match(/TODO/g) || []).length, 0);
  if (count && RELEASE) fail(`${count} TODO markers in built pages – replace them in content/*.json`);
  else if (count) console.log(`   note: ${count} TODO markers in built pages`);
});

// ---------------------------------------------------------------- report

let failed = 0;
for (const r of results) {
  const ok = r.problems.length === 0;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}`);
  for (const p of r.problems.slice(0, 15)) console.log(`        - ${p}`);
  if (r.problems.length > 15) console.log(`        … and ${r.problems.length - 15} more`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed${RELEASE ? ' (release mode)' : ''}.`);
process.exit(failed ? 1 : 0);
