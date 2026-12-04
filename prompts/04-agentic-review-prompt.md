You are reviewing a small static personal website repository located at:
/Users/ersaiynmaralbekuly/Library/Application Support/Claude/scratch-workspaces/b5f6cfbe-44e0-46a5-8b5b-f731b96f195a/a3556c1f-a9ac-47fa-bdbc-ccfd22b80e80/scratch-2026-12-04-047ca6/personal-website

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
