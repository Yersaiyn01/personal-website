# T3. Software design and UML

## 1. Sitemap

Source: `docs/diagrams/sitemap.mmd` (Mermaid).

```
/                 root: chooses the language (saved choice → browser language → English)
├── kk/  ru/  en/ the same six pages in each language
│   ├── index.html        Home
│   ├── education.html    Education (KBTU, major, year of study)
│   ├── learning.html     Learning portfolio (subjects + projects)
│   ├── activities.html   Interests, achievements, extracurricular
│   ├── plans.html        Future study and career plans
│   └── contact.html      Contact form, links, privacy statement
└── 404.html      trilingual error page
```

## 2. Wireframes

Low-fidelity wireframes: `docs/wireframes/desktop.svg` and `docs/wireframes/mobile.svg`.

- **Desktop (≥ 1100 px):** top bar with monogram + name, horizontal navigation, language switcher on the right; hero area with eyebrow, `h1`, lead and buttons; content as a 3-column card grid; footer with links.
- **Tablet and mobile (< 1100 px):** top bar with menu button (☰ / ✕, `aria-expanded`); the opened menu appears under the bar, followed by the language switcher, which is always visible (not hidden in the menu, so the visitor never has to look for it); cards in one column on phones; 44 px tap targets. The breakpoint was raised from 900 px to 1100 px after test MT-11 (longer Kazakh labels). Visual order equals DOM order so keyboard Tab order is logical (review finding R-5).

## 3. UML

| Diagram | Type | Source file |
|---|---|---|
| Language switching | Sequence diagram | `docs/diagrams/sequence-language-switch.mmd` |
| Build-time components | Class/component diagram | `docs/diagrams/components.mmd` |
| Sitemap | Flowchart | `docs/diagrams/sitemap.mmd` |

All sources are editable Mermaid text; they render on GitHub and at https://mermaid.live.

## 4. Architecture

**Static site generated at build time.**

```
content/{kk,ru,en}.json ──┐
src/templates.mjs ────────┼─► src/build.mjs ─► dist/ ─► (FTP / File Manager) ─► InfinityFree htdocs ─► HTTPS visitor
static/ (css, js, img, .htaccess) ┘                 ▲
                                    tests/check.mjs ┘ verifies dist/ and content/
```

- **Content** is separated from presentation: all words are in three JSON files with identical structure; templates contain no language-specific text.
- **Build** (`npm run build`, Node.js ≥ 18, no dependencies) produces 18 pages (6 pages × 3 languages) + root page + 404 page.
- **Runtime JavaScript** (`static/assets/js/main.js`, ~4 KB) is progressive enhancement only: menu toggle, remembering the language, form validation, reveal animation. Every page is readable and navigable with JavaScript disabled.
- **Styling:** one hand-written stylesheet with CSS custom properties, Grid/Flexbox, a dark-mode palette via `prefers-color-scheme`, and animations disabled under `prefers-reduced-motion`.

## 5. Page / component structure

Every page = `layout` (shared `baseHead()` + skip link + header + main + footer; the root and 404 pages reuse the same `baseHead()`) + page-specific sections built from small template functions: `hero`, `cardGrid`, `factList`, `timeline`, `contactForm`. All text passes through `escapeHtml()` so content cannot inject markup.

## 6. Navigation

- The same main navigation on every page, current page marked with `aria-current="page"`.
- Home page buttons lead to Learning portfolio and Contact (any section ≤ 2 clicks).
- Footer repeats the privacy link and the language links.

## 7. Language-switching mechanism

- Each language has its own folder and real URLs (`/kk/education.html`, `/ru/education.html`, …). The switcher on every page links to **the same page** in the other languages, so the visitor never loses their place.
- `<html lang="kk|ru|en">`, `<meta charset="utf-8">`, `<link rel="alternate" hreflang="…">` for all three versions, localized `<title>` and `<meta name="description">`.
- When the visitor clicks a language link, `main.js` stores the code in `localStorage` (`lang`). The root `/index.html` redirects to the stored language, otherwise to the first of `navigator.languages` that is kk/ru, otherwise English; without JavaScript the root page shows three large language links.

## 8. Storage approach

- No database and no server-side storage.
- Content lives in version-controlled JSON files.
- The browser keeps only one value, `localStorage["lang"]`; there are no cookies.
- The contact form builds a `mailto:` link in the browser; messages travel through the visitor's own mail program and are never stored by the site.

## 9. Design decisions and trade-offs

| ID | Decision | Alternatives considered | Why | Trade-off accepted |
|---|---|---|---|---|
| DD-01 | **Generate static pages per language at build time** (one JSON per language) | (a) one page that swaps text with JavaScript; (b) PHP includes on InfinityFree | Correct `lang` and metadata per URL, works without JavaScript, shareable language-specific links, no server code to secure, fast | A build step is needed after every content change (`npm run build`); 18 HTML files to upload instead of 6 |
| DD-02 | **mailto contact form instead of PHP mail or a third-party form service** | PHP `mail()`; Formspree-like services | InfinityFree free plan does not reliably send mail; third-party services add trackers and data processors; no data stored = smaller privacy risk | The visitor needs a configured mail program; message is not delivered automatically. The e-mail address is visible in the page source (mitigated by using a separate contact address) |
| DD-03 | **No CSS framework, system fonts** | Bootstrap / Tailwind (allowed by the brief) | Tiny pages (performance NFR-06), no licence tracking, full control of accessibility and Kazakh glyph rendering | More hand-written CSS to maintain |
| DD-04 | **No authentication** | Simple PHP login with sessions | Nothing private is published; a login would add attack surface and the brief gives no credit for cosmetic login | No restricted area for private photos (none are planned) |

## 10. Reuse and licences

| Reused component | Where | Licence |
|---|---|---|
| Node.js built-in modules (`fs`, `path`, `url`) | Build and test scripts | MIT (Node.js) – runtime only, not distributed |
| Mermaid syntax (diagrams are only text; rendered by GitHub/mermaid.live) | `docs/diagrams` | MIT (Mermaid), not bundled |
| Python `markdown` package (only to convert docs to the PDF report) | `tools/make_report.py` | BSD-3-Clause, not distributed |

Reuse inside the project: one `layout()` and one `cardGrid()` template serve all 18 pages; one validation function serves all three languages by reading messages from the content file. The project code is released under the MIT licence (`LICENSE`).
