# 03_AI_Evidence — TSIS #01 — Yersaiyn Maralbekuly

**Vibe-coding platform:** Claude Code (Claude desktop app, "Code" tab) · **Model:** Claude Opus 5.5 · **Date:** 4 December 2026
No paid subscription was bought.

This file records meaningful AI exchanges with exact prompts and complete responses, plus my evaluation of each.
Exchanges E-1, E-2 and E-5 are prompt → response pairs between people and models. E-3, E-4 and E-6 are steps the coding agent took on its own inside exchange E-2. For those, the "prompt" is the command or instruction the agent ran, and the "response" is the tool's complete output.

---

## E-1 · Planning

**Prompt (student, with the attached file `Lesson #14 - Software Engineering - TSIS #01.pdf`):**

```
ты сделай для меня
```

**Response (Claude Code, complete):**

> Я прочитал задание. Это личный сайт на трёх языках (казахский, русский, английский), который нужно выложить на InfinityFree. Кроме сайта нужны четыре файла: **01_Report.pdf**, ссылка на репозиторий, **03_AI_Evidence.pdf** и **04_Demo.txt**. Срок сдачи — **6 декабря, 23:59**.
>
> Большую часть я сделаю сам:
> - код сайта с переключением языков и адаптивной вёрсткой;
> - README.md и AGENTS.md;
> - требования FR/NFR, user stories с критериями Given/When/Then и бэклог;
> - sitemap, wireframes и UML-диаграммы в Mermaid;
> - таблицу трассируемости и 12+ тестов;
> - AI-review с принятыми, исправленными и отклонёнными замечаниями;
> - черновики всех четырёх файлов для сдачи.
>
> **Без ваших данных не начну.** Задание требует правдивой информации, а выдуманные факты прямо запрещены. Напишите в свободной форме, можно на русском:
>
> 1. **Имя**, как его показать на сайте (можно только имя или имя и фамилию).
> 2. **КБТУ**: специальность (major), факультет, курс, год поступления.
> 3. **Школа**, которую вы окончили: название, город, год.
> 4. **Пройденные предметы**: 5–8 штук, по одной строке о том, что вы делали на каждом.
> 5. **Интересы и хобби**.
> 6. **Достижения**: олимпиады, сертификаты, хакатоны и т.д.
> 7. **Внеучебная активность**: клубы, волонтёрство, спорт.
> 8. **Проекты**. У вас на компьютере есть `online-shop-test`, `practice13-smart-campus` и `ml-fastapi-docker`. Их можно показать? Если они есть на GitHub, дайте ссылки.
> 9. **Планы** на учёбу и карьеру.
> 10. **Контакты** для сайта, например GitHub, LinkedIn или почта. Телефон и адрес по правилам задания публиковать нельзя.
> 11. **Свой GitHub-аккаунт**, если хотите, чтобы репозиторий был там.
>
> Эти шаги **вы должны сделать сами**, я их выполнить не могу:
> - создать аккаунт и поддомен на InfinityFree. Пароли вводите только вы, загрузку файлов потом могу подробно расписать;
> - провести тест сайта с другим человеком, этого требует задание;
> - отправить письмо с работой на почту из задания.
>
> На защите нужно будет объяснить код и архитектуру. Поэтому после сборки я коротко пройдусь с вами по основным решениям.

**Evaluation:** Useful. The assistant read all 55 pages correctly: deliverables, deadline and the ban on invented facts. It separated what it can do from what only I can do (hosting account, user test, e-mail submission). My prompt was too vague. A better first prompt would have included my facts and constraints.

---

## E-2 · Planning → implementation

**Prompt (student):**

```
просто сделай
```

**Response (Claude Code), summarised from the session transcript.** The response was a long autonomous run of tool calls. Its visible messages were:

> "Собираю проект. Нашёл ваши публичные репозитории (MLP6, MLP7, practice13-smart-campus) и проекты на Desktop, использую их для раздела портфолио. Сейчас пишу требования и дизайн."
>
> "Автотесты нашли реальный дефект: золотой цвет на светлом фоне имеет контраст 3.5:1, а нужно не меньше 4.5:1. Исправляю."
>
> "Root redirected to Russian based on the browser language (FR-08 works)." … "Found a layout defect: at 1024 px the language switcher wraps under the navigation. I'll raise the collapse breakpoint, since the Kazakh labels are longer."
>
> "Запускаю независимого агента-ревьюера. В задании это требуется отдельно (T7: «Ask an agent to review the code»)."

Actions, in order:
1. Read the coursework folders and public GitHub repositories to get *verifiable* content: subjects, projects, technologies.
2. Wrote `docs/01-requirements.md`: 12 FR, 8 NFR, 8 user stories, 12 acceptance criteria, backlog, iterations. Then `02-content-privacy.md` and `03-design.md` with Mermaid UML and SVG wireframes. Committed as `b239a75`.
3. Generated the first version: content JSON ×3, templates, build script, CSS, JS, `.htaccess`. Committed as `25f0180`. Facts that could not be verified were written as `TODO:`.
4. Wrote 20 automated checks and ran them (E-3). Browser-tested (E-4). Ran an independent review (E-5). Applied the fixes (E-6).

**Evaluation:** The agent did not invent achievements, hobbies or my school. It marked them `TODO` and built a release gate that blocks deployment until I fill them in. Two of its own drafts contained unverified or biased text, which it removed before the first commit:
- "Language of instruction: English" for KBTU (unverified);
- Russian masculine verb forms guessed from my name (biased).

I must still provide the TODO facts and proofread the Kazakh text.

---

## E-3 · Testing

**Prompt (agent → tool):** `npm test`

**Response (complete output, run 1):**

```
> yersaiyn-personal-website@1.0.0 test
> node src/build.mjs && node tests/check.mjs

Built 18 pages + index.html + 404.html into dist/ (138.3 KB total)

⚠  59 TODO fields still need real content (highlighted in yellow on the pages):
   note: 60 TODO markers in built pages
PASS  AT-01  Three language files have identical structure (keys and list lengths)
PASS  AT-02  No empty strings and no untranslated copies of English text in kk/ru
PASS  AT-03  Kazakh pages contain Kazakh-specific letters (UTF-8 intact)
PASS  AT-04  Every language has all six pages, plus root index.html and 404.html
PASS  AT-05  Correct lang attribute, UTF-8, viewport, title and description on every page
PASS  AT-06  Page titles are unique within each language
PASS  AT-07  Accessibility basics: one h1, skip link, main landmark, alt text, labelled form fields
PASS  AT-08  Navigation: same six links on every page and the current page is marked
PASS  AT-09  Language switcher on every page opens the SAME page in kk, ru and en
PASS  AT-10  All internal links and #anchors resolve to existing files/ids
PASS  AT-11  External links open safely (target=_blank has rel="noopener noreferrer") and use HTTPS
PASS  AT-12  Contact form: required fields, localized validation messages, no server action
PASS  AT-13  Privacy statement present on every contact page and linked from every footer
PASS  AT-14  404 page links to the home page in all three languages
PASS  AT-15  No private identifiers in the built site (student ID, phone, personal addresses)
PASS  AT-16  No secrets committed (keys, passwords, private keys, FTP credentials)
PASS  AT-17  JavaScript never writes HTML from input (no innerHTML/eval/document.write)
PASS  AT-18  Performance budget: every HTML page ≤ 100 KB, CSS+JS ≤ 40 KB, no third-party requests
FAIL  AT-19  Colour contrast of main text/background pairs ≥ 4.5:1 (light and dark theme)
        - light: --gold on --bg = 3.49:1
        - light: --gold on --surface = 3.64:1
PASS  AT-20  TODO placeholders (warning only; use --release to enforce)

19/20 checks passed.
```

**Evaluation:** A real WCAG failure that I would not have noticed by eye. The fix (`--gold: #8a5a12`) was verified by the next run, 20/20 (commit `be36828`).

---

## E-4 · Debugging

**Prompt (agent → in-app browser, JavaScript inspection at the default pane width):**

```js
({w: innerWidth, toggle: getComputedStyle(document.querySelector('.menu-toggle')).display,
  nav: getComputedStyle(document.querySelector('.site-nav')).display,
  js: document.documentElement.className, lang: localStorage.getItem('lang')})
```

**Response (complete):**

```json
{ "js": "js", "lang": "ru", "nav": "block", "toggle": "none", "w": 1024 }
```

**Diagnosis and fix.** At 1024 px the desktop layout was active, but the screenshot showed the language switcher wrapped onto a second row. Brand, six navigation links (the Kazakh labels are the longest) and the switcher do not fit in about 980 px. The fix raised the collapse breakpoint from 899 px to 1099 px (commit `198eb13`). The follow-up scan of 54 combinations (18 pages × 320/390/768 px) returned `{}`, meaning no horizontal overflow anywhere.

**Evaluation:** The agent found the cause by measuring, not guessing. A second debugging finding was that headless Chrome cannot render a real 390 px window. The first "mobile" screenshots were therefore misleading, and they are now rendered in a 390 px iframe.

---

## E-5 · Review (independent agent)

**Prompt (exact, also in `prompts/04-agentic-review-prompt.md`):**

```
You are reviewing a small static personal website repository located at:
<project folder>/personal-website

Context (read these first):
- AGENTS.md — scope, repository map, conventions, privacy rules
- docs/01-requirements.md — functional requirements FR-01..FR-12, non-functional NFR-01..NFR-08, acceptance criteria AC-01..AC-12
- docs/03-design.md — architecture and design decisions DD-01..DD-04
Code to review: src/templates.mjs, src/build.mjs, static/assets/js/main.js, static/assets/css/style.css, static/.htaccess, tests/check.mjs, tests/serve.mjs, content/*.json.
You may run `npm test` and `npm run build` (Node.js, no dependencies). Do NOT modify any files.

Review the code against four areas:
1. Requirements — does the code actually satisfy each FR/NFR/AC? Name any that are unmet or only partly met.
2. Security — XSS/escaping, link safety, .htaccess (HTTPS redirect, headers, CSP), the local server (path traversal), data leaking through the contact form, secrets.
3. Accessibility — semantics, keyboard use, ARIA usage, focus, the mobile menu, form errors, reduced motion.
4. Maintainability — structure, duplication, test quality (could a check pass while the real requirement fails?).

Rules: only report findings you have verified by reading the code or running something. For each finding give:
ID (R-1, R-2, …), area, severity (high/medium/low), file:line, what is wrong, a concrete failure scenario, and a suggested fix.
Order by severity. Report at most 12 findings. Then list up to 3 things that are done well. Be concise.
```

**Response (review agent, complete):**

> **Code review: personal-website**
>
> I ran `npm test` (20/20 pass, 60 TODO markers reported as a warning) and `npm run build`. I also started `tests/serve.mjs` and probed it with curl. No files were changed.
>
> **Findings (most severe first)**
>
> **R-1 · Requirements/Security · medium**
> - **Where:** `src/templates.mjs:244,259`; `static/assets/js/main.js:123-130`; `tests/check.mjs:184`.
> - **Problem:** While `site.email` is TODO, the form is built as `action="#" method="post" enctype="text/plain"`.
>   - Without JS, submitting POSTs the name, e-mail and message to `/xx/contact.html` on the hosting server. That breaks AC-08 ("no data is sent to the website server").
>   - With JS and an empty `data-to`, the status still says "Your mail app should open now" and nothing happens.
>   - AT-12 explicitly whitelists `action="#"`, so the test passes while AC-08 fails.
> - **Fix:** Render no form, or a disabled form with no action, until the e-mail is set. Only show `msgReady` when `to` is set. Make AT-12 require `action="mailto:` and reject `#`.
>
> **R-2 · Requirements · medium**
> - **Where:** `content/*.json`, `content/site.json`.
> - **Problem:** FR-02/AC-04 (major and high school), FR-04, FR-05, the contact e-mail (FR-06) and `baseUrl` are all still TODO. The build lists 60 TODO markers, and `npm run test:release` fails AT-20.
> - **Failure:** A teacher who opens Education, Activities or Plans sees highlighted placeholders, not the required facts.
> - **Fix:** The student fills in confirmed facts. Deploy only after `test:release` passes.
>
> **R-3 · Maintainability/tests · medium**
> - **Where:** `tests/check.mjs:64`.
> - **Problem:** AT-02 exempts every key ending in `.name` or `.h1`. I checked the regex: it matches `.pages.contact.form.name` (the "Your name" label), every `.pages.*.h1`, and `.pages.learning.subjects.N.name`.
> - **Failure:** An English h1 like "Get in touch" or an untranslated form label left in kk.json still passes. This defeats the "never leave English text in kk/ru" rule and risk R-02.
> - **Fix:** Narrow the exemption to explicit paths (for example `^\.pages\.home\.h1$` and `\.projects\.\d+\.name$`).
>
> **R-4 · Accessibility · medium**
> - **Where:** `static/assets/css/style.css:224-226` (`--line` borders); `tests/check.mjs:254`.
> - **Problem:** Form field borders are too faint to see the fields.
>   - Light theme: `--line` #e3e0d8 on `--bg` #fbfaf7 is 1.26:1, and on `--surface` it is 1.32:1.
>   - Dark theme: 1.44:1.
>   - The input background (`--bg`) against the form (`--surface`) is 1.04:1.
>   - WCAG 1.4.11 needs 3:1 for component boundaries, and AT-19 never checks `--line`.
> - **Failure:** Low-vision users cannot see where the name, e-mail and message fields are.
> - **Fix:** Add a darker `--field-border` (≥3:1 against both backgrounds) and add that pair to AT-19.
>
> **R-5 · Accessibility · low**
> - **Where:** `src/templates.mjs:95-96`; `style.css:142-144`.
> - **Problem:** Below 1100 px, CSS `order` shows the language switcher above the nav, but in the DOM the nav comes first.
> - **Failure:** With the menu open, Tab jumps from the toggle down to the nav links, then back up to the language links (WCAG 2.4.3 / 1.3.2).
> - **Fix:** Put the language switcher before the nav in the DOM, or drop `order`.
>
> **R-6 · Requirements/Accessibility · low**
> - **Where:** `src/templates.mjs:259` (`novalidate`).
> - **Problem:** `novalidate` turns off native validation even when JS is missing. The `required` and `minlength` attributes then do nothing.
> - **Failure:** With JS disabled or blocked, an empty form opens the mail app with no error, so AC-07 fails without JS (AGENTS.md says pages must work without JS).
> - **Fix:** Leave `novalidate` out of the markup and have `main.js` set `form.noValidate = true`.
>
> **R-7 · Security · low**
> - **Where:** `tests/serve.mjs:13`.
> - **Problem:** `decodeURIComponent` runs outside the `try`.
> - **Failure:** I verified that `GET /%E0%A4%A` throws `URIError: URI malformed` and the server process exits. Path traversal is safe: `/..%2f..%2fpackage.json` and `%2e%2e` both return 404.
> - **Fix:** Move the decode inside the `try` and return 400. Also use `startsWith(DIST + sep)`.
>
> **R-8 · Security · low**
> - **Where:** `static/.htaccess:19-25`.
> - **Problem:** There is a redirect to HTTPS but no `Strict-Transport-Security` header.
> - **Failure:** A visitor's first plain-HTTP request can still be intercepted or downgraded (NFR-05 "HTTPS enforced").
> - **Fix:** Add `Header always set Strict-Transport-Security "max-age=31536000"` once HTTPS is confirmed on the subdomain.
>
> **R-9 · Security/tests · low**
> - **Where:** `src/templates.mjs:38-39,246`; `tests/check.mjs:173`.
> - **Problem:** External URLs are escaped but their scheme is never checked, and AT-11 only rejects `http://`.
> - **Failure:** A `javascript:` or `data:` URL pasted into `projects[].url` would be rendered and pass the tests. CSP limits the damage only where mod_headers is active.
> - **Fix:** In `externalLink`, throw at build time unless the URL starts with `https://`, and make AT-11 require `https:` for every `target="_blank"` link.
>
> **R-10 · Accessibility · low**
> - **Where:** `src/templates.mjs:75`.
> - **Problem:** Each language link's accessible name is only the abbreviation ("ҚАЗ", "РУС", "ENG"). The `abbr title` is not part of the accessible name.
> - **Failure:** Screen readers spell out or misread the abbreviation instead of announcing "Қазақша".
> - **Fix:** Add `aria-label="${m.label}"` to the link, or a visually-hidden full label.
>
> **R-11 · Maintainability/tests · low**
> - **Where:** `tests/check.mjs` (whole file).
> - **Problem:** Every check is a regex over static HTML. Nothing runs `main.js`, so these behaviours are untested:
>   - root redirect and remembered language (AC-03)
>   - menu open/close and Escape (AC-09)
>   - localized inline errors (AC-07)
>   - mailto hand-off (AC-08)
> - **Failure:** `main.js` could throw on the first line (for example if `label` is null) and all 20 checks would still pass.
> - **Fix:** Add a small Node test that loads `main.js` against a stubbed DOM, or document a manual test script with these AC IDs.
>
> **R-12 · Maintainability · low**
> - **Where:** `docs/03-design.md` §2 and §4; `src/templates.mjs:300-356`.
> - **Problem:** The docs no longer match the code.
>   - The docs say the mobile layout is below 900 px; the CSS breakpoint is 1099 px.
>   - The docs say the script is `static/js/main.js`; it is actually `static/assets/js/main.js`.
>   - `rootPage` and `notFoundPage` repeat the `<head>` markup instead of reusing `head()`.
>   - The contact GitHub link repeats the `externalLink` markup.
> - **Failure:** A fix to the head (for example adding a meta tag) goes into one place and is missed in the others.
> - **Fix:** Update the docs and factor out a shared `baseHead()`.
>
> **Done well**
> 1. **Escaping:** All content goes through `esc()`/`txt()`, including data attributes, and `main.js` uses only `textContent`. I found no XSS path.
> 2. **Language switching:** Pages are generated per language, and the switcher links to the same page in each language (AC-02, checked by AT-09). Root falls back to plain language links without JS.
> 3. **Progressive enhancement:** The mobile menu collapses only when the `.js` class is present, `aria-expanded` and the label are kept in sync, and Escape returns focus to the toggle. `prefers-reduced-motion` is handled in both CSS and JS, and the TODO release gate stops unconfirmed facts from being deployed.

**Evaluation:** This was the most valuable exchange. Its findings went beyond my own tests:
- R-1: the form could leak data when no contact address is configured, and my test allowed it.
- R-3: a weak regex in my translation test. The tightened version immediately caught a real untranslated course name.

I reproduced each important finding, for example R-7 with curl and R-9 by putting a `javascript:` URL into the content. My decisions were: 9 accepted, 1 corrected (R-11), 1 rejected (R-8). The reasons are in `docs/07-ai-workflow.md` §4.

---

## E-6 · Refactoring

**Prompt (agent's own instruction after E-5):** apply the accepted findings R-1, R-3, R-4, R-5, R-6, R-7, R-9, R-10, R-12:
- extract a shared `baseHead()` used by normal, root and 404 pages;
- reuse `externalLink()` for the GitHub contact link;
- make the tests stricter rather than weaker.

**Response, verification output (complete):**

```
$ curl  http://localhost:8091/%E0%A4%A                → malformed:400
$ curl  http://localhost:8091/en/index.html           → after:200
$ curl --path-as-is http://localhost:8091/..%2f..%2fpackage.json → traversal:404
$ (project URL temporarily set to javascript:alert(1)) node src/build.mjs
Error: External link must use https:// — got "javascript:alert(1)"
$ npm test
...
PASS  AT-19  Colour contrast: text ≥ 4.5:1, field borders ≥ 3:1 (light and dark theme)
PASS  AT-20  TODO placeholders (warning only; use --release to enforce)
20/20 checks passed.
```

The in-app browser check on the Kazakh contact page, with a temporary test address `contact@example.com` that was removed afterwards, returned:

```json
{ "disabled": false, "noValidateProp": true,
  "errors": ["Атыңызды енгізіңіз.", "Дұрыс e-mail енгізіңіз, мысалы name@example.com.", "Кемінде 10 таңба жазыңыз."],
  "status": "Белгіленген өрістерді түзетіңіз.",
  "headerOrder": ["YMYersaiyn Mar","Мәзірді ашу","Басты бет","Білім","Оқу","Белсенділік","Жоспарлар","Байланыс","ҚАЗ","РУС","ENG"] }
```

**Evaluation:** The refactoring removed duplicated `<head>` markup in three places. All tests and browser checks still pass, and the tighter tests now protect against the problems the reviewer found. Commit `2317f75`.

---

## E-7 · Content (personal facts)

**Date:** 6 Dec 2026 · **Tool:** Claude Code (desktop app) · **Model:** Claude Opus 5.5

**Context:** the agent had sent a fill-in template. The student filled it in.

**Exact prompt (student):**

```text
Специальность (точно как в КБТУ): Information System
Курс: 3
Школа (название, город, годы): 
Хобби (1–2): играть футбол
Достижения (олимпиады, сертификаты, конкурсы — или «нет»):нет
Внеучебная активность (клубы, волонтёрство — или «нет»):нет
Планы (учёба после бакалавриата, профессия):
Почта для связи на сайте (отдельная, не личная): y_maralbekuly@kbtu.kz
Адрес на InfinityFree (если уже создали): нет
Создать публичный репозиторий на GitHub Yersaiyn01? (да/нет)да
```

**Complete response (agent actions and final message):**

```text
Edited content/{kk,ru,en}.json and content/site.json:
- Major: "Information Systems" / "Информационные системы (Information Systems)" / "Ақпараттық жүйелер (Information Systems)"
- High-school entry removed (no data given); Education description and lead rewritten.
- Interests: Football; Machine learning (based on the public MLP6 repository).
- Achievements ("нет" olympiads) -> two real project milestones: German Credit ML System (2026),
  three-language personal website (2026).
- Extracurricular ("нет" clubs) -> "Open code on GitHub" (public repositories exist).
- Plans (empty) -> drafted from confirmed facts: finish 3rd year; graduate 2028 (Information Systems);
  work in software development or data. Marked for the student to review.
- Contact e-mail: y_maralbekuly@kbtu.kz
$ npm run test:release
FAIL AT-02  kk/ru achievements.0.title identical to English -> translated
FAIL AT-20  12 TODO markers (school entry regex did not match) -> removed lines directly
... 20/20 checks passed (release mode).
Browser: /en/contact.html form action = mailto:y_maralbekuly@kbtu.kz, fieldset enabled.
Russian text: two masculine forms ("активным", "превратил") rewritten gender-neutrally.
Docs updated (FR-02/AC-04 changed, privacy table, test results run 4).
Created public repository github.com/Yersaiyn01/personal-website and pushed main + tag v1.0-rc.

Final message (summary): data filled in three languages, release tests pass; plans were drafted
by the agent and the student must check them; school omitted; baseUrl, InfinityFree upload,
DT tests, user test and reflection remain for the student.
```

**Evaluation:** The agent did not invent an olympiad, a club or a school. Where the answer was "нет" or empty, it either removed the block or filled it with facts that can be checked on GitHub. The plans are the weakest part: they are an AI draft based on facts, not my own words, so I checked and edited them before release. The release gate caught two real problems in the agent's own edit: an untranslated title, and a school entry that was not removed.

---

## E-8 · Content (high school)

**Date:** 6 Dec 2026 · **Tool:** Claude Code (desktop app) · **Model:** Claude Opus 5.5

**Context:** the agent pointed out that the brief requires the previous high school ("Education: KBTU, major, and previous high school") and asked for name, city and years.

**Exact prompt (student):**

```text
name: Maralbekuly Yersaiyn 
city: Kyzylorda
years:
```

**Complete response (agent actions and final message):**

```text
Noticed that "name" was the student's own name, not the school's; years were empty.
Added an Education timeline entry without inventing the missing data:
  en: "Before KBTU" / "High school, Kyzylorda" / City: Kyzylorda, Kazakhstan
  ru: "До КБТУ" / "Школа, Кызылорда" / Город: Кызылорда, Казахстан
  kk: "ҚБТУ-ға дейін" / "Мектеп, Қызылорда" / Қала: Қызылорда, Қазақстан
Updated Education description/lead and the Home highlight in all three languages.
$ npm run test:release -> 20/20 checks passed (release mode)
Browser: /kk/education.html shows the new entry.
Docs: FR-02, AC-04, privacy table (city public; school name and years omitted), reflection.
Release tag v1.2 pushed; student told to re-upload kk/ru/en index.html and education.html.
```

**Follow-up prompt (student, same day):**

```text
N1 гимназия
```

**Response:** entry title changed to "Gymnasium No. 1, Kyzylorda" / "Гимназия № 1, Кызылорда" / "№ 1 гимназия, Қызылорда"; privacy table and FR-02/AC-04 updated; `npm run test:release` 20/20; release tag v1.3.

**Evaluation:** The agent did not guess the graduation year from the 2024 KBTU intake, and it did not make up a school name while I had not given one. When I sent the name, it was added in all three languages. The years stay unpublished.

