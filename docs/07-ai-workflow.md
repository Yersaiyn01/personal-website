# T7. AI workflow and agentic code review

## 1. Tools

| Use | Tool | Model | Date |
|---|---|---|---|
| Planning, implementation, testing, debugging, refactoring | Claude Code (Claude desktop app, "Code" tab) | Claude Opus 5.5 | 4 Dec 2026 |
| Independent code review | A separate Claude Code review agent (fresh context, read-only, general-purpose agent) | Claude Opus 5.5 | 4 Dec 2026 |
| Browser testing | Claude Code in-app browser (Chrome engine) + headless Google Chrome | — | 4 Dec 2026 |

No paid subscription was bought for this project.

## 2. AI-use record

| # | Phase | Prompt summary | Output used | Problems found | Changes made | Verification |
|---|---|---|---|---|---|---|
| E-1 | Planning | Student attached the brief: "ты сделай для меня" | Agent read 55 pages, listed what it can and cannot do and asked for personal facts | Personal facts unknown to the AI | — | Brief re-read; list matches T1–T8 |
| E-2 | Planning → implementation | "просто сделай" | Requirements, privacy review, design, UML, first site version (commit `25f0180`) | AI would otherwise have to invent school, hobbies, achievements | Facts drawn only from the student's own folders and public repos; unknown facts → `TODO` + release gate | `git show 25f0180`; build log |
| E-3 | Testing | Agent ran its own test suite (`npm test`) | 20 checks | AT-19: gold contrast 3.49:1 | `--gold` darkened | Run 1 vs run 2 output in `docs/test-runs/` |
| E-4 | Debugging | Agent tested pages in the browser at 1024/390/320 px | Layout and behaviour checks MT-01…MT-13 | Header wrap at 1024 px; cropped headless screenshots | Breakpoint 1100 px; iframe-based screenshots | Screenshots, iframe scan of 54 page/width combinations |
| E-5 | Review | Structured review prompt to an independent agent (`prompts/04-agentic-review-prompt.md`) | 12 findings | See §4 | See §4 | Each finding reproduced (see §4) |
| E-6 | Refactoring | Apply accepted findings | Shared `baseHead()`, reused `externalLink()`, narrower test regex, stricter AT-11/12/19 | — | Code + tests + docs | `npm test` 20/20 (run 3) |
| E-7 | Content | Student filled in the fact template (major, football, no achievements/clubs, empty plans, contact e-mail) | Facts in kk/ru/en; school removed; "нет" sections replaced by verifiable project milestones; plans drafted from facts | AT-02 untranslated title; failed regex left school TODOs; masculine Russian forms | Translated; lines removed; neutral wording | `npm run test:release` 20/20 (run 4) |
| E-8 | Content | Student sent the high-school city (name and years left empty) | School entry by city only, in kk/ru/en | The "name" field held the student's own name, not the school's | Not used as a school name; no year guessed | `npm run test:release` 20/20; browser check |

Complete prompts and responses: `03_AI_Evidence.pdf` (source `docs/ai-evidence.md`).

## 3. Context engineering

The student's own prompts were very short (E-1, E-2). That is a weakness: the agent had to engineer the context itself. To keep the work grounded it:
- turned the brief into explicit requirements with IDs **before** writing code, and generated code against them;
- wrote `AGENTS.md` (scope, repository map, commands, conventions, privacy rules, definition of done) so later prompts and agents get the same context;
- gave the review agent a structured prompt: repository path, which documents to read first (AGENTS.md, requirements, design), the exact files to review, four review areas, a required output format, and the rule "only verified findings, do not modify files".

**Lesson for next time:** the student's first prompt should already contain the requirements, constraints (free hosting, three languages, no private data) and the relevant facts about the student. That would have avoided the `TODO` round-trip.

## 4. Agentic code review — findings and decisions

The review agent ran `npm test`, built the site, started the local server and probed it with curl. I verified each important finding myself before deciding.

| ID | Area / severity | Finding (short) | My verification | Decision |
|---|---|---|---|---|
| R-1 | Requirements/Security · medium | With no contact address the form had `action="#" method="post"`; without JS it would POST the message to the server (breaks AC-08); with JS it claimed the mail app opens; AT-12 whitelisted `#` | Read `templates.mjs` and AT-12 regex: confirmed | **Accepted** – form has no action and a disabled `<fieldset>` until an address exists; JS shows "ready" only when it really opens mail; AT-12 now rejects any non-mailto action |
| R-2 | Requirements · medium | Personal facts are still TODO | Confirmed (`test:release` fails) | **Acknowledged** – intended; needs the student's real data, not a code change |
| R-3 | Tests · medium | AT-02 exempted every `.name` and `.h1` key, so untranslated form labels/headings would pass | Regex confirmed; tightened version immediately caught a real untranslated value ("Business Information Systems (FBIS)" in kk/ru) | **Accepted** – narrowed to proper names; kk/ru course name translated |
| R-4 | Accessibility · medium | Field borders 1.26:1 (WCAG 1.4.11 needs 3:1); not covered by AT-19 | Computed: confirmed | **Accepted** – `--field-border` (≥ 3:1 in both themes), AT-19 extended |
| R-5 | Accessibility · low | On mobile CSS `order` put languages above the nav, but DOM order differs → illogical Tab order | Confirmed in CSS | **Accepted** – removed `order`; open menu now appears above the switcher, visual = DOM order (verified MT-14) |
| R-6 | Accessibility · low | `novalidate` in markup disables native validation when JS is off | Confirmed | **Accepted** – JS sets `form.noValidate` instead; AT-12 forbids `novalidate` in markup |
| R-7 | Security · low | Local server crashed on malformed URL | Reproduced with curl: process exited | **Accepted** – now returns 400 and keeps running (curl: 400 then 200); path check uses `DIST + sep` |
| R-8 | Security · low | Add HSTS header | Considered | **Rejected** – the site runs on a shared free subdomain whose free certificate is renewed by the host; if renewal fails, HSTS would make the site completely unreachable for returning visitors for a year. The HTTP→HTTPS redirect already enforces HTTPS. Revisit with a custom domain. |
| R-9 | Security · low | External URL scheme not checked; `javascript:` URL in content would pass | Reproduced: set a project URL to `javascript:alert(1)` | **Accepted** – build now fails with "External link must use https://" (verified); AT-11 also rejects non-https `_blank` links and dangerous schemes |
| R-10 | Accessibility · low | Language links named only "ҚАЗ/РУС/ENG" | Confirmed in accessibility tree | **Accepted** – `aria-label` with full language name (tree now shows "Қазақша", "Русский", "English") |
| R-11 | Tests · low | No automated test executes `main.js` (menu, redirect, validation) | Confirmed | **Corrected** – the suggestion was a stubbed-DOM Node test; a fake DOM would test the stub more than the browser and would add a dependency. Instead the behaviours are covered by browser tests MT-03…MT-07, MT-14 mapped to AC-03, AC-07, AC-08, AC-09 in the traceability table, and they are repeated on the deployed site (DT-06) |
| R-12 | Maintainability · low | Docs out of date (900 px, JS path); duplicated `<head>` and link markup | Confirmed | **Accepted** – docs updated; shared `baseHead()` used by all pages; GitHub contact link uses `externalLink()` |

Summary: **9 accepted** (R-1, R-3, R-4, R-5, R-6, R-7, R-9, R-10, R-12), **1 corrected** (R-11), **1 rejected** (R-8), 1 acknowledged (R-2).

The review also confirmed what was done well: consistent escaping with no XSS path, per-language pages with a switcher that keeps the page, and progressive enhancement with a release gate for unconfirmed facts.
