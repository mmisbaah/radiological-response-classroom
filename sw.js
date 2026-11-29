// Offline support for the Radiological Response Classroom.
//
// The block between the BUILD markers is written by scripts/build-sw.mjs.
// VERSION is a hash of every cached file, so any content change installs a
// fresh cache and old ones are removed on activation.

// BUILD:START
const VERSION = "9b7124f6ee15";
const PRECACHE = [
  "./",
  "css/classroom.css",
  "css/fonts.css",
  "data/curriculum.js",
  "data/decks.js",
  "data/facilitator.js",
  "data/glossary.js",
  "data/lessons.js",
  "data/presentations.js",
  "data/session-deck-index.js",
  "data/session-deck-reviews.js",
  "data/simulations.js",
  "data/sources.js",
  "data/tabletop.js",
  "data/toolkit.js",
  "data/visuals.js",
  "fonts/barlow-condensed-600.woff2",
  "fonts/barlow-condensed-700.woff2",
  "fonts/ibm-plex-mono-500.woff2",
  "fonts/ibm-plex-sans.woff2",
  "fonts/noto-sans-thaana-thaana-400-normal.woff2",
  "fonts/noto-sans-thaana-thaana-700-normal.woff2",
  "img/icon-192.png",
  "img/icon-512.png",
  "img/icon-maskable-512.png",
  "img/icon.svg",
  "img/lesson-2-photo.jpg",
  "img/lesson-4-photo.jpg",
  "img/lesson-5-photo.jpg",
  "index.html",
  "manifest.webmanifest",
  "src/academy-schema.js",
  "src/app.js",
  "src/course-data.js",
  "src/course.js",
  "src/diagrams.js",
  "src/dom.js",
  "src/main.js",
  "src/progress-sync.js",
  "src/reef.js",
  "src/register.js",
  "src/review-core.js",
  "src/router.js",
  "src/session-decks.js",
  "src/slide-ids.js",
  "src/speaker-notes.js",
  "src/store.js",
  "src/sync.js",
  "src/theme.js",
  "src/views/academy.js",
  "src/views/curriculum.js",
  "src/views/home.js",
  "src/views/lessons.js",
  "src/views/reference.js",
  "src/views/review.js",
  "src/views/simulations.js",
  "src/views/slides.js",
  "src/views/tabletop.js"
];
const ON_DEMAND = ["data/source-register.js","data/source-coverage-register.json","data/session-decks/activation.js","data/session-decks/atoms.js","data/session-decks/communication.js","data/session-decks/contamination.js","data/session-decks/coordination.js","data/session-decks/decay.js","data/session-decks/evaluation.js","data/session-decks/evidence.js","data/session-decks/exercise.js","data/session-decks/exposure.js","data/session-decks/facilities.js","data/session-decks/framework.js","data/session-decks/goals.js","data/session-decks/hazards.js","data/session-decks/integration.js","data/session-decks/interfaces.js","data/session-decks/international.js","data/session-decks/island-brief.js","data/session-decks/meridia.js","data/session-decks/monitoring.js","data/session-decks/orientation.js","data/session-decks/past-emergencies.js","data/session-decks/plans.js","data/session-decks/priorities.js","data/session-decks/radiation-types.js","data/session-decks/reading-context.js","data/session-decks/roles.js","data/session-decks/security.js","data/session-decks/sources.js","data/session-decks/units.js","data/session-decks/workers.js"];
// BUILD:END

const CACHE = "rrc-" + VERSION;
const scopeUrl = path => new URL(path, self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(scopeUrl))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("rrc-") && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
    // Warm the lazily loaded source register in the background so search and
    // the deep reference view also work offline. This happens after the page
    // has loaded, so it never adds to the first-load payload.
    const cache = await caches.open(CACHE);
    for (const path of ON_DEMAND.filter(p => p.endsWith(".js"))) {
      if (!(await cache.match(scopeUrl(path)))) cache.add(scopeUrl(path)).catch(() => {});
    }
  })());
});

// Sign-in and account pages are never cached or served from the cache.
// Sign-in pages, the progress API and the instructor dashboard always go to the network.
const NEVER_CACHE = /^(login|logout|setup|account|admin|auth|api|instructor)(\/|\.csv|$)/;

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const relative = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (NEVER_CACHE.test(relative)) return;

  // Page loads go to the network first, so a signed-out or expired session
  // reaches the sign-in page. Offline, the cached classroom opens instead.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const cached = await (await caches.open(CACHE)).match(scopeUrl("index.html"));
        return cached ?? Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const response = await fetch(request);
    // Cache anything from this site fetched on demand (the source register,
    // the master register for reviewers) for later offline use. Only real
    // files: a sign-in redirect or error is never stored.
    if (response.ok && response.type === "basic" && !response.redirected) cache.put(request, response.clone());
    return response;
  })());
});
