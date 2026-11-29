# Radiological Response Classroom

A course in radiological emergency preparedness and response, built around an IAEA workshop and laid out like the other MellowPilot training hubs (Instructor Guide, Leadership Lab).

- **Six phases:** Foundations, the four workshop days, and Apply. Workshop sessions sit on the day their source deck was taught.
- **31 numbered sessions.** Each runs in five stages: Briefing, Learn, See it, Practise and Debrief, with a rubric.
- **A course plan** with each day's sessions, activities, source decks and lesson presentations.
- **The ten original workshop presentations** (328 slides), each ending in a mastery challenge.
- **Decision simulations, a solo MERIDIA capstone and a facilitated MERIDIA tabletop.**
- **A Reference section:** IAEA guides, glossary, sources and a quiz.
- **A searchable index** of all 651 workshop pages.

The look is the hubs' shared design system: a neumorphic light theme and a navy dark theme, with Barlow Condensed headings, IBM Plex body text, brass as the accent and a colour per phase. Navigation is a left rail on desktop, and a top bar, bottom tabs and a drawer on phones. The fonts are served locally (`fonts/`, SIL Open Font License).

There is no build step for the app and no backend beyond the sign-in Worker. The browser loads `index.html`, which loads native ES modules from `src/`. Progress stays in the learner's browser; **Progress and notes** exports it.

## Run it

ES modules and the offline cache need the page served over HTTP, so opening `index.html` straight from disk will only show instructions. From the repository root, run either:

```sh
npm start
```

```sh
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/. After one visit the classroom works offline, and it can be installed as an app from the browser menu.

## Hosting and sign-in

The classroom is published at **https://epr-classroom.mellowpilot.com** by a Cloudflare Worker (`worker/`) that requires a sign-in before serving any file.

- **Accounts** are stored in the D1 database `epr-classroom`. Passwords are PBKDF2-SHA256 hashes, and sessions are signed `__Host-` cookies that last 30 days.
- **People** are added by an administrator at `/admin`. Each new account gets a temporary password, shown once, and the person chooses their own at first sign-in. Resetting a password, changing a role or disabling an account signs that person out everywhere.
- **Sign-in attempts** are rate-limited: 10 per minute per address and username.
- **The first administrator** is created through a one-time setup link (`/setup?token=…`, using the `SETUP_TOKEN` secret). The link stops working once any account exists.
- **Signing out** removes the offline copy from that browser. Learner progress stays in the browser's local storage on that device.

To deploy (needs Cloudflare credentials for the account):

```sh
npm run deploy
```

That checks the generated files are current, embeds the static app in the Worker (`scripts/stage.mjs`, which writes `worker/assets.generated.js`) and runs `wrangler deploy`. To apply database migrations:

```sh
npm run db:migrate
```

To run the Worker locally with a local database, create `.dev.vars` with `SESSION_SECRET` and `SETUP_TOKEN`, then run `npx wrangler dev --local`.

The app itself stays static and runs on any HTTP server, but only the Worker adds the sign-in.

## Layout

| Path | What it holds |
|---|---|
| `index.html` | Page shell, header, theme bootstrap, one `<script type="module">` |
| `css/classroom.css`, `css/fonts.css`, `fonts/` | Hub design system: tokens, neumorphic light and navy dark themes, local fonts |
| `src/course.js` | Course structure: the six phases, session numbering, activities and status |
| `src/main.js` | Entry point: starts the app, registers the service worker |
| `src/app.js` | Document-level event wiring, header menu, theme toggle |
| `src/router.js` | Hash router, per-view timers, redirects for retired routes, lazy-register helper |
| `src/store.js` | The single `localStorage` store, validation, legacy migration, export/import |
| `src/register.js` | Loads the source register on demand with `import()` |
| `src/review-core.js` | Verification rules shared by the sign-off screen and the CLI |
| `src/views/*.js` | Screens: course home, sessions, course plan, session stages, workshop presentations, simulations, tabletop, reference, search, review |
| `data/*.js` | Course content as readable ES modules (lessons, slides, toolkit, glossary, simulations, tabletop) |
| `data/source-coverage-register.json` | **Master** source register: one record per workshop slide (651 pages) |
| `data/source-register.js`, `data/decks.js` | Generated from the master. Do not edit |
| `docs/source-coverage-register.md` | Generated audit table |
| `img/` | Lesson photos and app icons |
| `sw.js`, `manifest.webmanifest` | Offline cache and install metadata |
| `scripts/` | Register build, service-worker build, review CLI, local server |
| `worker/` | Cloudflare Worker: sign-in, sessions, account admin, serving the embedded app |
| `migrations/` | D1 schema for accounts |
| `wrangler.toml` | Worker, domain, database and rate-limit configuration |
| `tests/` | Structural tests (jsdom), Worker tests (Node + SQLite), register audit (Python), phone tests (Playwright) |

Routes all live under `#academy/…` except the header sections (`#practice`, `#terms`, `#toolkit`, `#refs`) and `#review`. Links saved from the earlier build (`#lesson/…`, `#presentation/…`, `#course/…`, `#mission-board`) redirect to their new addresses.

## Editing the source register

`data/source-coverage-register.json` is the single source of truth. After changing it:

```sh
npm run build
```

That regenerates the lazily loaded browser register, the Markdown audit table and the service worker's cache list and version. CI fails if any of them is out of date.

## Content sign-off (SME review)

None of the 651 slide records is fully verified yet. Reviewers can work through them in the app or from the command line.

**In the app:** open `#review` (also linked from **Mission map → Source verification**). Choose a presentation and a status filter, open the source record and teaching section for each page, and tick what you checked against the original slide or IAEA publication: explanation, visual or worked example, practice task, and visual review. Notes and your name are saved with each decision in your browser. When you're done, use **Download updated register (JSON)** or **Download review decisions**.

**Merging the work:**

```sh
node scripts/review.mjs apply review-decisions.json
```

`apply` also accepts a downloaded register. It validates the file, merges it into the master and regenerates every derived file. Two more commands help plan the work:

```sh
node scripts/review.mjs status
```

```sh
node scripts/review.mjs pending d2-monitoring
```

A page counts as verified only when all three checks are ticked and no visual review is pending.

## Tests

```sh
npm install
```

```sh
npm test
```

`npm test` runs five suites:

- `tests/academy.cjs`: the real ES modules in jsdom. Every route renders, legacy data migrates and malformed fields are dropped, progress round-trips through JSON and Markdown, scores add up, search results are categorised, unsafe strings are escaped, clocks stop when you leave their screen, and the generated files and offline cache list are current.
- `tests/worker.test.mjs`: the sign-in Worker against the real migration (Node's SQLite stands in for D1). It covers setup, the gate, forged cookies, generic sign-in errors, cross-site form refusal, rate limiting, forced password change, admin-only screens, session revocation, last-admin protection and security headers.
- `tests/audit.py`: an independent check of the master register's anchors, routes and flags.
- `tests/mobile.spec.cjs`: Playwright at phone size, served over HTTP. It covers touch placement, Thaana input, search, progress export and import across browsers, the offline service worker, dark mode, legacy migration and the sign-off screen, and fails on any console error or sideways scroll.

- `tests/a11y.spec.cjs`: axe-core scans 14 screens (home, sessions, presentations, slide decks including a quick check and a diagram, practice, toolkit, reference, glossary, sign-off) against WCAG 2.2 AA, in light and dark themes, at desktop and phone widths. Serious and critical violations fail the run; lesser ones are printed.

The first time, install the browser with `npx playwright install chromium`.

## CI, deploys and monitoring

Three GitHub Actions workflows live in `.github/workflows/`:

- **`ci.yml`** runs on every pull request and every push to `main`: the build check, then the five suites as separate steps, so a failure names the suite. After a push to `main` it also builds the 31 trainer decks (`.pptx`) and the PDF handouts and attaches them to the run as the `trainer-decks-pptx` and `handouts-pdf` artifacts (kept 30 days).
- **`deploy.yml`** runs when CI passes on `main` (or by hand). It applies D1 migrations, stages the assets, deploys the Worker and checks that the sign-in page answers. It needs two repository secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; without them it warns and deploys nothing. It will not deploy while any issue labelled `security` is open.
- **`monitor.yml`** runs every Monday at 04:17 UTC (or by hand). `scripts/monitor.mjs` checks the live site and sign-in page, confirms the retired GitHub Pages copy returns 404, and tries every IAEA link in the course. A failure opens an issue labelled `monitor`, or comments on the open one. When the checks pass again, it closes that issue. Sites that refuse automated requests (403/429) are listed as unverified, not failed. Run it locally with `npm run monitor`.

## Privacy and storage

Everything is saved under one browser key, `radiological-academy-v1`. Data from the earlier two-app build (`radiological-classroom-v1`) is checked by the same validator as imported files, merged once, and then removed. Progress never leaves the device unless the learner exports it.
