// Structural tests for the classroom's ES modules, run in jsdom.
//
// These check behaviour and invariants (every route renders, scores add up,
// progress round-trips, migration drops bad data, timers stop, search results
// are categorised, nothing unescaped reaches the page) rather than exact copy,
// so ordinary content edits do not break them.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL, fileURLToPath } = require("node:url");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const mod = file => import(pathToFileURL(path.join(root, file)).href);

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (error) {
    console.error("  ✗ " + name + "\n" + (error.stack ?? error));
    process.exitCode = 1;
  }
}

// ---------- A browser-like global environment ----------

const LEGACY = "radiological-classroom-v1";
const STORE = "radiological-academy-v1";
const dom = new JSDOM(read("index.html").replace(/<script[\s\S]*?<\/script>/g, ""), { url: "http://localhost/", pretendToBeVisual: true });
const { window } = dom;
const expose = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
for (const name of ["window", "document", "location", "history", "localStorage", "HTMLElement", "Event", "CustomEvent", "requestAnimationFrame", "getComputedStyle"]) {
  expose(name, name === "window" ? window : window[name]);
}
expose("navigator", window.navigator);
expose("CSS", { escape: value => String(value).replace(/["\\]/g, "\\$&") });
window.CSS = globalThis.CSS;
window.matchMedia = () => ({ matches: false, addEventListener() {} });
window.scrollTo = () => {};
window.confirm = () => true;
window.HTMLElement.prototype.scrollIntoView = function () {};
const downloads = [];
URL.createObjectURL = blob => { downloads.push(blob); return "blob:test"; };
URL.revokeObjectURL = () => {};
window.HTMLAnchorElement.prototype.click = function () {};
expose("fetch", async url => {
  const file = fileURLToPath(String(url));
  return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, "utf8")) };
});

// Legacy data saved by the earlier two-app build: some valid, some corrupt.
localStorage.setItem(LEGACY, JSON.stringify({
  done: { 0: true, 1: "yes", 99: true },
  board: { "0-facts": "Gate reading confirmed", "bad key!": "x", "0-gaps": "y".repeat(25000) },
  positions: { 2: 5, 3: -1 },
  assessment: { 0: { 0: 1, 1: 2 }, 1: { 5: 1 } },
  exercise: { controlled: true, released: 9, minutes: 10, due: 1 },
  lastDeck: 4,
  current: 7
}));

(async () => {
  const store = await mod("src/store.js");
  const { start } = await mod("src/app.js");
  const router = await mod("src/router.js");
  const { activeTimers } = router;
  const { modules, rubricScore, rubric } = await mod("src/views/curriculum.js");
  const { searchAcademy, typeLabels, fullIndex, passedReadiness } = await mod("src/views/academy.js");
  const { lessonSlides, assessment } = await mod("src/views/lessons.js");
  const { sourceLink, termRows } = await mod("src/views/reference.js");
  const { gameState, saveGame } = await mod("src/views/simulations.js");
  const { progressSummary, starsForScore } = await mod("src/views/home.js");
  const { hasDeck } = await mod("src/views/slides.js");
  const { deckInfo, loadDeck } = await mod("src/session-decks.js");
  const review = await mod("src/review-core.js");
  const { esc, safeUrl } = await mod("src/dom.js");
  const { loadRegister } = await mod("src/register.js");
  const { lessons, courseGroups } = await mod("data/lessons.js");
  const { toolkit, guidePages } = await mod("data/toolkit.js");
  const { readinessItems, games } = await mod("data/simulations.js");
  const { decks, moduleOrder, totalPages } = await mod("data/decks.js");
  const { terms } = await mod("data/glossary.js");

  start({ initialRoute: false });
  const main = document.querySelector("#main");
  const go = async hashPath => {
    history.replaceState(null, "", "#" + hashPath);
    await router.route(false);
    return main.innerHTML;
  };
  const click = el => { assert.ok(el, "element to click exists"); el.click(); };
  const change = (el, value) => {
    if (typeof value === "boolean") el.checked = value; else el.value = value;
    el.dispatchEvent(new window.Event("change", { bubbles: true }));
  };

  console.log("Storage and migration");

  await test("legacy data is validated, merged into the single store and the legacy key removed", () => {
    const c = store.academy.classroom;
    assert.deepEqual(c.done, { 0: true });
    assert.deepEqual(c.board, { "0-facts": "Gate reading confirmed" });
    assert.deepEqual(c.positions, { 2: 5 });
    assert.deepEqual(c.assessment, { 0: { 0: 1, 1: 2 } });
    assert.deepEqual(c.exercise, {});
    assert.equal(c.lastDeck, 4);
    assert.equal(localStorage.getItem(LEGACY), null);
    assert.ok(JSON.parse(localStorage.getItem(STORE)).classroom.board["0-facts"]);
  });

  await test("normalizeAcademy rejects non-objects and drops malformed fields", () => {
    for (const bad of [null, [], "x", 3]) assert.throws(() => store.normalizeAcademy(bad));
    const n = store.normalizeAcademy({
      position: "academy/atoms/9", notes: { ok: "fine", "Bad Key": "x", long: "z".repeat(20001) },
      scores: { a: 11, b: -1, c: 7, d: 2.5 }, progress: { atoms: 4, units: 5 }, deep: "yes",
      prefs: { theme: "neon", reviewer: "A. Reviewer" }, review: { "d1-orientation-p1": { explanationVerified: "true" } }
    });
    assert.equal(n.position, null);
    assert.deepEqual(n.notes, { ok: "fine" });
    assert.deepEqual(n.scores, { c: 7 });
    assert.deepEqual(n.progress, { atoms: 4 });
    assert.equal(n.deep, false);
    assert.equal(n.prefs.theme, "system");
    assert.equal(n.prefs.reviewer, "A. Reviewer");
    assert.deepEqual(n.review, {});
  });

  await test("export → import round-trips in JSON and Markdown", () => {
    store.academy.notes.atoms = "My notes ``` with fences";
    store.academy.outputs.atoms = "ދިވެހި output";
    store.academy.scores.atoms = 8;
    for (const text of [store.exportPack(), store.exportMarkdown()]) {
      const back = store.parsePack(text);
      assert.equal(back.notes.atoms, store.academy.notes.atoms);
      assert.equal(back.outputs.atoms, "ދިވެހި output");
      assert.equal(back.scores.atoms, 8);
      assert.deepEqual(back.classroom, store.academy.classroom);
    }
  });

  await test("files from the earlier build (format 1 with legacy data) still import", () => {
    const back = store.parsePack(JSON.stringify({ format: 1, academy: { notes: { units: "n" } }, legacy: { board: { "1-coord": "map" }, done: { 2: true } } }));
    assert.equal(back.notes.units, "n");
    assert.deepEqual(back.classroom.board, { "1-coord": "map" });
    assert.deepEqual(back.classroom.done, { 2: true });
    assert.throws(() => store.parsePack("{}"));
    assert.throws(() => store.parsePack(JSON.stringify({ format: 9, academy: {} })));
    assert.throws(() => store.checkedSolo('{"stage":99}'));
    assert.throws(() => store.checkedSolo("not json"));
  });

  console.log("Scoring");

  await test("rubric score is the sum of valid criterion scores, capped at 10", () => {
    assert.equal(rubric.length, 5);
    assert.equal(rubricScore([2, 2, 2, 2, 2]), 10);
    assert.equal(rubricScore([0, 0, 0, 0, 0]), 0);
    const values = [2, 1, 0, 2, 1];
    assert.equal(rubricScore(values), values.reduce((a, b) => a + b, 0));
    assert.equal(rubricScore([3, -1, "2", null, 2]), 2);
  });

  await test("rubric scores map onto 0–3 skill stars monotonically", () => {
    let previous = 0;
    for (let s = 0; s <= 10; s++) {
      const stars = starsForScore(s);
      assert.ok(stars >= previous && stars <= 3);
      previous = stars;
    }
    assert.equal(starsForScore(undefined), 0);
    assert.equal(starsForScore(10), 3);
  });

  await test("every lesson challenge has three questions with a valid answer", () => {
    for (let i = 0; i < lessons.length; i++) {
      const qs = assessment(i);
      assert.equal(qs.length, 3);
      for (const [prompt, options, answer, why] of qs) {
        assert.ok(prompt && options.length === 3 && why.length === 3);
        assert.ok(answer >= 0 && answer < options.length);
      }
    }
  });

  console.log("Routes");

  await test("legacy routes redirect into the academy namespace", async () => {
    for (const [from, to] of [["lesson/2/1", "academy/lesson/2/1"], ["presentation/3/4", "academy/slides/3/4"], ["course/2", "academy/lessons/2"]]) {
      await go(from);
      assert.equal(location.hash, "#" + to);
      assert.ok(main.children.length > 0);
    }
    await go("mission-board");
    assert.equal(location.hash, "");
    assert.ok(main.querySelector(".hero"));
  });

  await test("home is a course launchpad: phase strip, continue button and the current phase's sessions", async () => {
    await go("");
    const { PHASES, sessionsInPhase } = await mod("src/course.js");
    assert.equal(main.querySelectorAll(".hero .phase-strip button").length, PHASES.length);
    assert.ok(main.querySelector(".quick button.primary[data-route]"));
    assert.ok(main.querySelectorAll(".mod-card[data-session]").length >= 1);
    assert.equal(PHASES.reduce((n, p) => n + sessionsInPhase(p).length, 0), modules().length, "every session belongs to one phase");
    const summary = progressSummary();
    assert.ok(summary.percent >= 0 && summary.percent <= 100);
    assert.equal(summary.byLevel.reduce((n, l) => n + l.total, 0), modules().length);
  });

  await test("sessions are numbered 01–31 and the course plan lists every session and lesson deck", async () => {
    const { sessionNumber, phaseOf } = await mod("src/course.js");
    assert.deepEqual(modules().map(sessionNumber), modules().map((_, i) => String(i + 1).padStart(2, "0")));
    for (const m of modules()) if (m.level === 1) assert.match(phaseOf(m).id, /^day[1-4]$/, m.id);
    await go("sessions");
    assert.equal(main.querySelectorAll(".mod-card[data-session]").length, modules().length);
    await go("plan");
    // Day groupings come from the workshop; the monitoring lesson belongs to both Day 2 and Day 3.
    assert.equal(main.querySelectorAll("td.num").length, modules().length + courseGroups.reduce((n, [, ids]) => n + ids.length, 0));
    await go("sessions#day2");
    assert.ok(main.querySelector("#phase-day2"));
  });

  await test("navigation highlights the right section in the rail and the bottom tabs", async () => {
    for (const [path, section] of [["", "home"], ["sessions", "sessions"], ["plan", "plan"], ["academy/atoms/1", "sessions"], ["academy/slides/0/0", "presentations"], ["presentations", "presentations"], ["academy/atoms/slides/0", "presentations"], ["terms", "reference"], ["practice", "practice"], ["academy/search", "academy/search"]]) {
      await go(path);
      const current = [...document.querySelectorAll("[data-go][aria-current]")].map(b => b.dataset.go);
      assert.ok(current.length >= 1 && current.every(c => c === section), path + " → " + current);
    }
  });

  await test("session screens carry the course header with phase, session number and stage", async () => {
    await go("academy/units/1");
    const head = main.querySelector(".session-head");
    assert.ok(head);
    assert.match(head.querySelector(".k").textContent, /Phase 1 · Foundations · Session \d\d · Learn/);
    assert.ok(head.querySelector('.x[data-route^="sessions"]'));
    await go("academy/game/alert");
    assert.ok(main.querySelector(".session-head .k").textContent.includes("Decision simulation"));
  });

  await test("Workshop modules follow the deck order and every deck has a module", () => {
    const ids = modules().map(m => m.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.deepEqual(modules().filter(m => m.level === 1).map(m => m.id), moduleOrder);
    for (const d of decks) assert.ok(ids.includes(d.module), d.module);
  });

  await test("Workshop missions require the readiness check", async () => {
    await go("academy/monitoring/0");
    assert.ok(main.querySelector("#readiness"));
    readinessItems.forEach((q, i) => (store.academy.outputs["readiness-" + i] = String(q[2])));
    assert.equal(passedReadiness(), true);
  });

  await test("every mission stage renders in concise and deep views", async () => {
    for (const deep of [false, true]) {
      store.academy.deep = deep;
      for (const m of modules()) for (let step = 0; step < 5; step++) {
        await go("academy/" + m.id + "/" + step);
        assert.ok(main.querySelector(".academy-stage"), m.id + "/" + step);
        assert.equal(main.querySelectorAll(".mission-stage-tabs button").length, hasDeck(m.id) ? 6 : 5);
      }
    }
    store.academy.deep = false;
  });

  console.log("Session presentations");

  await test("every session presentation passes the deck rules", async () => {
    const decksMod = await mod("scripts/build-session-decks.mjs");
    const all = await decksMod.readDecks();
    assert.deepEqual(decksMod.validateDecks(all), []);
    for (const m of modules()) {
      assert.ok(hasDeck(m.id), "deck for " + m.id);
      const info = deckInfo(m.id);
      assert.ok(info.slides >= 25 && info.slides <= 30, m.id + " has " + info.slides + " slides");
    }
  });

  await test("every slide renders with Dr Reef, a footer and a draft badge where new", async () => {
    for (const m of modules()) {
      const slides = await loadDeck(m.id);
      for (let n = 0; n < slides.length; n++) {
        await go("academy/" + m.id + "/slides/" + n);
        const deck = main.querySelector("[data-session-deck]");
        assert.ok(deck, m.id + "/" + n);
        assert.equal(Number(deck.dataset.slide), n);
        assert.equal(Number(deck.dataset.total), slides.length);
        assert.ok(main.querySelector("#deck-reef .reef .reef-text").textContent.trim().length > 20, m.id + "/" + n + " guide text");
        assert.equal(Boolean(main.querySelector(".sl-draft")), Boolean(slides[n].d), m.id + "/" + n + " draft badge");
        assert.equal(main.querySelectorAll(".mission-stage-tabs button").length, 6);
      }
    }
    await go("academy/units/slides/999");
    assert.equal(Number(main.querySelector("[data-session-deck]").dataset.slide), (await loadDeck("units")).length - 1, "out-of-range slide clamps");
  });

  await test("every session opens on its presentation, and the Presentations page lists all of them", async () => {
    await go("presentations");
    const cards = main.querySelectorAll("[data-presentation]");
    assert.equal(cards.length, modules().length);
    for (const c of cards) assert.equal(c.querySelector(".primary").dataset.route, "academy/" + c.dataset.presentation + "/slides/0");
    assert.equal(main.querySelectorAll("[data-lesson-deck]").length, lessons.length, "the original workshop lessons are listed too");
    assert.equal(document.querySelector('[data-go="presentations"] .count').textContent, String(modules().length));
    const first = modules()[0].id;
    delete store.academy.progress[first];
    await go("sessions");
    assert.match(main.querySelector('[data-session="' + first + '"] .primary').dataset.route, new RegExp("^academy/" + first + "/slides/"));
    await go("academy/game/alert");
    assert.ok(main.querySelector('.mission-stage-tabs [data-route^="academy/activation/slides/"]'), "simulations carry the Slides tab");
  });

  await test("quick checks swap the hint for the explanation and update the score", async () => {
    const id = modules()[0].id;
    const slides = await loadDeck(id);
    const n = slides.findIndex(s => s.k === "quick");
    const q = slides[n];
    delete store.academy.outputs["deck-" + id + "-" + q.id];
    await go("academy/" + id + "/slides/" + n);
    assert.equal(main.querySelector("#deck-reef .reef-text").textContent, q.hint);
    click(main.querySelector('[data-deck-answer="' + q.a + '"]'));
    assert.equal(store.academy.outputs["deck-" + id + "-" + q.id], String(q.a));
    assert.equal(main.querySelector("#deck-reef .reef-text").textContent, q.why);
    assert.ok(main.querySelector(".sl-fb.ok"));
    assert.ok(main.querySelector(".deck-score").textContent.startsWith("1 /"));
    assert.equal(store.academy.outputs["deck-pos-" + id], String(n));
  });

  await test("slides keep Dr Reef inside the stage, with the guide's controls and numbered thumbnails", async () => {
    const id = modules()[0].id;
    const slides = await loadDeck(id);
    await go("academy/" + id + "/slides/0");
    assert.ok(main.querySelector(".sl #deck-reef .reef .reef-h svg"), "guide panel inside the stage");
    assert.ok(main.querySelector(".sl-cover .waves"), "cover wave art");
    assert.ok(main.querySelector(".sl-cover .a-rise.d1"), "entrance animation");
    const tools = [...main.querySelectorAll(".deck-tools .tools button")].map(b => b.textContent);
    assert.deepEqual(tools, ["Replay animation", "Auto-play", "Full screen", "Presenter view"]);
    assert.ok(main.querySelector(".deck-tools .score").textContent.includes("quick checks"));
    assert.equal(main.querySelector(".thumbs [aria-current]").textContent, "1. " + slides[0].t);
    const n = slides.findIndex(s => s.k === "points");
    await go("academy/" + id + "/slides/" + n);
    assert.equal(main.querySelector(".sl-top h3").textContent, slides[n].t);
    assert.ok(main.querySelector(".sl-grid.side"), "Dr Reef beside the visual on content slides");

    click(main.querySelector("[data-deck-replay]"));
    assert.ok(main.querySelector("#deck-slide .reef"));
    click(main.querySelector("[data-deck-auto]"));
    assert.equal(main.querySelector("[data-deck-auto]").getAttribute("aria-pressed"), "true");
    assert.ok(activeTimers().includes("deck-auto"), "auto-play schedules the next slide");
    click(main.querySelector("[data-deck-auto]"));
    assert.ok(!activeTimers().includes("deck-auto"));

    click(main.querySelector("[data-deck-fs]"));
    assert.ok(main.querySelector(".session-deck.pres"), "full screen fills the window");
    click(main.querySelector("[data-deck-fs]"));
    assert.ok(!main.querySelector(".session-deck.pres"));
    click(main.querySelector("[data-deck-fs]"));
    click(main.querySelector("[data-deck-auto]"));
    await go("academy/" + id + "/0");
    await go("academy/" + id + "/slides/" + n);
    assert.ok(!main.querySelector(".session-deck.pres"), "leaving the deck leaves full screen");
    assert.equal(main.querySelector("[data-deck-auto]").getAttribute("aria-pressed"), "false", "and stops auto-play");
    await go("academy/" + id + "/slides/" + (slides.length - 1));
    assert.equal(main.querySelector("[data-deck-auto]").getAttribute("aria-pressed"), "false");
    await go("academy/" + id + "/slides/" + n);

    click(main.querySelector("[data-deck-presenter]"));
    assert.ok(main.querySelector(".pv .sp-notes .inotes"), "speaker notes");
    assert.ok(main.querySelector(".pv-next .sl.still"), "next slide preview");
    const { speakerNotes: notesFor } = await mod("src/speaker-notes.js");
    assert.equal(main.querySelector(".sp-notes dd").textContent, notesFor(id, slides, n, { error: modules()[0].error }).say);
    assert.match(main.querySelector(".sp-notes .pv-plan").textContent, /min planned for the session/);
    assert.ok(activeTimers().includes("deck-presenter"));
    click(main.querySelector("[data-deck-presenter]"));
    assert.ok(!main.querySelector(".pv"));
  });

  await test("slide review lists draft slides and records approvals as deck decisions", async () => {
    const id = modules().find(m => deckInfo(m.id).drafts).id;
    await go("review/slides/" + id);
    await new Promise(r => setTimeout(r, 0));
    const boxes = main.querySelectorAll("[data-slide-approve]");
    assert.equal(boxes.length, deckInfo(id).drafts);
    change(boxes[0], true);
    const key = boxes[0].dataset.slideApprove;
    assert.ok(key.startsWith("deck-" + id + "--"));
    assert.equal(store.academy.review[key].approved, true);
    delete store.academy.review[key];
  });

  await test("learn stages carry all four source layers", async () => {
    for (const m of modules()) {
      const html = await go("academy/" + m.id + "/1");
      for (const layer of ["Official IAEA Source", "Workshop Interpretation", "Fictional Scenario Assumption", "Maldives Local Application"]) assert.ok(html.includes(layer), m.id + " " + layer);
    }
  });

  await test("every workshop lesson page, slide and day list renders", async () => {
    for (let g = 0; g < courseGroups.length; g++) {
      await go("academy/lessons/" + g);
      assert.equal(main.querySelectorAll(".grid .panel").length, courseGroups[g][1].length);
    }
    for (let i = 0; i < lessons.length; i++) {
      for (let s = 0; s <= lessons[i][3].length + 1; s++) {
        await go("academy/lesson/" + i + "/" + s);
        assert.ok(main.querySelectorAll(".panel").length >= 2);
      }
      const slides = lessonSlides(i);
      for (let n = 0; n < slides.length; n++) {
        await go("academy/slides/" + i + "/" + n);
        const deck = main.querySelector('[data-session-deck="lesson-' + i + '"]');
        assert.equal(Number(deck.dataset.slide), n);
        assert.equal(Number(deck.dataset.total), slides.length);
      }
    }
  });

  await test("toolkit guides, glossary, sources and tabletop screens render", async () => {
    for (const [id] of toolkit) {
      for (let n = 0; n < guidePages[id].length; n++) assert.ok((await go("toolkit/" + id + "/" + n)).includes("Guide navigation"));
      await go("toolkit/" + id + "/summary");
    }
    await go("toolkit");
    assert.equal(main.querySelectorAll(".guide-index li").length, toolkit.length);
    await go("toolkit/check");
    await go("terms");
    assert.equal(main.querySelectorAll("#term-list dt").length, Object.keys(terms).length);
    await go("refs");
    assert.ok(main.querySelectorAll("a[href^='https://']").length > 0);
    for (const p of ["practice", "practice/instructor", "practice/report", "practice/preview"]) await go(p);
    for (let s = 0; s < 3; s++) for (let n = 0; n < 6; n++) assert.ok(main.querySelector(".panel") && (await go("practice/" + s + "/" + n)));
  });

  await test("every simulation renders", async () => {
    for (const id of [...Object.keys(games), "meridia"]) {
      await go("academy/game/" + id);
      assert.ok(main.querySelector(".academy-stage"), id);
    }
  });

  console.log("Source register");

  const register = await loadRegister();

  await test("the browser register matches the deck summary", () => {
    assert.equal(register.decks.length, decks.length);
    assert.equal(register.decks.reduce((n, d) => n + d.slides.length, 0), totalPages);
    register.decks.forEach((d, i) => assert.equal(d.slides.length, decks[i].pages));
  });

  await test("every source-page record and teaching link resolves to its anchor", async () => {
    store.academy.deep = false;
    const routes = register.decks.flatMap(d => d.slides.flatMap(p => [p.route, p.teachingRoute].filter(Boolean)));
    for (const r of routes) {
      await go(r.slice(1));
      assert.ok(document.getElementById(r.split("/").at(-1)), r);
    }
    store.academy.deep = false;
  });

  await test("the monitoring comparison lists every exact-text match", async () => {
    await go("academy/monitoring/1");
    assert.equal(main.querySelectorAll("details ol li").length >= register.monitoringExactTextMatches.length, true);
    assert.ok(main.textContent.includes(register.monitoringExactTextMatches.length + " exact extracted-text matches"));
  });

  console.log("Search");

  await test("search results are categorised and filters narrow them", async () => {
    const known = new Set([...Object.keys(typeLabels), "Definition", "Slide"]);
    const all = fullIndex(register);
    assert.ok(all.every(r => known.has(r.type) && r.route !== undefined));
    assert.equal(all.filter(r => r.type === "Source page").length, totalPages);
    for (const q of ["OIL", "worker briefing", "5.69", "monitoring"]) {
      const rows = searchAcademy(register, q);
      assert.ok(rows.length > 0, q);
      assert.ok(rows.every(r => known.has(r.type)));
    }
    assert.ok(searchAcademy(register, "OIL").some(r => r.type === "Definition"));
    assert.ok(searchAcademy(register, modules()[3].title).some(r => r.type === "Mission"));
    assert.ok(searchAcademy(register, "", "3").every(r => r.day?.split(" ").includes("3")));
    await go("academy/search");
    const input = main.querySelector("#academy-query");
    input.value = "5.69";
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
    assert.ok(main.querySelectorAll("#academy-results .result-badge").length > 0);
    assert.ok(main.querySelector("#academy-results mark"));
  });

  console.log("Security");

  await test("glossary entries and source links are escaped; unsafe URLs are neutralised", async () => {
    const link = sourceLink(['<img src=x onerror="alert(1)">', "javascript:alert(1)"]);
    assert.ok(!link.includes("<img"));
    assert.ok(link.includes('href="#"'));
    assert.equal(safeUrl("https://www.iaea.org/x"), "https://www.iaea.org/x");
    assert.equal(esc("<a href=\"x\">'&"), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
    terms["<b>Test</b>"] = '<script>alert("x")</script>';
    await go("terms");
    assert.equal(main.querySelector("#term-list script"), null);
    assert.equal(main.querySelector("#term-list b"), null);
    assert.ok(main.querySelector("#term-list").textContent.includes("<b>Test</b>"));
    assert.equal(termRows("<b>test").length, 1);
    delete terms["<b>Test</b>"];
  });

  await test("saved notes are escaped when shown again", async () => {
    store.academy.notes.atoms = "</textarea><img src=x onerror=alert(1)>";
    await go("academy/atoms/0");
    assert.equal(main.querySelector("img[onerror]"), null);
    assert.equal(main.querySelector('[data-academy-note="atoms"]').value, store.academy.notes.atoms);
  });

  console.log("Timers and targeted updates");

  await test("clocks run only on the screens that show them", async () => {
    await go("practice");
    assert.deepEqual(router.activeTimers(), ["tabletop"]);
    await go("terms");
    assert.deepEqual(router.activeTimers(), []);
    saveGame("meridia", { until: Date.now() + 60000 });
    await go("academy/game/meridia");
    assert.ok(router.activeTimers().includes("solo"));
    await go("toolkit");
    assert.deepEqual(router.activeTimers(), []);
    saveGame("meridia", { until: 0 });
  });

  await test("quiz answers, readiness choices and game moves update one region, not the page", async () => {
    await go("academy/lesson/1/" + (lessons[1][3].length + 1));
    const panelBefore = main.firstElementChild;
    const questions = assessment(1);
    questions.forEach(([, , answer], n) => click(main.querySelector('[data-question="' + n + '"][data-option="' + answer + '"]')));
    assert.equal(main.firstElementChild, panelBefore);
    assert.equal(store.academy.classroom.done[1], true);
    assert.ok(main.querySelector("#lesson-assessment .mission-debrief").textContent.includes("3 of 3"));

    store.academy.outputs["readiness-0"] = "1";
    await go("academy/readiness");
    const readinessPanel = main.firstElementChild;
    click(main.querySelector('[data-ready="0"][data-choice="0"]'));
    assert.equal(main.firstElementChild, readinessPanel);
    assert.equal(store.academy.outputs["readiness-0"], "0");

    await go("academy/game/alert");
    const article = main.querySelector("article");
    click(main.querySelector('[data-game="alert"][data-game-question="0"][data-game-option="0"]'));
    assert.equal(main.querySelector("article"), article);
    assert.ok(main.querySelector("#game-play [data-game-question='1']"), "second decision appears");
  });

  await test("decision branches, recovery and site layout behave as designed", async () => {
    await go("academy/game/alert");
    const wrong = games.alert[3][0][2] === 0 ? 1 : 0;
    click(main.querySelector('[data-game-question="0"][data-game-option="' + wrong + '"]'));
    assert.ok(main.querySelector("#game-play").textContent.includes("Changed situation"));
    const secondWrong = games.alert[3][1][2] === 0 ? 1 : 0;
    click(main.querySelector('[data-game-question="1"][data-game-option="' + secondWrong + '"]'));
    assert.ok(main.querySelector("[data-recover]"));
    store.academy.outputs["alert-recovery"] = "Backup confirmed receipt";
    click(main.querySelector("[data-recover]"));
    assert.equal(gameState("alert").recovered, true);

    saveGame("site", { positions: { 0: "West yard", 1: "East road", 2: "Clinic lane" }, blocked: false, solved: false });
    await go("academy/game/site");
    click(main.querySelector("[data-site-commit]"));
    assert.equal(gameState("site").blocked, true);
    saveGame("site", { positions: { 0: "West yard", 1: "South approach", 2: "Clinic lane" } });
    click(main.querySelector("[data-site-commit]"));
    assert.equal(gameState("site").solved, true);
    click(main.querySelector('[data-site-pick="0"]'));
    click(main.querySelector('[data-site-drop="South approach"]'));
    assert.equal(gameState("site").positions[0], "South approach");
  });

  await test("solo MERIDIA commits a decision and carries an unresolved issue forward", async () => {
    saveGame("meridia", { role: "Medical / Reception Lead", stage: 0, until: 0 });
    rubric.forEach((_, i) => (store.academy.outputs["meridia-0-reason-" + i] = "ދިވެހި · evidence " + i));
    await go("academy/game/meridia");
    click(main.querySelector('[data-solo-commit="0"]'));
    assert.ok(gameState("meridia").commit0.includes("ދިވެހި"));
    click(main.querySelector("[data-solo-next]"));
    assert.equal(gameState("meridia").stage, 1);
    assert.ok(main.textContent.includes("Carry-over issue"));
    const restored = store.parsePack(store.exportPack());
    assert.equal(JSON.parse(restored.games.meridia).stage, 1);
  });

  await test("facilitated tabletop releases updates in order and builds the report", async () => {
    await go("practice/instructor");
    main.querySelector("#release-minutes").value = "5";
    click(main.querySelector("[data-timed-exercise]"));
    assert.equal(store.academy.classroom.exercise.released, 0);
    click(main.querySelector('[data-release="1"]'));
    assert.equal(store.academy.classroom.exercise.released, 1);
    await go("practice/2/0");
    assert.ok(main.querySelector("[data-awaiting-release]"));
    await go("practice/0/1");
    const board = main.querySelector('[data-note="0-facts"]');
    board.value = "Updated facts";
    board.dispatchEvent(new window.Event("input", { bubbles: true }));
    assert.equal(store.academy.classroom.board["0-facts"], "Updated facts");
    click(main.querySelector("[data-free-exercise]") ?? (await go("practice/instructor"), main.querySelector("[data-free-exercise]")));
    assert.deepEqual(store.academy.classroom.exercise, {});
  });

  console.log("Content verification");

  await test("the SME review sheet round-trips: quoted cells parse, and Approve/Revise rows become decisions", async () => {
    const { parseCsv, sheetToReviews } = await mod("scripts/review-sheet.mjs");
    const { COLUMNS, toCsv } = await mod("scripts/sme-audit.mjs");
    const csv = toCsv([
      { cells: ["deck-units--when-you-ll-hear-grays", "Units", "Line one,\n\"quoted\"", "VERIFIED", "Approve", "Fine"] },
      { cells: ["d1-orientation-p2", "Orientation", "=SUM(1)", "CHECK", "Revise", "Needs the agenda"] },
      { cells: ["d1-orientation-p3", "Orientation", "x", "CHECK", "", ""] }
    ]);
    const rows = parseCsv(csv);
    assert.deepEqual(rows[0], COLUMNS);
    assert.equal(rows[1][2], "Line one,\n\"quoted\"");
    assert.equal(rows[2][2], "'=SUM(1)", "formula-looking cells are neutralised for spreadsheets");
    const reviews = sheetToReviews(csv, { by: "SME", at: "2026-11-29T00:00:00Z" });
    assert.deepEqual(Object.keys(reviews), ["deck-units--when-you-ll-hear-grays", "d1-orientation-p2"]);
    assert.equal(reviews["deck-units--when-you-ll-hear-grays"].approved, true);
    assert.equal(reviews["d1-orientation-p2"].explanationVerified, false);
    assert.equal(reviews["d1-orientation-p2"].note, "Needs the agenda");
    assert.equal(review.validateDecisions({ format: review.DECISIONS_FORMAT, version: 1, reviews }), reviews);
    assert.throws(() => sheetToReviews(csv.replace(",Approve,", ",Maybe,")), /Approve or Revise/);
  });

  await test("every slide has facilitator notes: what to say, a room question, what to watch for and minutes", async () => {
    const { speakerNotes: notesFor, plannedMinutes } = await mod("src/speaker-notes.js");
    const { facilitator } = await mod("data/facilitator.js");
    for (const m of modules()) {
      assert.ok(facilitator[m.id]?.ask.length >= 3 && facilitator[m.id]?.watch.length >= 3, m.id + " facilitator material");
      const slides = await loadDeck(m.id);
      const total = plannedMinutes(slides);
      assert.ok(total >= 35 && total <= 60, m.id + " planned " + total + " min");
      slides.forEach((s, n) => {
        const notes = notesFor(m.id, slides, n, { error: m.error });
        assert.ok(notes.say.length > 30, m.id + "/" + n + " say");
        assert.ok(notes.minutes > 0);
        if (!["cover", "agenda", "divider"].includes(s.k)) assert.ok(notes.ask.length > 15 && notes.watch.length > 15, m.id + "/" + n + " ask/watch");
        if (s.k === "quick") assert.ok(notes.say.includes(s.o[s.a]) && notes.watch.includes(s.hint));
      });
    }
  });

  await test("the five operational diagrams render as labelled, script-free SVG on their slides", async () => {
    const { DIAGRAMS } = await mod("src/diagrams.js");
    assert.deepEqual(Object.keys(DIAGRAMS).sort(), ["command", "cordons", "decon", "notification", "survey"]);
    const found = [];
    for (const m of modules()) {
      const slides = await loadDeck(m.id);
      for (const [n, s] of slides.entries()) {
        if (s.k !== "diagram") continue;
        found.push(s.g);
        await go("academy/" + m.id + "/slides/" + n);
        const svg = main.querySelector(".sl .dg-figure svg.dg");
        assert.ok(svg, m.id + " diagram");
        assert.equal(svg.getAttribute("role"), "img");
        assert.ok(svg.getAttribute("aria-label").length > 40);
        assert.ok(!svg.querySelector("script, style, foreignObject"));
        assert.ok(svg.querySelectorAll("text").length >= 8, "labelled");
        assert.ok(main.querySelector(".dg-figure figcaption").textContent.length > 40);
      }
    }
    assert.deepEqual(found.sort(), ["command", "cordons", "decon", "notification", "survey"]);
  });

  await test("account sync merges with the account, replaces another person's progress and sends saves", async () => {
    const { mergeAcademy, syncPayload } = await mod("src/progress-sync.js");
    const merged = mergeAcademy({ progress: { atoms: 4 }, outputs: { a: "old" }, sync: { savedAt: 10 } }, { progress: { atoms: 1, decay: 2 }, outputs: { a: "new", b: "x" }, sync: { savedAt: 20 } });
    assert.deepEqual(merged.progress, { atoms: 4, decay: 2 });
    assert.deepEqual(merged.outputs, { a: "new", b: "x" });
    assert.equal(merged.sync.savedAt, 20);
    assert.ok(!("prefs" in syncPayload(merged)), "per-device preferences are not synced");

    const sync = await mod("src/sync.js");
    const slot = document.querySelector("#account-slot");
    const before = slot.innerHTML;
    slot.innerHTML = '<div class="who">Test</div><p id="sync-status"></p>';
    const sent = [];
    const realFetch = globalThis.fetch;
    let server = { userId: 42, rev: 1, savedAt: 5, data: { progress: { "radiation-types": 3 }, outputs: { mine: "account" }, sync: { owner: 42, savedAt: 5 } } };
    globalThis.fetch = async (url, init = {}) => {
      assert.equal(String(url), "api/progress");
      if (init.method === "PUT") {
        const body = JSON.parse(init.body);
        sent.push(body.data);
        const data = mergeAcademy(server.data, body.data);
        server = { ...server, rev: server.rev + 1, data };
        return { ok: true, status: 200, json: async () => server };
      }
      return { ok: true, status: 200, json: async () => server };
    };
    try {
      store.academy.sync.owner = 7; // this browser holds someone else's work
      store.academy.outputs.someoneElse = "private";
      assert.equal(await sync.startSync(), true);
      assert.equal(store.academy.outputs.someoneElse, undefined, "another person's progress is not merged into this account");
      assert.equal(store.academy.outputs.mine, "account");
      assert.equal(store.academy.progress["radiation-types"], 3);
      assert.equal(store.academy.sync.owner, 42);
      assert.match(document.querySelector("#sync-status").textContent, /someone else/);
      store.academy.outputs.later = "typed";
      store.save();
      await sync.flushSync();
      assert.equal(sent.at(-1).outputs.later, "typed", "saves are sent to the account");
      assert.equal(sent.at(-1).sync.owner, 42);
    } finally {
      globalThis.fetch = realFetch;
      slot.innerHTML = before;
    }
  });

  await test("review rules: drafts apply cleanly and verified pages are counted", async () => {
    const master = JSON.parse(read("data/source-coverage-register.json"));
    const before = review.summarize(master);
    assert.equal(before.pages, totalPages);
    const key = "d1-orientation-p1";
    const reviews = { [key]: { explanationVerified: true, visualOrWorkedExampleVerified: true, practiceTaskVerified: true, visualReviewed: true, note: "Checked", by: "SME", at: "2026-11-28T00:00:00Z" } };
    const { register: updated, changed } = review.applyReview(master, reviews);
    assert.equal(changed, 1);
    assert.equal(review.summarize(updated).verified, before.verified + 1);
    const slide = updated.decks[0].slides[0];
    assert.equal(slide.visualOnlyPendingReview, false);
    assert.equal(slide.reviewerNotes, "Checked");
    assert.equal(master.decks[0].slides[0].reviewerNotes, undefined, "master is not mutated");
    assert.throws(() => review.validateDecisions({ format: "rrc-review-decisions", version: 1, reviews: { [key]: { explanationVerified: "yes" } } }));
  });

  await test("the SME sign-off screen records a decision and updates its counts", async () => {
    await go("review/d1-orientation");
    assert.ok(main.querySelector("#review-summary"));
    const box = main.querySelector('[data-review-key="d1-orientation-p2"][data-review-flag="explanationVerified"]');
    assert.ok(box, "a pending page is listed");
    change(box, true);
    await new Promise(r => setTimeout(r, 0));
    assert.equal(store.academy.review["d1-orientation-p2"].explanationVerified, true);
    assert.ok(main.querySelector("#review-summary").textContent.includes("1decisions not yet exported"));
    click(main.querySelector('[data-review-export="decisions"]'));
    assert.ok(downloads.length > 0);
  });

  console.log("Build outputs and offline cache");

  await test("generated register files and sw.js are up to date", async () => {
    const reg = await mod("scripts/build-register.mjs");
    assert.deepEqual(reg.validateRegister(reg.readMaster()), []);
    assert.deepEqual(reg.writeOrCheck(reg.buildRegisterOutputs(), true), []);
    const sw = await mod("scripts/build-sw.mjs");
    const built = sw.buildServiceWorker();
    assert.equal(built.current, built.next, "run npm run build");
  });

  await test("the first load never imports the source register, and the offline cache covers every module", async () => {
    const html = read("index.html");
    const scripts = [...html.matchAll(/<script([^>]*)>/g)].map(m => m[1]);
    assert.deepEqual(scripts.filter(s => s.includes("src=")), [' type="module" src="src/main.js"']);
    const seen = new Set();
    const visit = file => {
      if (seen.has(file)) return;
      seen.add(file);
      const source = read(file);
      for (const [, spec] of source.matchAll(/^\s*import\s[^"']*["']([^"']+)["']/gm)) visit(path.posix.normalize(path.posix.join(path.posix.dirname(file), spec)));
    };
    visit("src/main.js");
    assert.ok(!seen.has("data/source-register.js"), "source register must be lazy");
    const sw = await mod("scripts/build-sw.mjs");
    const precache = sw.precacheList();
    for (const file of seen) assert.ok(precache.includes(file), file + " is precached");
    for (const file of ["index.html", "css/classroom.css", "manifest.webmanifest", "img/icon-192.png"]) assert.ok(precache.includes(file));
    assert.ok(!precache.includes("data/source-register.js"));
    assert.ok(sw.ON_DEMAND.includes("data/source-register.js"));
    const manifest = JSON.parse(read("manifest.webmanifest"));
    assert.ok(manifest.icons.some(i => i.sizes === "512x512") && manifest.start_url === "./");
  });

  await test("theme toggle switches and persists the preference", async () => {
    const { toggleTheme } = await mod("src/theme.js");
    toggleTheme();
    assert.equal(document.documentElement.dataset.theme, "dark");
    assert.equal(JSON.parse(localStorage.getItem(STORE)).prefs.theme, "dark");
    toggleTheme();
    assert.equal(document.documentElement.dataset.theme, "light");
  });

  console.log("\n" + passed + " checks passed" + (process.exitCode ? ", some failed." : "."));
  window.close();
})().catch(error => {
  console.error(error);
  process.exit(1);
});
