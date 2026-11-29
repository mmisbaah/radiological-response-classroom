// Session presentations: 25-30 slides per session, each explained by Dr Reef.
// Route: #academy/<session-id>/slides/<n>
//
// Laid out like the Instructor Guide's class slides: a navy briefing-screen
// stage with the title on top and Dr Reef's panel inside it, entrance
// animations, then Previous / progress / Next, a tools row (replay, auto-play,
// full screen, presenter view, quick-check score) and numbered thumbnails.

import { main, esc, navButton, pageNav, panel, heading, loadingPanel, updateRegion } from "../dom.js";
import { academy, classroom, save } from "../store.js";
import { phases, sessionHead, sessionKicker } from "./curriculum.js";
import { sessionNumber, phaseOf, PHASES, sessionsInPhase } from "../course.js";
import { loadDeck, deckIfLoaded, deckInfo, isApproved } from "../session-decks.js";
import { reefPanel, GUIDE_NAME } from "../reef.js";
import { speakerNotes, plannedMinutes } from "../speaker-notes.js";
import { lessons } from "../../data/lessons.js";
import { diagramFigure } from "../diagrams.js";
import { lessonDeck, lessonRoute } from "./lessons.js";
import { navigate, viewInterval, clearViewTimer } from "../router.js";

export const slidesRoute = (id, n = 0) => "academy/" + id + "/slides/" + n;
// The ten original workshop lessons use the same renderer as a pseudo-session.
const isLesson = m => m.lesson !== undefined;
const deckRoute = (m, n) => (isLesson(m) ? "academy/slides/" + m.lesson + "/" + n : slidesRoute(m.id, n));
const lessonModule = i => ({ id: "lesson-" + i, lesson: i, title: lessons[i][1], day: lessons[i][0] });
export const hasDeck = id => Boolean(deckInfo(id));
const posKey = id => "deck-pos-" + id;
const answerKey = (id, slideId) => "deck-" + id + "-" + slideId;
export const lastSlide = id => Number(academy.outputs[posKey(id)] ?? 0) || 0;
// Every session opens on its presentation, like the Class tab in the Instructor Guide.
export const sessionStart = id => hasDeck(id) ? slidesRoute(id, lastSlide(id)) : "academy/" + id + "/0";
const pad = n => String(n).padStart(2, "0");

// Presentation state that outlives a single slide render.
const view = { id: null, auto: false, pres: false, presenter: false, t0: 0, ts: 0, shown: -1 };
const PROJECTOR = "epr-projector";
const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("epr-session-deck") : null;
channel?.unref?.(); // never keep a non-browser runtime (tests) alive

// Tabs shared with the five study stages: Slides first, then the stages.
export function stageTabs(m, current, routeFor) {
  const tabs = (hasDeck(m.id) ? [navButton(slidesRoute(m.id, lastSlide(m.id)), "Slides", current === "slides")] : [])
    .concat(phases.map((name, n) => navButton(routeFor(n), name, n === current)));
  return '<div class="mission-stage-tabs">' + pageNav(tabs, "Session sections") + "</div>";
}

// ---------- Slide kinds ----------

const d = i => " d" + Math.min(i, 9);
const WAVES = '<svg class="waves" viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">' +
  '<path class="w2" d="M0 34 Q75 14 150 34 T300 34 T450 34 T600 34 T750 34 T900 34 T1050 34 T1200 34 V70 H0Z"/>' +
  '<path class="w1" d="M0 46 Q50 30 100 46 T200 46 T300 46 T400 46 T500 46 T600 46 T700 46 T800 46 T900 46 T1000 46 T1100 46 T1200 46 V70 H0Z"/></svg>';
const tag = text => '<p class="sl-k a-rise">' + esc(text) + "</p>";
const list = (items, cls = "sl-bul") => '<ol class="' + cls + '">' + items.map((b, i) => '<li class="a-rise' + d(i + 1) + '"><span class="n">' + pad(i + 1) + "</span><span>" + esc(b) + "</span></li>").join("") + "</ol>";
const cards = items => '<div class="sl-cards n' + items.length + '">' + items.map(([h, t], i) => '<div class="a-pop' + d(i + 1) + '"><b>' + esc(h) + "</b><span>" + esc(t) + "</span></div>").join("") + "</div>";

function slideBody(m, s, slides, index) {
  switch (s.k) {
    case "cover":
      return '<div class="sl-cover"><p class="sl-k a-rise">Session ' + sessionNumber(m) + " · " + "Phase " + phaseOf(m).n + " · " + esc(phaseOf(m).name) + '</p><h2 class="sl-big a-rise d1">' + esc(s.t) + '</h2><p class="sl-sub a-rise d2">' + esc(s.sub) + "</p>" + WAVES + "</div>";
    case "divider": {
      const part = slides.slice(0, index + 1).filter(x => x.k === "divider").length;
      return '<div class="sl-div"><span class="sl-num a-pop">' + part + '</span><div><p class="sl-k a-rise d1">Part ' + part + '</p><h2 class="a-rise d2">' + esc(s.t) + '</h2><p class="sl-sub a-rise d3">' + esc(s.sub) + "</p></div>" + WAVES + "</div>";
    }
    case "agenda": case "recap":
      return tag(s.k === "agenda" ? "In this session" : "Key points") + list(s.b);
    case "points":
      return list(s.b);
    case "cards":
      return cards(s.c);
    case "terms":
      return tag("Key terms") + '<dl class="sl-terms">' + s.c.map(([term, meaning], i) => '<div class="a-rise' + d(i + 1) + '"><dt>' + esc(term) + "</dt><dd>" + esc(meaning) + "</dd></div>").join("") + "</dl>";
    case "flow":
      return '<ol class="sl-flow n' + s.s.length + '">' + s.s.map(([h, t], i) => '<li class="a-left' + d(i + 1) + '"><span class="n">' + pad(i + 1) + "</span><b>" + esc(h) + "</b><span>" + esc(t) + "</span></li>").join("") + "</ol>";
    case "compare":
      return '<div class="sl-cmp"><div class="no a-left d1"><b>' + esc(s.l[0]) + "</b><ul>" + s.l[1].map(x => "<li>" + esc(x) + "</li>").join("") +
        '</ul></div><div class="yes a-right d2"><b>' + esc(s.rt[0]) + "</b><ul>" + s.rt[1].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div></div>";
    case "scenario":
      return tag("Scenario · fictional") + '<p class="sl-situ a-rise d1">' + esc(s.text) + '</p><p class="sl-ask a-rise d3"><b>Your call</b> ' + esc(s.ask) + "</p>";
    case "key":
      return tag("Key idea") + '<p class="sl-keybig a-pop d1">' + esc(s.big) + "</p>";
    case "quick": {
      const picked = academy.outputs[answerKey(m.id, s.id)];
      const done = picked !== undefined;
      return '<div class="sl-quick"><h2 class="sl-q' + (done ? "" : " a-rise") + '">' + esc(s.t) + '</h2><div class="sl-opts">' +
        s.o.map((o, i) => '<button data-deck-answer="' + i + '" data-slide-id="' + esc(s.id) + '" class="' + (done ? (i === s.a ? "right" : String(i) === picked ? "wrong" : "dim") : "a-rise" + d(i + 1)) + '"' +
          (done ? " disabled" : "") + '><b aria-hidden="true">' + "ABCD"[i] + "</b>" + esc(o) + "</button>").join("") + "</div>" +
        (done ? '<p class="sl-fb a-pop ' + (String(s.a) === picked ? "ok" : "no") + '" role="status">' + (String(s.a) === picked ? "Correct." : "Not quite. The answer is " + "ABCD"[s.a] + ".") + " " + esc(GUIDE_NAME) + " explains below.</p>" : "") + "</div>";
    }
    case "diagram":
      return '<div class="a-rise d1">' + diagramFigure(s.g, s.cap) + "</div>";
    case "html":
      return '<p class="sl-k a-rise">' + esc(s.kind) + '</p><div class="sl-sheet a-rise d1">' + s.html + "</div>";
    default:
      return "";
  }
}

const answered = (m, s) => s.k === "quick" && academy.outputs[answerKey(m.id, s.id)] !== undefined;

function reefFor(m, s, animate = true) {
  if (s.k === "html" && !s.r) return "";
  if (s.k !== "quick") return reefPanel(GUIDE_NAME + " explains", s.r, s.rem, animate);
  return answered(m, s) ? reefPanel(GUIDE_NAME + " explains", s.why, s.rem, animate) : reefPanel(GUIDE_NAME + "'s hint", s.hint, "", animate);
}

export function quickScore(m, slides) {
  const quick = slides.filter(s => s.k === "quick");
  return { right: quick.filter(s => academy.outputs[answerKey(m.id, s.id)] === String(s.a)).length, total: quick.length };
}

// Dr Reef sits beside the visual on wide stages, except on slides that need the full width.
const sideBySide = s => (s.k === "html" ? !s.wide && Boolean(s.r) : !["cover", "divider", "flow", "diagram"].includes(s.k));

function slideFrame(m, slides, n, { still = false, animate = true } = {}) {
  const s = slides[n];
  const draft = s.d && !isLesson(m) && !isApproved(m.id, s.id);
  const title = s.k === "cover" || s.k === "divider" ? "" : "<h3>" + esc(s.k === "quick" ? "Quick check" : s.t) + "</h3>";
  return '<div class="sl k-' + s.k + (still ? " still" : "") + '" aria-roledescription="slide" aria-label="Slide ' + (n + 1) + " of " + slides.length + '">' +
    '<div class="sl-top"><span class="num">' + pad(n + 1) + " / " + pad(slides.length) + "</span>" + title +
    (draft ? '<span class="sl-draft" title="New teaching content awaiting subject-matter expert review">Draft · pending SME review</span>' : "") + "</div>" +
    '<div class="sl-grid' + (sideBySide(s) ? " side" : "") + '"><div class="sl-body">' + (still ? slideBody(m, s, slides, n).replace(/ id="[^"]*"/g, "") : slideBody(m, s, slides, n)) + "</div>" +
    (still ? "" : '<div id="deck-reef">' + reefFor(m, s, animate) + "</div>") + "</div></div>";
}

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17l-6 3.3 1.3-6.7-5-4.6 6.8-.8z"/></svg>';
const scoreChip = (score, words = "") => score.total ? '<span class="score" title="Quick checks answered correctly">' + STAR + '<b class="deck-score">' + score.right + " / " + score.total + "</b>" + words + "</span>" : "";
const progress = (n, total) => '<span class="prog" aria-hidden="true"><i class="w' + Math.round(((n + 1) / total) * 20) * 5 + '"></i></span>';
const toggle = (attr, label, on) => "<button " + attr + (on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + label + "</button>";

function mainBar(m, slides, n, finish) {
  const end = isLesson(m) ? '<button class="primary" data-route="' + lessonRoute(m.lesson) + '">Back to the lesson</button>' : '<button class="primary" data-route="academy/' + m.id + '/0">Start the briefing</button>';
  return '<div class="deck-bar">' + (n ? navButton(deckRoute(m, n - 1), "Previous") : "<button disabled>Previous</button>") + progress(n, slides.length) +
    (finish ?? "") + (n + 1 < slides.length ? '<button class="primary" data-route="' + deckRoute(m, n + 1) + '">Next</button>' : end) + "</div>";
}

// ---------- Presenter view ----------

const mmss = ms => { const t = Math.max(0, Math.floor(ms / 1000)); return Math.floor(t / 60) + ":" + pad(t % 60); };

function speakerNotesMarkup(m, slides, n) {
  const s = slides[n];
  const notes = speakerNotes(m.id, slides, n, { error: m.error });
  const rows = [];
  if (s.k === "html") {
    return '<p class="pv-plan">About ' + notes.minutes + " min on this slide · " + plannedMinutes(slides) + ' min planned for the lesson</p><dl class="inotes"><div><dt>On the slide</dt><dd>' + esc(notes.say) + "</dd></div>" +
      (s.r ? "<div><dt>" + esc(GUIDE_NAME) + "</dt><dd>" + esc(s.r) + "</dd></div>" : "") + "</dl>";
  }
  // A quick check's answer stays hidden until someone answers on the slide.
  if (s.k === "quick" && !answered(m, s)) rows.push(["", "Say", "Let everyone choose before anyone answers. The answer and explanation appear here once a response is chosen."]);
  else rows.push(["", "Say", notes.say]);
  if (notes.ask) rows.push(["", "Ask the room", notes.ask]);
  if (notes.watch && (s.k !== "quick" || answered(m, s))) rows.push(["warn", "Watch for", notes.watch]);
  else if (s.k === "quick") rows.push(["warn", "If they're stuck", s.hint]);
  if (s.rem) rows.push(["", "Remember", s.rem]);
  return '<p class="pv-plan">About ' + notes.minutes + " min on this slide · " + plannedMinutes(slides) + ' min planned for the session</p><dl class="inotes">' +
    rows.map(([c, k, v]) => '<div class="' + c + '"><dt>' + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>").join("") + "</dl>";
}

function presenterMarkup(m, slides, n) {
  const next = n + 1 < slides.length;
  return '<div class="pv">' +
    '<div class="pv-top"><div class="ttl"><span class="k">Presenter view · slide ' + (n + 1) + " of " + slides.length + "</span><b>" + (isLesson(m) ? "Workshop lesson " + (m.lesson + 1) : "Session " + sessionNumber(m)) + " · " + esc(m.title) + "</b></div>" +
      '<div class="pv-clock"><b id="pv-total">' + mmss(Date.now() - view.t0) + "</b><small>class time</small></div>" +
      '<button data-deck-projector class="primary">Open projector window</button><button data-deck-pvreset>Restart timer</button><button data-deck-presenter class="on" aria-pressed="true">Exit presenter view</button></div>' +
    '<div class="pv-main"><div class="sl-frame" id="deck-slide">' + slideFrame(m, slides, n) + "</div>" +
      '<aside class="pv-side">' +
        '<div class="panel pv-time"><span>On this slide <b id="pv-slide">' + mmss(Date.now() - view.ts) + "</b></span></div>" +
        '<div class="panel sp-notes"><h3>Speaker notes</h3>' + speakerNotesMarkup(m, slides, n) + "</div>" +
        '<div class="panel"><p class="eyebrow">Next</p>' + (next ? '<div class="sl-frame pv-next">' + slideFrame(m, slides, n + 1, { still: true }) + "</div>" : "<p>That's the last slide.</p>") + "</div>" +
        '<p class="pv-help"><b>Open projector window</b>, move it to the projector screen and choose Full screen there. It follows this window, so the class sees the slide and not your notes. Don\'t use this view on a mirrored screen.</p>' +
      "</aside></div>" + mainBar(m, slides, n, scoreChip(quickScore(m, slides))) + "</div>";
}

// ---------- The deck ----------

function renderDeck(m, slides, rawSlide) {
  const n = Math.min(slides.length - 1, Math.max(0, /^\d+$/.test(rawSlide ?? "") ? Number(rawSlide) : 0));
  if (view.id !== m.id) Object.assign(view, { id: m.id, auto: false, presenter: false, shown: -1 });
  if (view.shown !== n) view.ts = Date.now();
  if (n + 1 >= slides.length) view.auto = false;
  view.shown = n;
  if (isLesson(m)) { classroom().positions[m.lesson] = n; classroom().lastDeck = m.lesson; } else academy.outputs[posKey(m.id)] = String(n);
  save();
  const routeFor = stage => "academy/" + m.id + "/" + stage;
  const score = quickScore(m, slides);
  const projector = window.name === PROJECTOR;
  const body = view.presenter ? presenterMarkup(m, slides, n) :
    '<div class="sl-frame" id="deck-slide">' + slideFrame(m, slides, n) + "</div>" +
    mainBar(m, slides, n, view.pres || projector ? scoreChip(score) + toggle("data-deck-fs", view.pres ? "Exit full screen" : "Full screen", view.pres) : "") +
    '<div class="deck-bar deck-tools"><div class="tools"><button data-deck-replay>Replay animation</button>' +
      toggle("data-deck-auto", view.auto ? "Auto-play on" : "Auto-play", view.auto) +
      toggle("data-deck-fs", view.pres ? "Exit full screen" : "Full screen", view.pres) +
      (projector ? "" : "<button data-deck-presenter>Presenter view</button>") + "</div>" +
      scoreChip(score, " quick checks") + '<span class="hint">Arrow keys or swipe to move</span></div>' +
    '<nav class="thumbs" aria-label="Slides">' + slides.map((s, i) => '<button data-route="' + deckRoute(m, i) + '"' + (i === n ? ' aria-current="true"' : "") + ">" + (i + 1) + ". " + esc(s.k === "quick" ? "Quick check" : s.t) + "</button>").join("") + "</nav>";
  const phase = isLesson(m) ? "day" + (String(m.day).match(/\d/)?.[0] ?? "1") : phaseOf(m).id;
  const head = isLesson(m)
    ? sessionHead(esc(m.day) + " · Workshop lesson " + (m.lesson + 1) + " of " + lessons.length + " · Presentation", esc(m.title), lessonRoute(m.lesson))
    : sessionHead(sessionKicker(m) + " · Presentation", esc(m.title), "sessions", stageTabs(m, "slides", routeFor));
  main.innerHTML = '<article class="panel academy-stage session-deck c-' + phase + (view.pres || projector ? " pres" : "") + (view.presenter ? " presenter" : "") + '" data-session-deck="' + esc(m.id) + '" data-base="' + esc(deckRoute(m, "")) + '" data-slide="' + n + '" data-total="' + slides.length + '">' +
    head +
    '<div class="stage-wrap" id="stage-wrap">' + body + "</div></article>";
  main.querySelector('.thumbs [aria-current]')?.scrollIntoView?.({ block: "nearest", inline: "center" });
  if (view.presenter) {
    viewInterval("deck-presenter", tickPresenter, 1000);
    channel?.postMessage({ route: deckRoute(m, n) });
  }
  scheduleAuto(m, slides, n);
}

function tickPresenter() {
  const total = document.querySelector("#pv-total");
  const slide = document.querySelector("#pv-slide");
  if (!total) return clearViewTimer("deck-presenter");
  total.textContent = mmss(Date.now() - view.t0);
  if (slide) slide.textContent = mmss(Date.now() - view.ts);
}

// Auto-play waits long enough to read Dr Reef, and stops at an unanswered quick check or the last slide.
function scheduleAuto(m, slides, n) {
  clearViewTimer("deck-auto");
  if (!view.auto || view.presenter) return;
  const s = slides[n];
  if (n + 1 >= slides.length) { view.auto = false; return; }
  if (s.k === "quick" && !answered(m, s)) return;
  const words = (s.k === "quick" ? s.why : s.k === "html" ? s.say + " " + s.r : s.r).split(/\s+/).length;
  const ms = Math.min(20000, Math.max(7000, 3000 + words * 330));
  viewInterval("deck-auto", () => { clearViewTimer("deck-auto"); if (main.querySelector('[data-session-deck="' + m.id + '"][data-slide="' + n + '"]')) navigate(deckRoute(m, n + 1)); }, ms);
}

// Called by the router for every route that is not a session deck: leave full
// screen and stop auto-play and the presenter view, so none of it lingers.
export function leaveSessionDeck() {
  if (view.pres) setFullScreen(false);
  view.auto = false;
  view.presenter = false;
}

// The original workshop lessons, on the same stage: #academy/slides/<lesson>/<slide>.
export function lessonSlidesView(rawLesson, rawSlide) {
  const i = Math.min(lessons.length - 1, Math.max(0, /^\d+$/.test(rawLesson ?? "") ? Number(rawLesson) : 0));
  return renderDeck(lessonModule(i), lessonDeck(i), rawSlide);
}

export function sessionSlidesView(m, rawSlide) {
  const loaded = deckIfLoaded(m.id);
  if (loaded) return renderDeck(m, loaded, rawSlide);
  if (!hasDeck(m.id)) {
    main.innerHTML = panel(heading("Presentation", esc(m.title), "This session's slides are being written.") + navButton("academy/" + m.id + "/0", "Open the briefing"));
    return undefined;
  }
  const requested = location.hash;
  main.innerHTML = loadingPanel("Loading the presentation…");
  return loadDeck(m.id).then(
    slides => { if (location.hash === requested) renderDeck(m, slides, rawSlide); },
    () => { if (location.hash === requested) main.innerHTML = panel(heading("Presentation", "Not available right now", "Connect once so the classroom can store this presentation for offline use.")); }
  );
}

// ---------- Presentations index: every session's deck, by phase ----------

export function presentationsView(lessonCount = 0) {
  const all = PHASES.flatMap(p => sessionsInPhase(p));
  const slides = all.reduce((n, m) => n + (deckInfo(m.id)?.slides ?? 0), 0);
  const card = m => {
    const info = deckInfo(m.id);
    const at = lastSlide(m.id);
    return '<article class="mod-card" data-presentation="' + esc(m.id) + '"><div class="meta"><span>Session ' + sessionNumber(m) + " · " + esc(phaseOf(m).name) + "</span></div>" +
      "<h3>" + esc(m.title) + "</h3>" +
      (info ? '<p class="act">' + info.slides + " slides with " + GUIDE_NAME + (info.quick ? " · " + info.quick + " quick checks" : "") + (info.drafts ? " · " + info.drafts + " draft slides pending SME review" : "") + "</p>" +
        '<div class="acts"><button class="primary" data-route="' + slidesRoute(m.id, 0) + '">Present</button>' + (at ? '<button data-route="' + slidesRoute(m.id, at) + '">Resume at slide ' + (at + 1) + "</button>" : "") + "</div>"
        : '<p class="act muted">Presentation being written.</p>') + "</article>";
  };
  main.innerHTML = '<header class="page-head"><p class="eyebrow">' + all.length + " presentations · " + slides + " slides</p><h1>Presentations</h1>" +
    "<p>Every session opens with a presentation of 25 to 30 slides. " + GUIDE_NAME + ", a fictional radiation-protection specialist, explains each slide, gives hints on quick checks and explains the answers. Use Full screen to teach from it, or Presenter view for speaker notes and a projector window.</p></header>" +
    PHASES.map(p => '<section class="mod-list"><div class="phase-sec c-' + p.id + '"><h2>' + p.n + " · " + esc(p.name === p.short ? p.name : p.name + " · " + p.short) + "</h2></div>" +
      '<div class="mod-grid">' + sessionsInPhase(p).map(card).join("") + "</div></section>").join("") +
    (lessonCount ? '<section class="mod-list"><div class="phase-sec"><h2>Original workshop lessons</h2><p>The ' + lessonCount + " shorter lesson decks from the workshop, on the same stage, each ending in a three-question mastery challenge.</p></div>" +
      '<div class="mod-grid">' + lessons.map(([day, title, description], i) => {
        const deck = lessonDeck(i);
        const at = classroom().positions[i];
        return '<article class="mod-card" data-lesson-deck="' + i + '"><div class="meta"><span>' + esc(day) + " · Lesson " + (i + 1) + "</span></div><h3>" + esc(title) + '</h3><p class="act">' + deck.length + " slides · " + esc(String(description).split(/(?<=\.)\s/)[0]) + "</p>" +
          '<div class="acts"><button class="primary" data-route="academy/slides/' + i + '/0">Present</button>' + (at ? '<button data-route="academy/slides/' + i + "/" + at + '">Resume at slide ' + (at + 1) + "</button>" : "") +
          navButton("academy/lessons/0", "Lesson pages") + "</div></article>";
      }).join("") + "</div></section>" : "");
}

// ---------- Events ----------

function currentDeck(findModule) {
  const deck = main.querySelector("[data-session-deck]");
  if (!deck) return null;
  const lesson = deck.dataset.sessionDeck.match(/^lesson-(\d+)$/);
  const m = lesson ? lessonModule(Number(lesson[1])) : findModule(deck.dataset.sessionDeck);
  const slides = m && (lesson ? lessonDeck(m.lesson) : deckIfLoaded(m.id));
  return slides ? { deck, m, slides, n: Number(deck.dataset.slide) } : null;
}

function move(delta) {
  const deck = main.querySelector("[data-session-deck]");
  if (!deck) return false;
  const target = Number(deck.dataset.slide) + delta;
  if (target < 0 || target >= Number(deck.dataset.total)) return false;
  navigate(deck.dataset.base + target);
  return true;
}

function setFullScreen(on) {
  view.pres = on;
  try {
    if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.()?.catch?.(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => {});
  } catch { /* the in-page mode fills the window either way */ }
}

export function bindSlides(findModule) {
  const rerender = () => { const c = currentDeck(findModule); if (c) renderDeck(c.m, c.slides, String(c.n)); };
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || !main.contains(b)) return;
    const c = currentDeck(findModule);
    if (!c) return;
    const { m, slides, n } = c;
    if (b.dataset.deckAnswer !== undefined) {
      academy.outputs[answerKey(m.id, b.dataset.slideId)] = b.dataset.deckAnswer;
      save();
      updateRegion("#deck-slide", slideFrame(m, slides, n, { animate: false }));
      const score = quickScore(m, slides);
      document.querySelectorAll(".deck-score").forEach(el => (el.textContent = score.right + " / " + score.total));
      if (view.presenter) updateRegion(".sp-notes", '<h3>Speaker notes</h3>' + speakerNotesMarkup(m, slides, n));
      document.querySelector("#deck-reef .reef-text")?.setAttribute("tabindex", "-1");
      document.querySelector("#deck-reef .reef-text")?.focus({ preventScroll: true });
      scheduleAuto(m, slides, n);
    } else if (b.hasAttribute("data-deck-replay")) {
      updateRegion("#deck-slide", slideFrame(m, slides, n));
    } else if (b.hasAttribute("data-deck-auto")) {
      view.auto = !view.auto;
      rerender();
    } else if (b.hasAttribute("data-deck-fs")) {
      setFullScreen(!view.pres);
      rerender();
    } else if (b.hasAttribute("data-deck-presenter")) {
      view.presenter = !view.presenter;
      view.auto = false;
      if (view.presenter) { setFullScreen(false); view.t0 = view.ts = Date.now(); }
      rerender();
    } else if (b.hasAttribute("data-deck-pvreset")) {
      view.t0 = view.ts = Date.now();
      tickPresenter();
    } else if (b.hasAttribute("data-deck-projector")) {
      window.open(location.href.split("#")[0] + "#" + deckRoute(m, n), PROJECTOR);
    }
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && view.pres) { view.pres = false; rerender(); }
  });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (!main.querySelector("[data-session-deck]")) return;
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && move(e.key === "ArrowLeft" ? -1 : 1)) e.preventDefault();
    else if (e.key === "f" || e.key === "F") { setFullScreen(!view.pres); rerender(); }
    else if (e.key === "Escape" && view.pres) { setFullScreen(false); rerender(); }
  });
  // A projector window follows the presenter view in another window.
  channel?.addEventListener("message", ({ data }) => {
    if (window.name !== PROJECTOR || view.presenter || typeof data?.route !== "string" || !/^academy\/[a-z0-9-]+\/(slides\/)?[a-z0-9]+(\/\d+)?$/.test(data.route)) return;
    navigate(data.route);
  });
  let start = null;
  main.addEventListener("touchstart", e => {
    start = e.touches.length === 1 && e.target.closest("[data-session-deck] .sl-frame") && !e.target.closest("button,a") ? e.touches[0] : null;
  }, { passive: true });
  main.addEventListener("touchend", e => {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.clientX;
    const dy = t.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx > 0 ? -1 : 1);
  }, { passive: true });
}
