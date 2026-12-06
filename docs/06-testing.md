# T6. Testing, security and quality

Test levels:
- **AT** – automated checks, `npm test` (`tests/check.mjs`), run on every build.
- **MT** – manual/browser tests on the local server (`npm run serve`), Chrome 4 Dec 2026, executed by the AI agent through the in-app browser and recorded below.
- **DT** – deployed-site tests on the public HTTPS URL (after upload to InfinityFree).
- **UT** – user testing with another person.

## 1. Requirements traceability

| AC | Requirement(s) | Test(s) | Result |
|---|---|---|---|
| AC-01 | FR-01, US-01 | MT-01, AT-04, DT-01 | Pass (local and live) |
| AC-02 | FR-07, US-02 | AT-09, MT-03 | Pass |
| AC-03 | FR-08, US-02 | MT-04 | Pass |
| AC-04 | FR-02, US-03 | AT-04, MT-02 | Pass (major and high school filled 6 Dec 2026) |
| AC-05 | FR-03, US-03 | AT-04, MT-02 | Pass |
| AC-06 | FR-03, US-04 | AT-11, AT-10 | Pass |
| AC-07 | FR-09, US-05 | AT-12, MT-06 | Pass |
| AC-08 | FR-09, NFR-04, US-05 | AT-12, MT-07 | Pass (local; contact address `y_maralbekuly@kbtu.kz`, `action="mailto:…"` verified in browser) |
| AC-09 | FR-12, NFR-01, US-06 | MT-05, MT-08 | Pass |
| AC-10 | NFR-03, US-06 | AT-07, MT-09 | Pass |
| AC-11 | FR-11, US-07 | AT-14, MT-10, DT-05 | Pass (local and live) |
| AC-12 | FR-06, NFR-04, US-08 | AT-13 | Pass |
| — | FR-10 navigation | AT-08 | Pass |
| — | NFR-02 usability (≤ 2 clicks) | AT-08 (every page links to every page = 1 click) | Pass |
| — | NFR-05 security | AT-11, AT-15, AT-16, AT-17, MT-07, MT-11, DT-02 | Pass (local and live) |
| — | NFR-06 performance | AT-18 | Pass – 138 KB for all 20 pages + assets; no third-party requests |
| — | NFR-07 maintainability | AT-01, AT-02 | Pass |
| — | NFR-08 i18n/UTF-8 | AT-03, AT-05, DT-03 | Pass (local and live) |
| — | Release gate (no TODO) | AT-20 `--release` | Pass (run 4, 6 Dec 2026: 20/20 in release mode) |

## 2. Automated checks (AT) — `npm test`

| ID | Check | Result (run 3, after fixes) |
|---|---|---|
| AT-01 | kk/ru/en files have identical keys and list lengths | Pass |
| AT-02 | No empty / untranslated kk, ru values | Pass |
| AT-03 | Kazakh letters present in kk pages (UTF-8) | Pass |
| AT-04 | All 6 pages × 3 languages + root + 404 exist | Pass |
| AT-05 | `lang`, UTF-8, viewport, title, description | Pass |
| AT-06 | Unique titles per language | Pass |
| AT-07 | One h1, no skipped heading levels, skip link, main, alt, labels | Pass |
| AT-08 | Same navigation, current page marked | Pass |
| AT-09 | Switcher opens the same page in every language | Pass |
| AT-10 | Internal links and anchors resolve | Pass |
| AT-11 | `noopener noreferrer`, HTTPS-only external links | Pass |
| AT-12 | Form: required fields, localized messages, no server/GET action | Pass |
| AT-13 | Privacy statement + footer link | Pass |
| AT-14 | 404 page + `.htaccess` HTTPS & ErrorDocument | Pass |
| AT-15 | No student ID / phone / address patterns in pages | Pass |
| AT-16 | No secrets in repository | Pass |
| AT-17 | No `innerHTML`/`eval`/`document.write` in JS | Pass |
| AT-18 | Size budget and no third-party resources | Pass |
| AT-19 | Colour contrast: text ≥ 4.5:1, field borders ≥ 3:1 (light + dark) | **Failed in run 1** (gold 3.49:1) → fixed → Pass |
| AT-20 | TODO gate (`--release`) | Pass in release mode (run 4); only `site.baseUrl` waits for the hosting address and is not shown on pages |

Raw output of the runs is in `docs/test-runs/` (run 1 with the AT-19 failure; run 3 after the review fixes, 20/20; run 4 in release mode after the personal facts were filled in).

## 3. Manual / browser tests (MT) — executed 4 Dec 2026, local server, Chrome

| ID | Area | Steps | Expected | Actual | Result |
|---|---|---|---|---|---|
| MT-01 | Home first screen | Open `/` at 1280×800 | Name, intro, language switcher above the fold | As expected (`screenshots/desktop-en-home.png`) | Pass |
| MT-02 | Content pages | Open Education and Learning in kk/ru/en | Timeline and cards readable, TODO fields highlighted | As expected | Pass |
| MT-03 | Language switch keeps page | On `/ru/education.html` click ҚАЗ | `/kk/education.html` opens | `/kk/education.html` | Pass |
| MT-04 | Remembered language | Visit `/en/…`, then open `/` | Redirect to `/en/index.html` | `/en/index.html`, `localStorage.lang = "en"` | Pass |
| MT-05 | Mobile menu | 390×844, tap ☰, then Esc | Menu opens/closes, `aria-expanded` toggles | As expected (`screenshots/mobile-*.png`) | Pass |
| MT-06 | Form validation | Submit empty form (ru) | 3 Russian error messages, focus on first field, summary in status region | As expected | Pass |
| MT-07 | Form security | Name = `<img src=x onerror=alert(1)>`, valid e-mail/message | No HTML injected, no request to server, mailto prepared | 0 `<img>` injected, URL unchanged | Pass |
| MT-08 | Responsive layout | All 18 pages at 320, 390 and 768 px (iframe scan) | No horizontal scrolling | `scrollWidth ≤ viewport` on all 54 combinations | Pass |
| MT-09 | Keyboard | Load page, press Tab | "Skip to content" focused with visible outline | Focused, `outline: solid`, visible at top | Pass |
| MT-10 | Error handling | Open `/ru/does-not-exist.html` | HTTP 404 + trilingual page with 3 home links | As expected (`screenshots/mobile-404.png`) | Pass |
| MT-11 | Header at 1024 px | Open home at 1024×768 | Navigation and switcher on one row or collapsed menu | **Failed**: switcher wrapped under navigation → breakpoint raised to 1100 px → Pass | Pass after fix |
| MT-12 | Browser compatibility | Open in Chrome (desktop + mobile emulation) and Safari (macOS/iOS) | Same layout | Chrome: Pass. Safari on iPhone (live site, checked by the student on 6 Dec 2026): Pass. Safari on macOS: not tested | Pass |
| MT-14 | Review fixes in browser | kk contact page with a test address `contact@example.com`: submit empty form; inspect header Tab order and language link names | Kazakh errors, `action="mailto:…"`, Tab order brand → menu → nav → languages, links named "Қазақша/Русский/English" | As expected (test address removed again afterwards) | Pass |
| MT-13 | Dark mode / reduced motion | Toggle OS dark mode; enable "Reduce motion" | Readable colours; no animations | Dark mode screenshots pass; reduced motion via CSS media query (AT-19 contrast) | Pass |

## 4. Deployed-site tests (DT) — to run on the public URL after upload

| ID | Check | Result |
|---|---|---|
| DT-01 | `https://<subdomain>/` opens with a valid certificate and redirects to a language | **Pass** (6 Dec 2026): `https://yersaiyn01.gamer.free/` → `/ru/index.html` (browser language), no certificate warning |
| DT-02 | `http://<subdomain>/` redirects to HTTPS | **Pass**: `http://…/kk/education.html` → `https://…/kk/education.html` |
| DT-03 | Kazakh letters ә ғ қ ң ө ұ ү һ і display correctly on every kk page | **Pass**: 6/6 kk pages contain the letters, served as `text/html; charset=utf-8`; mobile screenshot |
| DT-04 | Every navigation path and asset loads (no 404 in DevTools → Network), in all 3 languages | **Pass**: 18/18 pages 200 with correct `lang`; CSS, JS, favicon 200; security headers (CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy) present; switcher on `/ru/learning.html` links to `../kk/learning.html` |
| DT-05 | `https://<subdomain>/xyz` shows the 404 page | **Pass**: `/en/nothing-here.html` → HTTP 404 with the trilingual page |
| DT-06 | Mobile layout on a real phone; contact form opens the mail app | Mobile emulation 375 px: **Pass** (`screenshots/live-mobile-kk-learning.png`). Real phone (iPhone, Safari, checked by the student): layout **Pass**. Opening the mail app from the form: not recorded |

## 5. User testing (UT) — optional, not required by the brief

Status: **not executed before submission** (planned as the next improvement, see `08-launch.md`). The protocol is kept so it can be run without changes.

Protocol (10 minutes, on the participant's own phone): ask them to (1) find which university and year the student is in, (2) switch to their preferred language on the Learning page, (3) open one project repository, (4) try to send a message with a wrong e-mail, then correct it. Observe silently; write down where they hesitate.

| Participant (first name or "Participant 1") | Device | Task results | Problems seen | Fix made |
|---|---|---|---|---|
| — | — | not executed | — | — |

## 6. Defects found and corrected

| ID | Found by | Defect | Fix | Commit |
|---|---|---|---|---|
| D-01 | AT-19 (automated) | Gold labels 3.49:1 contrast on light background | `--gold` darkened to `#8a5a12` | `be36828` |
| D-02 | MT-11 (browser) | Language switcher wrapped at 1024 px (longer Kazakh labels) | Menu collapses below 1100 px | `198eb13` |
| D-03 | Agentic review R-1 | Without a contact address the form posted data to `#` (the server); AT-12 allowed it | Form has no action and a disabled fieldset until an address is set; status message only when mail app really opens; AT-12 tightened | see `git log` |
| D-04 | Agentic review R-4 | Form field borders 1.26:1 — fields hard to see (WCAG 1.4.11) | `--field-border` ≥ 3:1 in both themes; AT-19 extended | see `git log` |
| D-05 | Agentic review R-7 | Local server crashed on a malformed URL (`/%E0%A4%A`) | Decode inside `try`, return 400; verified with curl: 400, then 200 for next request | see `git log` |
| D-06 | Screenshot tool | Headless Chrome cannot shrink its window to 390 px, so the first "mobile" screenshots were cropped wide renders | Mobile screenshots now rendered in a 390 px iframe | — |

## 7. Security and dependability review

| Topic | Status |
|---|---|
| HTTPS | `.htaccess` redirects HTTP→HTTPS (also behind proxies via `X-Forwarded-Proto`); InfinityFree free SSL certificate must be issued for the subdomain (DT-01/02). |
| Input validation | Contact form validated in the browser; the text never reaches the server and is never inserted as HTML (MT-07, AT-17). Content is escaped at build time (`esc()` in templates). |
| Secret handling | No secrets exist in the code; `.gitignore` excludes `.env` and FTP credential files; AT-16 scans the repository. FTP/hosting passwords are kept in a password manager, never in the repo or in `04_Demo.txt`. |
| Authentication | Not used (DD-04) — nothing private is published. |
| Headers | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `Content-Security-Policy` (scripts and styles only from own origin). |
| Graceful failure | Site works without JavaScript (menu visible, form falls back to `mailto:` action); 404 page; `localStorage` errors are caught. |
| Backup | Source in Git (GitHub remote), release tag `v1.0`, and a zip archive of the release in `submission/`. |
| Dependencies | None at runtime or build time → no supply-chain risk. |
