# Radiological Response Classroom

A static multi-file classroom. Open index.html directly or serve the repository root over HTTP. No backend, sign-in, or ChatGPT hosting is required. Progress stays in your browser; use **Progress and notes** to export it before moving to another browser or URL.

## Run locally

From the repository root, run:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/.

## Source layout

- **index.html** loads the classroom.
- **classroom.css** holds the responsive styles.
- **JavaScript files** holds the slide viewer, learning paths, workshop curriculum, simulations, readiness checks and application startup.
- **source-register.js** holds the browser-ready source index.
- **Source coverage register files** holds the review register and verification status for each source page.
- **Test files** holds app regression checks and a Playwright mobile workflow.

## Checks

```sh
node academy.cjs
python audit.py
```

To run the mobile workflow where Playwright is available:

```sh
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test mobile.spec.cjs
```

## GitHub Pages

Use Settings → Pages → Deploy from a branch. Select the publishing branch and **/ (root)**. The repository uses relative URLs for application assets and hash routes for lessons, so it also runs under a project site subpath.

The register distinguishes indexed pages, links to related instruction, and verified instructional coverage. Pending flags require source review before they are cleared.
