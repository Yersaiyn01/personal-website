# T4. Vibe-coded implementation

## 1. Tool

- **Platform:** Claude Code (Claude desktop app, "Code" tab), free of extra subscriptions.
- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), as shown by the tool.
- **Date:** 4 December 2026.

## 2. Exact initial prompt

The student's prompts were short and in Russian; the assignment PDF was attached to the first one.

```
Prompt 1 (with attachment "Lesson #14 - Software Engineering - TSIS #01.pdf"):
ты сделай для меня

Prompt 2:
просто сделай
```

The context the agent used to generate the first version was therefore engineered *by the agent from the brief* rather than typed by the student: it read all 55 pages of the PDF, inspected the student's own coursework folders and public GitHub repositories (to avoid inventing content), wrote the requirements (`docs/01-requirements.md`) and design (`docs/03-design.md`) first, and generated code against those documents. This is recorded honestly as a limitation of the prompting in `docs/07-ai-workflow.md`, together with the more specific prompts used later (review prompt in `prompts/04-agentic-review-prompt.md`).

## 3. First usable output

- Commit `25f0180` — *"Generate first version of the three-language static site"*: content JSON in three languages, `src/templates.mjs`, `src/build.mjs`, CSS, JS, favicon, `.htaccess`.
- First build output: `Built 18 pages + index.html + 404.html into dist/ (138.3 KB total)` with 59 TODO fields listed.
- Reproduce: `git checkout 25f0180 && node src/build.mjs`.

## 4. Code structure

| Concern | File | Notes |
|---|---|---|
| Content (separate from presentation) | `content/{kk,ru,en}.json`, `content/site.json` | Only place with words |
| Semantic HTML | `src/templates.mjs` | `header`/`nav`/`main`/`section`/`footer`, `dl` for facts, `ol` for timelines, `ul` for cards, labelled form |
| Build | `src/build.mjs` | Node built-ins only |
| Presentation | `static/assets/css/style.css` | Custom properties, Grid/Flexbox, dark mode, reduced motion |
| Behaviour | `static/assets/js/main.js` | Progressive enhancement, ~4 KB, no libraries |
| Server config | `static/.htaccess` | HTTPS, 404, UTF-8, security headers |
| Checks | `tests/check.mjs` | 20 automated checks |

PHP is not used: the site has no server-side logic (DD-01, DD-02).

## 5. Inspection of generated files and dependencies

| Inspected | Finding | Action |
|---|---|---|
| Dependencies | `package.json` has no dependencies or devDependencies | Nothing to remove |
| Placeholder text | Personal facts the AI could not verify | Kept as explicit `TODO:` markers; release check (AT-20 `--release`) blocks deployment until replaced — no lorem ipsum anywhere |
| Fabricated claims | First English draft contained "Language of instruction: English" for KBTU, not verified with the student | Removed before the first commit |
| Gendered text | Russian draft used masculine past tense ("сделал", "упаковал") and "Я студент", guessed from the name | Rewritten in neutral forms |
| Team project | Teammates' names and a teammate's repository link were available in the README | Not published (no permission) |
| Exposed secrets | None; AT-16 scans the repository | — |
| Unused code | Unused CSS classes and code checked during the agentic review (see T7) | Removed where found |
| Student ID | Appears in local file names of coursework | Not used anywhere in the site; AT-15 checks pages for the ID pattern |

## 6. Repository

- Git with meaningful commits (see `git log`), `README.md`, `AGENTS.md` (scope, commands, conventions, acceptance criteria), `LICENSE` (MIT).
- Diagram sources (`docs/diagrams/*.mmd`) and wireframes (`docs/wireframes/*.svg`) are in the repository.
