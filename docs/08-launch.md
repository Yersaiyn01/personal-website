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
| Final commit | the commit tagged `v1.1` (hash in `04_Demo.txt`) |
| Release tag | `v1.1` (final submission; `v1.0` = first deployed release) |
| Launch date | 6 December 2026 |
| Screenshots of live site | `docs/screenshots/live-desktop-en-home.png`, `docs/screenshots/live-mobile-kk-learning.png` |

## 3. Hosting limitations

- InfinityFree free plan: no outgoing e-mail from PHP (hence the mailto form), daily hit limits, occasional slow first response; new subdomains can take time to resolve.
- InfinityFree runs a browser check for some visitors (a short "checking your browser" step) — automated tools and some link previews may not see the page content.
- If the security layer conflicts with the Content-Security-Policy header, the CSP line must be removed from `.htaccess` (record here if this happens).
- No server-side logs available to the site owner on the free plan.
- 3–6 Dec 2026: InfinityFree reported its control panel (cpanel.infinityfree.com) unreachable for several hours each morning (status page incident of 3 Dec). The upload was done through the online File Manager from the client area, which was not affected. Plain `curl` requests get an empty reply from the hosting security layer, so the deployed-site tests were run in a real browser.
- CSP did not conflict with the security layer: the site loads with the header present (DT-04).

## 4. Reflection

> Written with the help of the AI assistant from the project log (git history, test runs, review record) and checked by me against what actually happened.

**From the first prompt to launch.** My first prompt was very short: I attached the 55-page brief and asked the assistant to do the work. Instead of generating pages at once, it first turned the brief into a requirements baseline with user stories, functional and non-functional requirements and acceptance criteria with stable IDs. That changed the design. Authentication was excluded because the site publishes nothing private, and a PHP contact form was replaced by a form that opens the visitor's mail app, because the free hosting does not send e-mail reliably and stored messages would create privacy duties. The result was a static site generated from one content file per language: eighteen pages, a trilingual 404 page and no dependencies.

**Where the AI needed control.** The assistant could not know my personal facts. Instead of inventing a school, hobbies or awards, it marked them `TODO`, and a release check refused to pass until they were replaced. When I later answered "no" for achievements and clubs, it did not make up an olympiad; it listed only project milestones that can be checked on GitHub. Its own edits still needed checking: when my facts were added, the release gate caught an untranslated title and a school entry that the script failed to remove, and two Russian phrases had to be made gender-neutral. The portfolio describes only my coursework and public repositories, and the team project names no teammates, because I did not have their permission.

**What I verified.** Automated checks found a real accessibility defect (gold labels at 3.49:1 contrast, below the WCAG minimum), and browser testing found a layout defect at 1024 pixels caused by longer Kazakh labels. An independent review agent found twelve issues; I reproduced them, accepted nine, corrected one, rejected HSTS with a reason and kept one as a known gap. After deployment I tested the live site at https://yersaiyn01.gamer.free: all eighteen pages and assets load over HTTPS, HTTP redirects to HTTPS, Kazakh letters display correctly, unknown addresses return the 404 page and the security headers are present.

**Remaining limitations.** The free hosting blocks simple command-line requests and its control panel was unreachable for hours on several mornings, so deployment depended on the online File Manager. The Kazakh text was drafted by the AI and should be proofread by a native speaker. Safari on iPhone and testing with another person were not completed before submission. The previous high school is still missing although the brief asks for it.

**Next improvement.** I would add my high school, run a short usability test with classmates on their phones, and add automated browser tests that click through all three languages after every deployment, so the checks I did by hand are repeated automatically.

*(≈ 450 words)*
