// Session presentations: 25-30 slides per session, each explained by Dr Reef.
// Route: #academy/<session-id>/slides/<n>

import { main, esc, navButton, pageNav, panel, heading, loadingPanel, updateRegion } from "../dom.js";
import { academy, save } from "../store.js";
import { phases, sessionHead, sessionKicker } from "./curriculum.js";
import { sessionNumber, phaseOf } from "../course.js";
import { loadDeck, deckIfLoaded, deckInfo, isApproved } from "../session-decks.js";
import { reefPanel, GUIDE_NAME } from "../reef.js";
import { navigate } from "../router.js";

export const slidesRoute = (id, n = 0) => "academy/" + id + "/slides/" + n;
export const hasDeck = id => Boolean(deckInfo(id));
const posKey = id => "deck-pos-" + id;
const answerKey = (id, slideId) => "deck-" + id + "-" + slideId;
export const lastSlide = id => Number(academy.outputs[posKey(id)] ?? 0) || 0;

// Tabs shared with the five study stages: Slides first, then the stages.
export function stageTabs(m, current, routeFor) {
  const tabs = (hasDeck(m.id) ? [navButton(slidesRoute(m.id, lastSlide(m.id)), "Slides", current === "slides")] : [])
    .concat(phases.map((name, n) => navButton(routeFor(n), name, n === current)));
  return '<div class="mission-stage-tabs">' + pageNav(tabs, "Session sections") + "</div>";
}

// ---------- Slide kinds ----------

const list = (items, cls = "sl-bul") => '<ol class="' + cls + '">' + items.map((b, i) => '<li><span class="n">' + String(i + 1).padStart(2, "0") + "</span><span>" + esc(b) + "</span></li>").join("") + "</ol>";
const cards = items => '<div class="sl-cards n' + items.length + '">' + items.map(([h, t]) => "<div><b>" + esc(h) + "</b><span>" + esc(t) + "</span></div>").join("") + "</div>";

function slideBody(m, s, slides, index) {
  switch (s.k) {
    case "cover":
      return '<div class="sl-cover"><p class="sl-k">Session ' + sessionNumber(m) + " · " + esc(m.title) + '</p><h2 class="sl-big">' + esc(s.t) + '</h2><p class="sl-sub">' + esc(s.sub) + '</p><span class="sl-bar"></span></div>';
    case "divider": {
      const part = slides.slice(0, index + 1).filter(x => x.k === "divider").length;
      return '<div class="sl-div"><span class="sl-num">' + part + '</span><div><p class="sl-k">Part ' + part + "</p><h2>" + esc(s.t) + '</h2><p class="sl-sub">' + esc(s.sub) + "</p></div></div>";
    }
    case "agenda": case "points": case "recap":
      return '<p class="sl-k">' + ({ agenda: "In this session", recap: "Key points" }[s.k] ?? "") + "</p><h2>" + esc(s.t) + "</h2>" + list(s.b);
    case "cards":
      return "<h2>" + esc(s.t) + "</h2>" + cards(s.c);
    case "terms":
      return '<p class="sl-k">Key terms</p><h2>' + esc(s.t) + '</h2><dl class="sl-terms">' + s.c.map(([term, meaning]) => "<div><dt>" + esc(term) + "</dt><dd>" + esc(meaning) + "</dd></div>").join("") + "</dl>";
    case "flow":
      return "<h2>" + esc(s.t) + '</h2><ol class="sl-flow">' + s.s.map(([h, t], i) => '<li><span class="n">' + String(i + 1).padStart(2, "0") + "</span><b>" + esc(h) + "</b><span>" + esc(t) + "</span></li>").join("") + "</ol>";
    case "compare":
      return "<h2>" + esc(s.t) + '</h2><div class="sl-cmp"><div class="no"><b>' + esc(s.l[0]) + "</b><ul>" + s.l[1].map(x => "<li>" + esc(x) + "</li>").join("") +
        '</ul></div><div class="yes"><b>' + esc(s.rt[0]) + "</b><ul>" + s.rt[1].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div></div>";
    case "scenario":
      return '<p class="sl-k">Scenario · fictional</p><h2>' + esc(s.t) + '</h2><p class="sl-situ">' + esc(s.text) + '</p><p class="sl-ask"><b>Your call</b> ' + esc(s.ask) + "</p>";
    case "key":
      return '<p class="sl-k">Key idea</p><h2>' + esc(s.t) + '</h2><p class="sl-keybig">' + esc(s.big) + "</p>";
    case "quick": {
      const picked = academy.outputs[answerKey(m.id, s.id)];
      const done = picked !== undefined;
      return '<p class="sl-k">Quick check</p><h2 class="sl-q">' + esc(s.t) + '</h2><div class="sl-opts">' +
        s.o.map((o, i) => '<button data-deck-answer="' + i + '" data-slide-id="' + esc(s.id) + '" class="' + (done ? (i === s.a ? "right" : String(i) === picked ? "wrong" : "dim") : "") + '"' +
          (done ? " disabled" : "") + '><b aria-hidden="true">' + "ABCD"[i] + "</b>" + esc(o) + "</button>").join("") + "</div>" +
        (done ? '<p class="sl-fb ' + (String(s.a) === picked ? "ok" : "no") + '" role="status">' + (String(s.a) === picked ? "Correct." : "Not quite. The answer is " + "ABCD"[s.a] + ".") + " " + esc(GUIDE_NAME) + " explains below.</p>" : "");
    }
    default:
      return "<h2>" + esc(s.t) + "</h2>";
  }
}

function reefFor(m, s) {
  if (s.k !== "quick") return reefPanel(GUIDE_NAME + " explains", s.r, s.rem);
  const done = academy.outputs[answerKey(m.id, s.id)] !== undefined;
  return done ? reefPanel(GUIDE_NAME + " explains", s.why, s.rem) : reefPanel(GUIDE_NAME + "'s hint", s.hint);
}

export function quickScore(m, slides) {
  const quick = slides.filter(s => s.k === "quick");
  return { right: quick.filter(s => academy.outputs[answerKey(m.id, s.id)] === String(s.a)).length, total: quick.length };
}

function slideFrame(m, slides, n) {
  const s = slides[n];
  const draft = s.d && !isApproved(m.id, s.id);
  return '<div class="sl k-' + s.k + '"><div class="sl-body">' + slideBody(m, s, slides, n) + "</div>" +
    '<footer class="sl-foot"><span class="mark"><i></i>EPR classroom</span><span class="sess">Session ' + sessionNumber(m) + " · " + esc(m.title) + "</span>" +
    (draft ? '<span class="sl-draft" title="New teaching content awaiting subject-matter expert review">Draft · pending SME review</span>' : "") +
    '<span class="num">' + String(n + 1).padStart(2, "0") + " / " + slides.length + "</span></footer></div>";
}

function renderDeck(m, slides, rawSlide) {
  const n = Math.min(slides.length - 1, Math.max(0, /^\d+$/.test(rawSlide ?? "") ? Number(rawSlide) : 0));
  academy.outputs[posKey(m.id)] = String(n);
  save();
  const routeFor = stage => "academy/" + m.id + "/" + stage;
  const score = quickScore(m, slides);
  main.innerHTML = '<article class="panel academy-stage session-deck c-' + phaseOf(m).id + '" data-session-deck="' + esc(m.id) + '" data-slide="' + n + '" data-total="' + slides.length + '">' +
    sessionHead(sessionKicker(m) + " · Presentation", esc(m.title), "sessions", stageTabs(m, "slides", routeFor)) +
    '<nav class="thumbs" aria-label="Slides">' + slides.map((s, i) => '<button data-route="' + slidesRoute(m.id, i) + '"' + (i === n ? ' aria-current="true"' : "") + "><b>" + String(i + 1).padStart(2, "0") + "</b> " + esc(s.t) + "</button>").join("") + "</nav>" +
    '<div class="sl-frame" id="deck-slide">' + slideFrame(m, slides, n) + "</div>" +
    '<div class="deck-bar">' + (n ? navButton(slidesRoute(m.id, n - 1), "Previous") : "<button disabled>Previous</button>") +
    '<span class="prog" aria-hidden="true"><i class="w' + Math.round(((n + 1) / slides.length) * 20) * 5 + '"></i></span>' +
    (score.total ? '<span class="score" id="deck-score">★ ' + score.right + " / " + score.total + "</span>" : "") +
    "<button data-fullscreen>Present</button>" +
    (n + 1 < slides.length ? '<button class="primary" data-route="' + slidesRoute(m.id, n + 1) + '">Next</button>' : '<button class="primary" data-route="' + routeFor(0) + '">Start the briefing</button>') + "</div>" +
    '<div id="deck-reef">' + reefFor(m, slides[n]) + "</div></article>";
  main.querySelector('.thumbs [aria-current]')?.scrollIntoView?.({ block: "nearest", inline: "center" });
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

// ---------- Events ----------

function move(delta) {
  const deck = main.querySelector("[data-session-deck]");
  if (!deck) return false;
  const target = Number(deck.dataset.slide) + delta;
  if (target < 0 || target >= Number(deck.dataset.total)) return false;
  navigate(slidesRoute(deck.dataset.sessionDeck, target));
  return true;
}

export function bindSlides(findModule) {
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-deck-answer]");
    if (!b) return;
    const deck = b.closest("[data-session-deck]");
    const m = findModule(deck.dataset.sessionDeck);
    const slides = deckIfLoaded(m.id);
    if (!slides) return;
    academy.outputs[answerKey(m.id, b.dataset.slideId)] = b.dataset.deckAnswer;
    save();
    const n = Number(deck.dataset.slide);
    updateRegion("#deck-slide", slideFrame(m, slides, n));
    updateRegion("#deck-reef", reefFor(m, slides[n]));
    const score = quickScore(m, slides);
    const chip = document.querySelector("#deck-score");
    if (chip) chip.textContent = "★ " + score.right + " / " + score.total;
    document.querySelector("#deck-reef .reef-text")?.setAttribute("tabindex", "-1");
    document.querySelector("#deck-reef .reef-text")?.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest("input,textarea,select,[contenteditable]")) return;
    if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && move(e.key === "ArrowLeft" ? -1 : 1)) e.preventDefault();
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
