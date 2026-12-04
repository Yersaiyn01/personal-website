// HTML templates. No language-specific text lives here: every word comes from content/*.json.

export const PAGE_FILES = {
  home: 'index.html',
  education: 'education.html',
  learning: 'learning.html',
  activities: 'activities.html',
  plans: 'plans.html',
  contact: 'contact.html',
};

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for HTML text and attribute contexts. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Escape text and highlight unfinished content so it is impossible to miss in a preview. */
export function txt(value) {
  const s = String(value ?? '');
  return s.startsWith('TODO') ? `<mark class="todo">${esc(s)}</mark>` : esc(s);
}

const isTodo = (s) => String(s ?? '').startsWith('TODO');

const ICONS = {
  external:
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  github:
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M9 19c-4 1.3-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.3 5.8 3.6 5.8 3.6a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mail:
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  arrow:
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function externalLink(url, label, ui, cls = '') {
  return `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}<span class="visually-hidden"> ${esc(ui.newTab)}</span>${ICONS.external}</a>`;
}

// ---------- layout ----------

function head(ctx, title, description) {
  const { lang, site, pageId, all, assets } = ctx;
  const file = PAGE_FILES[pageId];
  const base = isTodo(site.baseUrl) ? '' : site.baseUrl.replace(/\/$/, '');
  const alternates = site.languages
    .map((code) => `<link rel="alternate" hreflang="${code}" href="${esc(`${base || '..'}/${code}/${file}`)}">`)
    .join('\n    ');
  const canonical = base ? `\n    <link rel="canonical" href="${esc(`${base}/${lang}/${file}`)}">` : '';
  return `<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="color-scheme" content="light dark">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:locale" content="${esc(all[lang].meta.code)}">${canonical}
    ${alternates}
    <link rel="icon" href="${assets}img/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${assets}css/style.css">
    <script src="${assets}js/main.js" defer></script>
  </head>`;
}

function languageSwitcher(ctx) {
  const { lang, site, all, pageId } = ctx;
  const file = PAGE_FILES[pageId];
  const items = site.languages
    .map((code) => {
      const m = all[code].meta;
      const current = code === lang ? ' aria-current="true"' : '';
      return `<li><a href="../${code}/${file}" hreflang="${code}" lang="${code}" data-lang="${code}"${current}><abbr title="${esc(m.label)}">${esc(m.short)}</abbr></a></li>`;
    })
    .join('');
  return `<nav class="lang" aria-label="${esc(all[lang].ui.languages)}"><ul>${items}</ul></nav>`;
}

function header(ctx) {
  const { t, site, pageId } = ctx;
  const nav = Object.keys(PAGE_FILES)
    .map((id) => {
      const current = id === pageId ? ' aria-current="page"' : '';
      return `<li><a href="${PAGE_FILES[id]}"${current}>${esc(t.ui.nav[id])}</a></li>`;
    })
    .join('');
  return `<header class="site-header">
      <div class="bar wrap">
        <a class="brand" href="index.html"><span class="monogram" aria-hidden="true">${esc(site.initials)}</span><span class="brand-name">${esc(site.name)}</span></a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-open-label="${esc(t.ui.menuOpen)}" data-close-label="${esc(t.ui.menuClose)}">
          <span class="menu-icon" aria-hidden="true"></span><span class="visually-hidden">${esc(t.ui.menuOpen)}</span>
        </button>
        <nav id="site-nav" class="site-nav" aria-label="${esc(t.ui.mainNav)}"><ul>${nav}</ul></nav>
        ${languageSwitcher(ctx)}
      </div>
    </header>`;
}

function footer(ctx) {
  const { t, site } = ctx;
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
      <div class="wrap footer-grid">
        <p>© ${year} ${esc(site.name)}. ${esc(t.ui.footerNote)}</p>
        <ul class="footer-links">
          <li><a href="contact.html#privacy">${esc(t.ui.privacy)}</a></li>
          <li>${externalLink(site.github, 'GitHub', t.ui)}</li>
        </ul>
      </div>
    </footer>`;
}

export function layout(ctx, body) {
  const { lang, t, pageId } = ctx;
  const p = t.pages[pageId];
  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
  ${head(ctx, p.title, p.description)}
  <body data-lang="${esc(lang)}" data-page="${esc(pageId)}">
    <a class="skip-link" href="#main">${esc(t.ui.skip)}</a>
    ${header(ctx)}
    <main id="main" tabindex="-1">
${body}
    </main>
    ${footer(ctx)}
  </body>
</html>
`;
}

// ---------- building blocks ----------

function hero(p, extra = '') {
  return `      <section class="hero wrap">
        <p class="eyebrow">${txt(p.eyebrow)}</p>
        <h1>${txt(p.h1)}</h1>
        <p class="lead">${txt(p.lead)}</p>${extra}
      </section>`;
}

function cards(list, renderInner, headingId) {
  const items = list.map((item) => `<li class="card reveal">${renderInner(item)}</li>`).join('\n          ');
  return `<ul class="cards" aria-labelledby="${headingId}">
          ${items}
        </ul>`;
}

function section(id, title, inner) {
  return `      <section class="block wrap" aria-labelledby="${id}">
        <h2 id="${id}">${txt(title)}</h2>
        ${inner}
      </section>`;
}

function dl(items, cls = 'facts') {
  return `<dl class="${cls}">${items.map((i) => `<div><dt>${txt(i.label)}</dt><dd>${txt(i.value)}</dd></div>`).join('')}</dl>`;
}

function simpleCard(i) {
  return `<h3>${txt(i.title)}</h3><p>${txt(i.text)}</p>`;
}

function timeline(items) {
  return `<ol class="timeline">${items
    .map(
      (i) => `
          <li class="reveal"><p class="period">${txt(i.period)}</p><h2>${txt(i.title)}</h2>${
            i.items ? dl(i.items, 'facts compact') : `<p>${txt(i.text)}</p>`
          }</li>`,
    )
    .join('')}
        </ol>`;
}

// ---------- pages ----------

export const pages = {
  home(ctx) {
    const p = ctx.t.pages.home;
    const buttons = `
        <p class="actions"><a class="button primary" href="learning.html">${txt(p.ctaPrimary)}${ICONS.arrow}</a> <a class="button" href="contact.html">${txt(p.ctaSecondary)}</a></p>`;
    return [
      hero(p, buttons),
      section('facts-title', p.factsTitle, dl(p.facts)),
      section(
        'start-title',
        p.highlightsTitle,
        cards(
          p.highlights,
          (i) => `<h3><a class="stretched" href="${PAGE_FILES[i.page]}">${txt(i.title)}</a></h3><p>${txt(i.text)}</p>`,
          'start-title',
        ),
      ),
    ].join('\n');
  },

  education(ctx) {
    const p = ctx.t.pages.education;
    return [hero(p), `      <section class="block wrap">\n        ${timeline(p.timeline)}\n      </section>`].join('\n');
  },

  learning(ctx) {
    const { ui } = ctx.t;
    const p = ctx.t.pages.learning;
    const subject = (s) => `<h3>${txt(s.name)}</h3><p class="meta">${txt(s.term)}</p><p>${txt(s.text)}</p>`;
    const project = (pr) => {
      const link = pr.url ? `<p class="card-link">${externalLink(pr.url, esc(ui.repository), ui)}</p>` : '';
      return `<h3>${txt(pr.name)}</h3><p>${txt(pr.text)}</p>${dl(
        [
          { label: ui.technologies, value: pr.tech },
          { label: ui.role, value: pr.role },
        ],
        'facts compact',
      )}${link}`;
    };
    return [
      hero(p),
      section('subjects-title', p.subjectsTitle, cards(p.subjects, subject, 'subjects-title')),
      section('projects-title', p.projectsTitle, cards(p.projects, project, 'projects-title')),
    ].join('\n');
  },

  activities(ctx) {
    const p = ctx.t.pages.activities;
    return [
      hero(p),
      section('interests-title', p.interestsTitle, cards(p.interests, simpleCard, 'interests-title')),
      section('achievements-title', p.achievementsTitle, cards(p.achievements, simpleCard, 'achievements-title')),
      section('extra-title', p.extraTitle, cards(p.extra, simpleCard, 'extra-title')),
    ].join('\n');
  },

  plans(ctx) {
    const p = ctx.t.pages.plans;
    return [hero(p), `      <section class="block wrap">\n        ${timeline(p.items)}\n      </section>`].join('\n');
  },

  contact(ctx) {
    const { t, site } = ctx;
    const p = t.pages.contact;
    const f = p.form;
    const emailHref = isTodo(site.email) ? '#' : `mailto:${site.email}`;
    const links = `<ul class="contact-links">
          <li><a href="${esc(site.github)}" target="_blank" rel="noopener noreferrer">${ICONS.github}<span>${txt(p.githubLabel)}: github.com/${esc(site.github.split('/').pop())}</span><span class="visually-hidden"> ${esc(t.ui.newTab)}</span></a></li>
          <li><a href="${esc(emailHref)}">${ICONS.mail}<span>${txt(p.emailLabel)}: ${txt(site.email)}</span></a></li>
        </ul>`;
    const field = (id, type, label, extra = '') => `
          <div class="field">
            <label for="${id}">${txt(label)}</label>
            ${
              type === 'textarea'
                ? `<textarea id="${id}" name="${id}" rows="6" required minlength="10" maxlength="2000" aria-describedby="${id}-error"${extra}></textarea>`
                : `<input id="${id}" name="${id}" type="${type}" required maxlength="100" aria-describedby="${id}-error"${extra}>`
            }
            <p class="error" id="${id}-error" hidden></p>
          </div>`;
    const form = `<form class="contact-form" id="contact-form" action="${esc(emailHref)}" method="post" enctype="text/plain" novalidate
          data-to="${esc(isTodo(site.email) ? '' : site.email)}" data-subject="${esc(f.subject)}"
          data-msg-name="${esc(f.nameRequired)}" data-msg-email="${esc(f.emailInvalid)}" data-msg-message="${esc(f.messageShort)}"
          data-msg-summary="${esc(f.summaryError)}" data-msg-ready="${esc(f.ready)}">
          <p class="hint" id="form-hint">${txt(f.hint)}</p>
          ${field('name', 'text', f.name, ' autocomplete="name"')}
          ${field('email', 'email', f.email, ' autocomplete="email" inputmode="email"')}
          ${field('message', 'textarea', f.message)}
          <p class="form-status" role="status" aria-live="polite"></p>
          <button class="button primary" type="submit">${txt(f.submit)}</button>
        </form>`;
    const privacy = p.privacy.map((x) => `<p>${txt(x)}</p>`).join('\n        ');
    return [
      hero(p),
      `      <div class="wrap two-col">
        <section class="block" aria-labelledby="links-title"><h2 id="links-title">${txt(p.linksTitle)}</h2>
        ${links}
        </section>
        <section class="block" aria-labelledby="form-title"><h2 id="form-title">${txt(p.formTitle)}</h2>
        ${form}
        </section>
      </div>`,
      `      <section class="block wrap privacy" id="privacy" aria-labelledby="privacy-title">
        <h2 id="privacy-title">${txt(p.privacyTitle)}</h2>
        ${privacy}
      </section>`,
    ].join('\n');
  },
};

// ---------- special pages ----------

/** Root page: redirects to the saved/browser language in main.js; without JS it is a language chooser. */
export function rootPage(site, all) {
  const t = all[site.defaultLanguage];
  const choices = site.languages
    .map((code) => {
      const c = all[code];
      return `<li><a class="lang-choice" href="${code}/index.html" hreflang="${code}" lang="${code}" data-lang="${code}"><strong>${esc(c.meta.label)}</strong><span>${esc(c.ui.rootLead)}</span></a></li>`;
    })
    .join('\n        ');
  return `<!DOCTYPE html>
<html lang="${esc(site.defaultLanguage)}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(site.name)}</title>
    <meta name="description" content="${esc(t.pages.home.description)}">
    <meta name="color-scheme" content="light dark">
    ${site.languages.map((c) => `<link rel="alternate" hreflang="${c}" href="${c}/index.html">`).join('\n    ')}
    <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="assets/css/style.css">
    <script src="assets/js/main.js" defer></script>
  </head>
  <body data-root="true">
    <main id="main" class="wrap root">
      <span class="monogram big" aria-hidden="true">${esc(site.initials)}</span>
      <h1>${esc(site.name)}</h1>
      <p class="lead">${site.languages.map((c) => `<span lang="${c}">${esc(all[c].ui.rootTitle)}</span>`).join(' · ')}</p>
      <ul class="lang-choices">
        ${choices}
      </ul>
    </main>
  </body>
</html>
`;
}

/** 404 page: served for any missing URL, so it uses absolute paths. */
export function notFoundPage(site, all) {
  const blocks = site.languages
    .map((code) => {
      const n = all[code].notFound;
      return `<section lang="${code}" class="card"><h2>${esc(n.h1)}</h2><p>${esc(n.text)}</p><p><a class="button primary" href="/${code}/index.html" hreflang="${code}">${esc(n.home)}</a></p></section>`;
    })
    .join('\n      ');
  return `<!DOCTYPE html>
<html lang="${esc(site.defaultLanguage)}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 — ${site.languages.map((c) => esc(all[c].notFound.title)).join(' / ')}</title>
    <meta name="robots" content="noindex">
    <meta name="color-scheme" content="light dark">
    <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/assets/css/style.css">
  </head>
  <body>
    <main id="main" class="wrap root">
      <span class="monogram big" aria-hidden="true">404</span>
      <h1>${esc(all[site.defaultLanguage].notFound.h1)}</h1>
      <div class="cards three">
      ${blocks}
      </div>
    </main>
  </body>
</html>
`;
}
