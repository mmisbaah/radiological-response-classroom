// Offline support for the Radiological Response Classroom.
//
// The block between the BUILD markers is written by scripts/build-sw.mjs.
// VERSION is a hash of every cached file, so any content change installs a
// fresh cache and old ones are removed on activation.

// BUILD:START
const VERSION = "ee7d89b7b376";
const PRECACHE = [
  "./",
  "css/classroom.css",
  "css/fonts.css",
  "data/curriculum.js",
  "data/decks.js",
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
  "src/app.js",
  "src/course.js",
  "src/dom.js",
  "src/main.js",
  "src/reef.js",
  "src/register.js",
  "src/review-core.js",
  "src/router.js",
  "src/session-decks.js",
  "src/slide-ids.js",
  "src/store.js",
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
const ON_DEMAND = ["data/source-register.js","data/source-coverage-register.json","data/session-decks/atoms.js"];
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
const NEVER_CACHE = /^(login|logout|setup|account|admin|auth)(\/|$)/;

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
