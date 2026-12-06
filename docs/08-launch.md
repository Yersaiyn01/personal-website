# T8. Deployment, launch evidence and reflection

## 1. Deployment steps (InfinityFree)

1. Sign up at infinityfree.com (free plan) and create a hosting account with a **free subdomain** (e.g. `yersaiyn.free.nf`; not the student ID).
2. Control panel → **SSL/TLS** → request the free certificate for the subdomain; wait until its status is *Issued* and it is installed.
3. Set `content/site.json → baseUrl` to `https://<subdomain>` and run `npm run test:release` (must show 20/20 with no TODO).
4. **Online File Manager** (or FileZilla with the FTP details from the control panel): open `htdocs/`, delete the default placeholder file, upload **the contents** of `dist/` — `index.html`, `404.html`, `.htaccess`, `assets/`, `kk/`, `ru/`, `en/`.
5. Wait for DNS (new subdomains can take up to 72 hours to work everywhere; usually minutes).
6. Run DT-01…DT-06 (`docs/06-testing.md`) and take screenshots of the live site on desktop and phone.
7. `git tag -a v1.0 -m "TSIS #01 release"` and push; create the release archive.

## 2. Launch record

| Item | Value |
|---|---|
| Public URL | https://yersaiyn01.gamer.free |
| Final commit | the commit tagged `v1.0` (`git rev-parse --short "v1.0^{commit}"` = `1a0e849`) |
| Release tag | `v1.0` |
| Launch date | 6 December 2026 |
| Screenshots of live site | `docs/screenshots/live-desktop-en-home.png`, `docs/screenshots/live-mobile-kk-learning.png` |

## 3. Hosting limitations

- InfinityFree free plan: no outgoing e-mail from PHP (hence the mailto form), daily hit limits, occasional slow first response; new subdomains can take time to resolve.
- InfinityFree runs a browser check for some visitors (a short "checking your browser" step) — automated tools and some link previews may not see the page content.
- If the security layer conflicts with the Content-Security-Policy header, the CSP line must be removed from `.htaccess` (record here if this happens).
- No server-side logs available to the site owner on the free plan.
- 3–6 Dec 2026: InfinityFree reported its control panel (cpanel.infinityfree.com) unreachable for several hours each morning (status page incident of 3 Dec). The upload was done through the online File Manager from the client area, which was not affected. Plain `curl` requests get an empty reply from the hosting security layer, so the deployed-site tests were run in a real browser.
- CSP did not conflict with the security layer: the site loads with the header present (DT-04).

## 4. Reflection (draft — 400–600 words; rewrite in your own voice before submission)

> The draft below records the facts of the process. The final reflection must be written and confirmed by the student.

**From the first prompt to launch.** My first prompt to the AI coding assistant was very short: I attached the assignment PDF and asked it to do the work for me. The assistant did not start generating pages immediately. It first read the 55-page brief and turned it into a requirements baseline: eight user stories, twelve functional and eight non-functional requirements, acceptance criteria with stable IDs and a small backlog. Writing these first changed the project. For example, the brief lists authentication as optional; after defining the threat model we decided to exclude it, because the site publishes nothing private and a login with nothing behind it would be cosmetic. In the same way, a PHP contact form was replaced by a client-side form that opens the visitor's mail app, because the free hosting does not send e-mail reliably and storing messages would create privacy duties.

**What the AI did well and where I had to intervene.** The assistant generated a clean architecture quickly: one JSON file per language, a build script that produces eighteen static pages, and a test script with twenty checks. However, it could not know personal facts such as my high school, hobbies or achievements. Instead of inventing them, it marked them as `TODO`, and the release check refuses to pass until they are replaced. This was the most important safeguard against false claims. I also had to check that the portfolio described only what I really did: the subjects and projects were taken from my own coursework folders and public GitHub repositories, and the team project is described without naming teammates, because I did not have their permission.

**What I verified.** The automated checks found a real accessibility defect: the gold label colour had a contrast of 3.49:1, below the WCAG 4.5:1 minimum. Testing in a browser found a second defect that no automated check covered: at 1024 pixels the language switcher wrapped under the navigation because the Kazakh labels are longer. Both were fixed and recorded. I verified that the language switcher always opens the same page in another language, that the chosen language is remembered, that the form shows errors in the right language and does not inject HTML, and that no page scrolls horizontally from 320 to 1920 pixels. An independent AI agent then reviewed the code against the requirements, security, accessibility and maintainability; I checked each finding myself and accepted, corrected or rejected it with reasons.

**Remaining limitations.** The Kazakh translation was drafted by the assistant and needs my careful proofreading. Testing on Safari and on a real phone, user testing with another person, and the checks on the deployed HTTPS site are done only after upload. The free hosting adds its own limits, such as the browser check and no server e-mail.

**Next improvement.** I would add a projects page generated directly from my GitHub repositories, automated end-to-end tests that drive a real browser in all three languages, and an optional fourth language.

*(≈ 480 words)*
