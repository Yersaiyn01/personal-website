# T2. Content, privacy and ethics

## 1. Content inventory (all three languages)

All visible text is stored in `content/en.json`, `content/ru.json` and `content/kk.json` with the same keys. The table lists every content block; "✓" means the block exists in that language file and is checked by `npm test` (key parity).

| Page | Content block | EN | RU | KK | Source of the information | Owner |
|---|---|---|---|---|---|---|
| All | Navigation labels, buttons, skip link, footer, page titles, meta descriptions | ✓ | ✓ | ✓ | Written for this site | Student |
| Home | Name, introduction, quick facts | ✓ | ✓ | ✓ | Student; KBTU enrolment (2024 intake) | Student |
| Education | KBTU, major, year of study | ✓ | ✓ | ✓ | Student's enrolment information | Student |
| Learning | Subjects of autumn 2026 with descriptions | ✓ | ✓ | ✓ | Student's own coursework folders (Software Engineering, Machine Learning, Cyber Security, Information Systems, Abai Studies) | Student |
| Learning | Projects: German Credit ML system, Smart Campus, Sauda online shop, BI report, this website | ✓ | ✓ | ✓ | Student's repositories `Yersaiyn01/MLP6`, `Yersaiyn01/practice13-smart-campus`, team project README | Student (Sauda: team of five; only the student's own role is described) |
| Activities | Hobby (football), interest in ML, project milestones, open-source repositories | ✓ | ✓ | ✓ | Student (6 Dec 2026: hobby = football; no olympiads/clubs, so only real project milestones are listed) | Student |
| Plans | Study and career plans | ✓ | ✓ | ✓ | Drafted by the AI from confirmed facts (Information Systems, expected graduation 2028, project areas); to be reviewed by the student | Student |
| Contact | Links, form labels, validation messages, privacy statement | ✓ | ✓ | ✓ | Written for this site | Student |
| 404 | Error text and links | ✓ | ✓ | ✓ | Written for this site | Student |

### External and visual items

| Item | Type | Source | Owner / licence |
|---|---|---|---|
| Monogram favicon `static/img/favicon.svg` | Icon | Drawn as SVG code for this site | Student, MIT (same as the code) |
| Navigation and link icons | Inline SVG | Drawn for this site (simple strokes) | Student, MIT |
| Fonts | System font stack | Operating system of the visitor | Not distributed – no licence needed |
| Photographs | — | **None used** | — |
| Certificates | — | **Not published** (documents are excluded by the brief) | — |
| CSS/JS frameworks | — | **None used**; all CSS/JS written for this site | — |
| Wireframe and UML diagrams | Diagram source | Mermaid / SVG written for this project | Student |

## 2. Classification of personal details

| Detail | Classification | Reason |
|---|---|---|
| Full name (Latin spelling) | Public | Needed for a personal/professional site |
| University (KBTU), major, year of study, intake year | Public | Required by the brief, not sensitive |
| Previous high school: name and city (Gymnasium No. 1, Kyzylorda) | Public | Required by the brief |
| Previous high school: years, class, teachers, photos | Omitted | Not given by the student / not needed (data minimisation) |
| Subjects and short descriptions of coursework | Public | Required; describes what was done, not results |
| **Grades / GPA** | Omitted | Forbidden by the brief |
| **Student ID (e.g. as used in file names)** | Omitted | Private identifier; the InfinityFree subdomain must not contain it either |
| GitHub username and public repositories | Public | Professional link; only public repositories are linked |
| Private repositories (e.g. `seminar_1`) | Omitted | Not intended for publication |
| Teammates' names and their repository | Omitted | No permission obtained from the other four team members; the team project is described without names and without linking a teammate's account |
| Personal e-mail address | Private | Replaced by the student's university address `y_maralbekuly@kbtu.kz`, chosen by the student as the public contact |
| Phone number, home address, date of birth | Omitted | Forbidden / unnecessary |
| Photos of the student | Omitted | Not needed; avoids misuse of face images |
| Photos of other people | Omitted | No permission needed because none are published |
| Documents, certificates, diplomas | Omitted | Forbidden by the brief; achievements are described in text only |

**Permission for information about other people:** the site mentions that Sauda was a five-person team project, but no other person is named, photographed or linked. If the student later wants to name teammates, written permission (e.g. a chat message) from each person must be stored in `docs/permissions/` before publishing.

## 3. Privacy and ethical risk assessment

| Risk | Description | Likelihood | Mitigation in this project |
|---|---|---|---|
| Oversharing | A personal site invites adding phone, exact address, birthday, ID numbers in URLs or file names. | Medium | Classification table above; automated test scans built pages for patterns of phone numbers and student IDs (`\d{2}B\d{6}`); subdomain must not contain the student ID. |
| Copyright | Reused photos, icons, fonts or templates may be copyrighted. | Low | No third-party images, fonts or frameworks; all icons drawn in code; diagrams are own work; repository licensed MIT. |
| False claims | An AI assistant can invent achievements, awards or skills that sound plausible. | High | Every statement is traced to a source (table above). Facts the AI could not verify are written as `TODO:` and the release check (`npm test`) fails until the student replaces them. Skill lists only name technologies visible in the student's repositories. |
| Bias in generated text | Generated text may use inflated, gendered or culturally one-sided language, or translate Kazakh poorly. | Medium | Neutral first-person tone; the student reviews all three languages; Kazakh text checked by the student (native speaker). |
| Account security | Hosting, GitHub and e-mail accounts could be taken over and the site defaced. | Medium | Unique passwords and 2FA on GitHub and e-mail; InfinityFree password stored only in a password manager; no credentials in the repository (secret scan in `npm test`); FTP credentials never committed. |
| Spam / abuse of contact | A published e-mail attracts spam. | Medium | Separate contact address, not the personal one; form uses mailto so the website never stores messages. |

## 4. Contact method

The Contact page offers:
1. **GitHub profile** (`github.com/Yersaiyn01`) – professional, no personal data beyond the public profile.
2. **A contact form** that validates input and then opens the visitor's own mail program with the message prepared for a **separate public contact address** (configured in `content/*.json → site.email`). Nothing is stored on the server; no cookies.

The student's personal e-mail address and phone number are not published.
