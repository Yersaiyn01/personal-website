# T1. Requirements baseline and Agile plan

Project: **Vibe-coded personal website** of Yersaiyn Maralbekuly (KBTU).
Version: 1.0 · Baseline date: 4 December 2026 · Deadline: 6 December 2026 23:59

## 1. Target audience

| Audience | What they need |
|---|---|
| Course teacher and teaching assistants | Check that the site meets TSIS #01 and is traceable to evidence |
| Internship recruiters and team leads | Understand education, skills and projects in under one minute |
| Fellow students and project teammates | Find public projects and a safe way to get in touch |
| Kazakh-, Russian- and English-speaking visitors | Read the same content in their preferred language on any device |

## 2. User goals

1. Learn who the student is and what they study (KBTU, programme, year).
2. See evidence of skills: subjects with accurate descriptions and public projects.
3. Read about interests, achievements, activities and future plans.
4. Switch language at any moment without losing their place.
5. Contact the student without the site exposing unnecessary personal data.

## 3. Scope

**In scope:** a static, six-page website in three languages (kk, ru, en): Home, Education, Learning portfolio, Activities, Plans, Contact (with privacy statement); a 404 page; a build script that generates every page from one content file per language; automated checks; deployment on InfinityFree with HTTPS.

**Constraints:**
- Free hosting only (InfinityFree + free subdomain). No paid hosting, domain or vibe-coding subscription.
- InfinityFree serves static files and PHP; outgoing e-mail from PHP is not reliable on the free plan.
- Individual work; deadline 6 Dec 2026.
- Only truthful information that the student is comfortable publishing.

**Exclusions (out of scope):**
- Authentication and private areas (optional in the brief; excluded to avoid a cosmetic login and to reduce attack surface; no private photos are published).
- Server-side storage of visitor data, analytics, cookies, comments, a CMS.
- Student ID, home address, phone number, grades and documents.

## 4. Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | AI-generated text contains false or exaggerated claims | Medium | High | Every claim is checked against a source (repository, course folder); unknown facts are marked `TODO` and the release check fails until they are confirmed |
| R-02 | Translation errors in Kazakh/Russian | Medium | Medium | One JSON file per language with identical keys; automated key-parity check; manual review by the student |
| R-03 | Oversharing personal data | Low | High | Privacy classification table (T2); no IDs, phone, address or grades |
| R-04 | InfinityFree limits (no mail, ads/interstitials, slow DNS) | Medium | Medium | Static site, no PHP mail; contact form opens the visitor's mail app (mailto) |
| R-05 | Deadline (2 days) | High | High | Small backlog, two short iterations, automated checks |
| R-06 | Loss of source files | Low | High | Git repository pushed to GitHub + release tag + zip archive |

## 5. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home page shows the student's name, a short introduction and a clearly visible language selector. | Must |
| FR-02 | The Education page shows the university (KBTU), the major and year of study, and the previous high school (city; the student chose not to publish the school name). | Must |
| FR-03 | The Learning portfolio page lists completed or current subjects with accurate one-sentence descriptions, and public projects with technologies and safe links. | Must |
| FR-04 | The Activities page shows hobbies/interests, achievements and extracurricular activities. | Must |
| FR-05 | The Plans page describes future study and career plans. | Must |
| FR-06 | The Contact page provides professional links, a contact form and a short privacy statement. | Must |
| FR-07 | Every page has a language switcher that opens the **same page** in Kazakh, Russian or English. | Must |
| FR-08 | The selected language is remembered for the next visit to the site root; the root page sends the visitor to the remembered or browser language. | Should |
| FR-09 | The contact form validates name, e-mail and message in the current language and shows inline error messages. | Must |
| FR-10 | Every page has the same main navigation; the current page is marked. | Must |
| FR-11 | A localized 404 page lets the visitor return home in any of the three languages. | Should |
| FR-12 | On narrow screens the navigation collapses into a menu button that can be operated by keyboard and touch. | Must |

## 6. Non-functional requirements

| ID | Category | Requirement | Measure |
|---|---|---|---|
| NFR-01 | Responsiveness | Layout works from 320 px to 1920 px wide without horizontal scrolling. | Manual check at 360, 390, 768, 1280, 1920 px |
| NFR-02 | Usability | A visitor reaches any section from any page in at most 2 clicks/taps; language change keeps the current page. | Navigation test |
| NFR-03 | Accessibility | WCAG 2.1 AA basics: correct `lang`, one `h1` per page, alt text, skip link, visible focus, colour contrast ≥ 4.5:1, `prefers-reduced-motion` respected. | Automated check + manual keyboard test |
| NFR-04 | Privacy | No cookies, analytics or third-party trackers; only the language preference is kept in `localStorage`; no private identifiers published. | Code review + network panel |
| NFR-05 | Security | HTTPS enforced; no secrets in the repository; no `innerHTML` with user input; security headers via `.htaccess`. | Review + automated secret scan |
| NFR-06 | Performance | Each page ≤ 100 KB before images, no external fonts or frameworks, no render-blocking third-party requests. | Build size report |
| NFR-07 | Maintainability | All texts live in `content/{kk,ru,en}.json`; pages are generated by one build script; the three files must have identical keys. | `npm test` |
| NFR-08 | Internationalisation | UTF-8 everywhere; Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) display correctly on the deployed site. | Deployed-site check |

## 7. User stories and acceptance criteria

**US-01 (FR-01, FR-07).** As a recruiter, I want to see who the student is on the first screen, so that I can decide quickly whether to read further.
- AC-01: *Given* I open the site root, *when* the page loads, *then* I see the name, a one-paragraph introduction and the language selector without scrolling on a 1280×720 screen.

**US-02 (FR-07, FR-08).** As a Kazakh-speaking visitor, I want to switch the site to Kazakh on any page, so that I can read it in my language.
- AC-02: *Given* I am on the Russian Education page, *when* I choose "ҚАЗ", *then* the Kazakh Education page opens (not the home page).
- AC-03: *Given* I chose English earlier, *when* I open the site root again, *then* I am taken to the English home page.

**US-03 (FR-02, FR-03).** As a teacher, I want to see the education and subjects with accurate descriptions, so that I can verify the required content.
- AC-04: *Given* I open Education, *when* I read it, *then* I see KBTU, the major (Information Systems), the year of study and the previous high school (Kyzylorda).
- AC-05: *Given* I open Learning portfolio, *when* I read a subject card, *then* it has a name, semester and a description of what was actually done.

**US-04 (FR-03).** As a team lead, I want to open public project repositories, so that I can judge code quality.
- AC-06: *Given* a project card, *when* a repository is public and safe to share, *then* it has a link that opens in a new tab with `rel="noopener"`; otherwise no link is shown.

**US-05 (FR-06, FR-09).** As a visitor, I want to send a message without registering, so that I can contact the student.
- AC-07: *Given* the contact form, *when* I submit it with an empty name or an invalid e-mail, *then* I see an error message in the current language next to the field and the form is not sent.
- AC-08: *Given* the form is valid, *when* I submit it, *then* my mail application opens with the subject and message filled in, and no data is sent to the website server.

**US-06 (FR-12, NFR-01, NFR-03).** As a mobile user, I want a readable layout and an easy menu, so that I can use the site on my phone.
- AC-09: *Given* a 390 px wide screen, *when* I open any page, *then* there is no horizontal scrolling and the menu button opens and closes the navigation.
- AC-10: *Given* I use only the keyboard, *when* I press Tab on a page, *then* the first focusable element is "Skip to content" and every focused element has a visible outline.

**US-07 (FR-11).** As a visitor who followed a broken link, I want a helpful error page, so that I am not lost.
- AC-11: *Given* I open a URL that does not exist, *when* the server responds, *then* a 404 page with links to the home page in all three languages is shown.

**US-08 (FR-06, NFR-04).** As a privacy-aware visitor, I want to know what data the site keeps, so that I can trust it.
- AC-12: *Given* I open Contact, *when* I read the privacy statement, *then* it says that there are no cookies or analytics and that only the language choice is kept in my browser.

## 8. Prioritized backlog

| Rank | Item | Linked IDs | Iteration | Status |
|---|---|---|---|---|
| 1 | Content model (one JSON per language) and build script | NFR-07, FR-07 | 1 | Done |
| 2 | Page layout, navigation, language switcher | FR-01, FR-07, FR-10, FR-12 | 1 | Done |
| 3 | Content of the six pages in EN, then RU and KK | FR-01…FR-06 | 1 | Done (personal facts marked TODO until confirmed; filled in iteration 2) |
| 4 | Contact form with localized validation (mailto) | FR-09, US-05 | 1 | Done |
| 5 | Automated checks (`npm test`) | NFR-03, NFR-07 | 1 | Done |
| 6 | 404 page, `.htaccess` (HTTPS, headers) | FR-11, NFR-05 | 2 | Done |
| 7 | Remembered language and root redirect | FR-08 | 2 | Done |
| 8 | Agentic code review and fixes | T7 | 2 | Done |
| 9 | Fill confirmed personal facts, translate, remove TODOs | FR-02, FR-04, FR-05 | 2 | Done (6 Dec 2026; `test:release` 20/20) |
| 10 | Deploy to InfinityFree, deployed-site tests, screenshots | T8 | 2 | Waiting for the student's hosting account |
| 11 | Optional extra language (e.g. Turkish) | — | Backlog | Not planned |

## 9. Iterations and supervision checkpoints

| Iteration | Dates | Goal | Checkpoint |
|---|---|---|---|
| 1 | 4 Dec 2026 | Requirements, design, first generated version, automated tests | CP-01 Requirements approval, CP-02 Design approval, CP-03 Prototype review |
| 2 | 4–6 Dec 2026 | Review fixes, real personal content, deployment, launch evidence | CP-04 Quality review, CP-05 Launch review |

**Change log after checkpoints** (fill in after each teacher supervision checkpoint):

| Checkpoint | Date | Feedback received | What changed |
|---|---|---|---|
| CP-01 | | | |
| CP-02 | | | |
| CP-03 | | | |
| CP-04 | | | |
| CP-05 | | | |

Changes already made during the work:
- Iteration 1: authentication was moved from "optional" to "excluded" because no private content is published (a login with nothing to protect would be cosmetic and receive no credit).
- Iteration 1: a PHP contact form was replaced by a client-side form that opens the visitor's mail app, because InfinityFree's free plan does not reliably send e-mail and storing messages would add privacy obligations.
- Iteration 2: changes from the agentic review are listed in `docs/07-ai-workflow.md`.
