# AGENTS.md — instructions for AI coding agents

## Scope
Static personal website of Yersaiyn Maralbekuly (KBTU) in **Kazakh (kk), Russian (ru) and English (en)**, hosted on InfinityFree. Course: Software Engineering, TSIS #01.
Requirements: `docs/01-requirements.md` (FR-xx, NFR-xx, US-xx, AC-xx). Design: `docs/03-design.md`.

## Repository map
| Path | Purpose |
|---|---|
| `content/site.json` | Name, links, contact e-mail, list of languages and pages |
| `content/{kk,ru,en}.json` | **All visible text**, one file per language, identical keys |
| `src/templates.mjs` | HTML templates (no language-specific text here) |
| `src/build.mjs` | Generates `dist/` from content + templates + `static/` |
| `static/assets/` | Hand-written CSS, JS, favicon; `static/.htaccess` for Apache |
| `tests/check.mjs` | Automated checks AT-01…AT-20 |
| `tests/serve.mjs` | Local server that mimics the hosting (404 fallback) |
| `docs/` | Requirements, privacy, design, UML (Mermaid), testing, AI workflow, launch |

## Commands
```bash
npm run build          # generate dist/
npm test               # build + all checks (TODO = warning)
npm run test:release   # build + checks, fails if any TODO is left — run before deployment
npm run serve          # http://localhost:8080
```
Node.js ≥ 18. There are **no dependencies**; do not add npm packages, CSS frameworks, web fonts, analytics or CDNs without a written reason in `docs/03-design.md`.

## Conventions
- Every new text key must be added to **all three** language files (AT-01 checks this). Never leave English text in kk/ru files.
- All text goes through `txt()`/`esc()` in templates. Never use `innerHTML`, `eval` or `document.write` in `main.js` (AT-17).
- Pages must work without JavaScript; JS is progressive enhancement.
- One `h1` per page, no skipped heading levels, labels for all fields, alt text for every image (AT-07).
- External links: `target="_blank" rel="noopener noreferrer"` and HTTPS only (AT-11).
- Colours: text contrast ≥ 4.5:1 and form-field borders ≥ 3:1 in both themes (AT-19).
- Commit messages: imperative mood, explain *why*; reference IDs (FR-07, AT-19…).

## Content and privacy rules (must follow)
- **Never invent facts** about the student (achievements, grades, hobbies, school, plans). If a fact is unknown write `TODO: …`; the release check blocks deployment until the student fills it in.
- Never publish: student ID, phone, home address, date of birth, grades, documents, personal e-mail, names/photos of other people without written permission.
- Link only public repositories owned by the student.

## Acceptance criteria (definition of done for a change)
1. `npm test` passes (and `npm run test:release` before deployment).
2. The changed page is checked at 390 px and 1280 px wide, in all three languages.
3. Language switcher still opens the same page in the other language (AC-02).
4. Docs updated if a requirement, design decision or test changed.
