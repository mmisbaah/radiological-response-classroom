// Source verification: the read-only audit, and the subject-matter-expert
// sign-off screen where reviewers record what they checked page by page.

import { main, esc, navButton, pageNav, heading, panel, loadingPanel, updateRegion, setStatus, download } from "../dom.js";
import { academy, save } from "../store.js";
import { loadMasterRegister } from "../register.js";
import { modules } from "./curriculum.js";
import { sessionNumber } from "../course.js";
import { loadDeck, isApproved, reviewKey, deckInfo } from "../session-decks.js";
import { deckIndex } from "../../data/session-deck-index.js";
import { GUIDE_NAME } from "../reef.js";
import { FLAGS, FLAG_LABELS, slideKey, draftFrom, effectiveSlide, statusOf, summarize, applyReview, decisionsFile } from "../review-core.js";

// ---------- Audit (read-only) ----------

export function auditView(register) {
  const pages = register.decks.flatMap(d => d.slides);
  const confirmed = pages.filter(p => p.explanationVerified && p.visualOrWorkedExampleVerified && p.practiceTaskVerified && !p.visualOnlyPendingReview).length;
  main.innerHTML = panel(heading("Source coverage", "Verification audit",
    confirmed + " of " + pages.length + " pages fully verified. " + pages.filter(p => p.visualOnlyPendingReview).length + " visual-review candidates.") +
    pageNav([navButton("review", "Open SME sign-off")], "Verification tools") +
    register.decks.map(d => "<details><summary>" + esc(d.file) + "</summary><ul>" + d.slides.map(p =>
      "<li>" + navButton(p.route.slice(1), p.page + " · " + esc(p.topic)) + " · " + (p.visualOnlyPendingReview ? "Visual review pending" : "Instructional review pending") + "</li>").join("") +
      "</ul></details>").join(""));
}

// ---------- SME sign-off ----------

const filters = { status: "visual", query: "" };
const statusText = { verified: "Verified", draft: "Draft decision", visual: "Visual review pending", unverified: "Unverified" };

function summaryMarkup(register) {
  const t = summarize(register, academy.review);
  return '<div class="review-summary" role="status">' +
    "<span><strong>" + t.verified + " / " + t.pages + "</strong>pages fully verified</span>" +
    "<span><strong>" + t.visualPending + "</strong>visual reviews pending</span>" +
    "<span><strong>" + t.unverified + "</strong>pages still unverified</span>" +
    "<span><strong>" + t.drafts + "</strong>decisions not yet exported</span></div>";
}

function itemMarkup(deck, slide) {
  const key = slideKey(deck, slide);
  const draft = academy.review[key];
  const current = effectiveSlide(slide, draft);
  const values = draft ?? draftFrom(slide);
  const status = statusOf(slide, draft);
  return '<li class="review-item" data-status="' + status + '" data-review-item="' + esc(key) + '">' +
    "<h3>p. " + slide.page + " · " + esc(slide.topic) + ' <span class="status-pill">' + statusText[status] + "</span></h3>" +
    '<p class="muted">' + esc(deck.file) + (slide.elements?.length ? " · " + esc(slide.elements.join("; ")) : "") + "</p>" +
    '<div class="actions">' + navButton(slide.route.slice(1), "Open source record") +
    (slide.teachingRoute ? navButton(slide.teachingRoute.slice(1), "Open teaching section") : "") + "</div>" +
    '<div class="review-flags">' + [...FLAGS, "visualReviewed"].map(flag =>
      '<label><input type="checkbox" data-review-flag="' + flag + '" data-review-key="' + esc(key) + '"' + (values[flag] ? " checked" : "") +
      (flag === "visualReviewed" && slide.visualOnlyPendingReview !== true ? " disabled" : "") + "> " + FLAG_LABELS[flag] + "</label>").join("") + "</div>" +
    '<label class="field">Reviewer notes<textarea dir="auto" data-review-note="' + esc(key) + '">' + esc(draft?.note) + "</textarea></label>" +
    '<p class="muted" data-review-meta>' + (draft?.at ? "Draft saved " + esc(new Date(draft.at).toLocaleString()) + (draft.by ? " by " + esc(draft.by) : "") : current.reviewedAt ? "Last signed off " + esc(current.reviewedAt) : "No decision recorded yet.") + "</p>" +
    "</li>";
}

function matches(deck, slide) {
  const status = statusOf(slide, academy.review[slideKey(deck, slide)]);
  if (filters.status !== "all" && status !== filters.status) return false;
  const q = filters.query.toLowerCase().trim();
  return !q || (slide.topic + " " + deck.file + " " + slide.page).toLowerCase().includes(q);
}

function listMarkup(register, deckId) {
  const decks = deckId === "all" ? register.decks : register.decks.filter(d => d.id === deckId);
  const items = decks.flatMap(deck => deck.slides.filter(slide => matches(deck, slide)).map(slide => itemMarkup(deck, slide)));
  const shown = items.slice(0, 60);
  return "<p>" + items.length + " pages match." + (items.length > shown.length ? " Showing the first 60; narrow the filters to see the rest." : "") + "</p>" +
    '<ol class="review-list">' + shown.join("") + "</ol>";
}

function renderReview(register, rawDeck) {
  const deckId = rawDeck === "all" || register.decks.some(d => d.id === rawDeck) ? rawDeck
    : (register.decks.find(d => d.slides.some(s => s.visualOnlyPendingReview)) ?? register.decks[0]).id;
  main.innerHTML = panel(heading("Content verification", "SME sign-off",
    "Check each workshop page against its source, tick what you verified and add notes. Decisions are saved in this browser until you export them.") + reviewTabs("pages") +
    '<div id="review-summary">' + summaryMarkup(register) + "</div>" +
    '<label class="field">Reviewer name<input type="text" id="review-name" maxlength="120" value="' + esc(academy.prefs.reviewer) + '"></label>' +
    '<div class="actions"><button class="primary" data-review-export="register">Download updated register (JSON)</button>' +
    '<button data-review-export="decisions">Download review decisions</button><button data-review-discard>Discard drafts</button></div>' +
    '<p id="review-status" role="status"></p>' +
    '<details><summary>How sign-off works</summary><ol>' +
    "<li>Open the source record and the teaching section for a page.</li>" +
    "<li>Tick each item only after checking it against the original workshop slide or IAEA publication.</li>" +
    "<li>Download the updated register and replace <code>data/source-coverage-register.json</code>, or run <code>node scripts/review.mjs apply review-decisions.json</code>.</li>" +
    "<li>Run <code>npm run build</code> to regenerate the browser register, the Markdown audit table and the offline cache list.</li></ol></details>") +
    panel('<div class="review-filters">' +
      '<label>Presentation<select id="review-deck"><option value="all"' + (deckId === "all" ? " selected" : "") + ">All presentations</option>" +
      register.decks.map(d => '<option value="' + esc(d.id) + '"' + (d.id === deckId ? " selected" : "") + ">Day " + d.day + " · " + esc(d.file) + "</option>").join("") + "</select></label>" +
      '<label>Status<select id="review-filter">' + [["visual", "Visual review pending"], ["unverified", "Unverified"], ["draft", "Draft decisions"], ["verified", "Verified"], ["all", "All pages"]]
        .map(([value, label]) => '<option value="' + value + '"' + (filters.status === value ? " selected" : "") + ">" + label + "</option>").join("") + "</select></label>" +
      '<label>Find a page<input type="search" id="review-query" value="' + esc(filters.query) + '" placeholder="Topic or page number"></label></div>' +
      '<div id="review-list" data-deck="' + esc(deckId) + '">' + listMarkup(register, deckId) + "</div>");
}

// Reviewers work from the master register (it carries slide elements and
// earlier sign-offs that the lightweight browser register leaves out).
let master = null;
function withMaster(render) {
  if (master) return render(master);
  const requested = location.hash;
  main.innerHTML = loadingPanel("Loading pages for review…");
  return loadMasterRegister().then(
    loaded => { master = loaded; if (location.hash === requested) return render(master); },
    error => {
      if (location.hash === requested) {
        main.innerHTML = panel(heading("Content verification", "Register not available", esc(error.message) +
          " Connect once so the classroom can store the register for offline review."));
      }
    });
}

const reviewTabs = active => '<div class="ref-tabs">' + pageNav([navButton("review", "Workshop pages", active === "pages"),
  navButton("review/slides", "Session slides", active === "slides")], "Review sections") + "</div>";

export function reviewView(rawDeck, sub) {
  if (rawDeck === "slides") return slidesReviewView(sub);
  return withMaster(register => renderReview(register, rawDeck));
}

// ---------- Session slides (draft teaching content) ----------

function slideText(s) {
  const parts = [];
  if (s.sub) parts.push(s.sub);
  if (s.b) parts.push(...s.b.map(x => "• " + x));
  if (s.c) parts.push(...s.c.map(([h, t]) => h + ": " + t));
  if (s.s) parts.push(...s.s.map(([h, t], i) => (i + 1) + ". " + h + ": " + t));
  if (s.l) parts.push(s.l[0] + ": " + s.l[1].join("; "), s.rt[0] + ": " + s.rt[1].join("; "));
  if (s.text) parts.push(s.text, "Ask: " + s.ask);
  if (s.big) parts.push(s.big);
  if (s.o) parts.push(...s.o.map((o, i) => (i === s.a ? "✔ " : "  ") + "ABCD"[i] + ". " + o), "Hint: " + s.hint, "Explanation: " + s.why);
  return parts;
}

function slideSummary() {
  const drafts = Object.values(deckIndex).reduce((n, d) => n + d.drafts, 0);
  const saved = Object.keys(academy.review).filter(k => k.startsWith("deck-")).length;
  return '<div class="review-summary" role="status"><span><strong>' + drafts + "</strong>draft slides awaiting SME approval</span>" +
    "<span><strong>" + Object.values(deckIndex).reduce((n, d) => n + d.slides, 0) + "</strong>slides across " + Object.keys(deckIndex).length + " presentations</span>" +
    "<span><strong>" + saved + "</strong>slide decisions not yet exported</span></div>";
}

function slideItem(sessionId, s, index) {
  const key = reviewKey(sessionId, s.id);
  const decision = academy.review[key];
  const recorded = isApproved(sessionId, s.id);
  const status = decision ? "draft" : recorded ? "verified" : "visual";
  return '<li class="review-item" data-status="' + status + '" data-slide-item="' + esc(key) + '"><h3>Slide ' + (index + 1) + " · " + esc(s.t) + ' <span class="status-pill">' +
    (decision ? (decision.approved ? "Approval saved" : "Not approved") : recorded ? "Approved" : "Draft") + "</span></h3>" +
    '<p class="muted">' + esc(s.k) + "</p><ul>" + slideText(s).map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
    (s.r ? '<p><strong>' + esc(GUIDE_NAME) + ":</strong> " + esc(s.r) + "</p>" : "") +
    '<div class="review-flags"><label><input type="checkbox" data-slide-approve="' + esc(key) + '"' + ((decision ? decision.approved : recorded) ? " checked" : "") +
    "> Checked against the source and approved for learners</label></div>" +
    '<label class="field">Reviewer notes<textarea dir="auto" data-slide-note="' + esc(key) + '">' + esc(decision?.note) + "</textarea></label></li>";
}

function renderSlideReview(sessionId, slides) {
  const sessions = modules().filter(m => deckInfo(m.id));
  const drafts = slides.map((s, i) => [s, i]).filter(([s]) => s.d);
  main.innerHTML = panel(heading("Content verification", "SME sign-off · session slides",
    "New teaching slides written for the session presentations are marked Draft until an expert approves them. Approve each slide after checking it against the workshop deck or IAEA publication it summarises.") +
    reviewTabs("slides") + '<div id="slide-review-summary">' + slideSummary() + "</div>" +
    '<label class="field">Reviewer name<input type="text" id="review-name" maxlength="120" value="' + esc(academy.prefs.reviewer) + '"></label>' +
    '<div class="actions"><button class="primary" data-review-export="decisions">Download review decisions</button></div><p id="review-status" role="status"></p>' +
    '<p class="muted">Merge the file with <code>node scripts/review.mjs apply review-decisions.json</code>, then <code>npm run build</code>. Approved slides lose their Draft badge.</p>') +
    panel('<div class="review-filters"><label>Session<select id="slide-review-session">' + sessions.map(m => '<option value="' + esc(m.id) + '"' + (m.id === sessionId ? " selected" : "") + ">Session " + sessionNumber(m) + " · " + esc(m.title) + " (" + deckInfo(m.id).drafts + " drafts)</option>").join("") + "</select></label></div>" +
      "<p>" + drafts.length + " draft slides in this presentation of " + slides.length + ". Slides without a Draft badge reuse classroom content already in the app.</p>" +
      '<ol class="review-list">' + drafts.map(([s, i]) => slideItem(sessionId, s, i)).join("") + "</ol>");
}

function slidesReviewView(rawSession) {
  const sessions = modules().filter(m => deckInfo(m.id));
  if (!sessions.length) {
    main.innerHTML = panel(heading("Content verification", "No session presentations yet") + reviewTabs("slides"));
    return undefined;
  }
  const chosen = sessions.find(m => m.id === rawSession) ?? sessions.find(m => deckInfo(m.id).drafts) ?? sessions[0];
  const requested = location.hash;
  main.innerHTML = loadingPanel("Loading the presentation…");
  return loadDeck(chosen.id).then(slides => { if (location.hash === requested) renderSlideReview(chosen.id, slides); });
}

function refreshItem(register, key) {
  for (const deck of register.decks) {
    const slide = deck.slides.find(s => slideKey(deck, s) === key);
    if (slide) {
      const item = document.querySelector('[data-review-item="' + CSS.escape(key) + '"]');
      if (item) {
        const focusFlag = document.activeElement?.dataset?.reviewFlag;
        item.outerHTML = itemMarkup(deck, slide);
        if (focusFlag) document.querySelector('[data-review-item="' + CSS.escape(key) + '"] [data-review-flag="' + focusFlag + '"]')?.focus();
      }
      break;
    }
  }
  updateRegion("#review-summary", summaryMarkup(register));
}

function findSlide(register, key) {
  for (const deck of register.decks) for (const slide of deck.slides) if (slideKey(deck, slide) === key) return slide;
  return null;
}

export function bindReview() {
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset?.reviewFlag) {
      withMaster(register => {
        const key = t.dataset.reviewKey;
        const slide = findSlide(register, key);
        if (!slide) return;
        const draft = { ...(academy.review[key] ?? draftFrom(slide)), [t.dataset.reviewFlag]: t.checked, by: academy.prefs.reviewer, at: new Date().toISOString() };
        academy.review[key] = draft;
        save();
        refreshItem(register, key);
      });
    }
    if (t.id === "review-deck") location.hash = "#review/" + t.value;
    if (t.id === "slide-review-session") location.hash = "#review/slides/" + t.value;
    if (t.dataset?.slideApprove) {
      const key = t.dataset.slideApprove;
      academy.review[key] = { ...(academy.review[key] ?? {}), approved: t.checked, by: academy.prefs.reviewer, at: new Date().toISOString() };
      save();
      const item = t.closest("[data-slide-item]");
      item.dataset.status = "draft";
      item.querySelector(".status-pill").textContent = t.checked ? "Approval saved" : "Not approved";
      updateRegion("#slide-review-summary", slideSummary());
    }
    if (t.id === "review-filter") {
      filters.status = t.value;
      withMaster(register => updateRegion("#review-list", listMarkup(register, document.querySelector("#review-list").dataset.deck)));
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "review-name") { academy.prefs.reviewer = t.value.slice(0, 120); save(); }
    if (t.id === "review-query") {
      filters.query = t.value;
      withMaster(register => updateRegion("#review-list", listMarkup(register, document.querySelector("#review-list").dataset.deck)));
    }
    if (t.dataset?.slideNote !== undefined) {
      const key = t.dataset.slideNote;
      const box = document.querySelector('[data-slide-approve="' + CSS.escape(key) + '"]');
      academy.review[key] = { ...(academy.review[key] ?? {}), approved: academy.review[key]?.approved ?? Boolean(box?.checked), note: t.value.slice(0, 4000), by: academy.prefs.reviewer, at: new Date().toISOString() };
      save();
      updateRegion("#slide-review-summary", slideSummary());
    }
    if (t.dataset?.reviewNote !== undefined) {
      withMaster(register => {
        const key = t.dataset.reviewNote;
        const slide = findSlide(register, key);
        if (!slide) return;
        academy.review[key] = { ...(academy.review[key] ?? draftFrom(slide)), note: t.value.slice(0, 4000), by: academy.prefs.reviewer, at: new Date().toISOString() };
        save();
        updateRegion("#review-summary", summaryMarkup(register));
      });
    }
  });

  document.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.reviewExport === "decisions") {
      download("review-decisions.json", JSON.stringify(decisionsFile(academy.review, academy.prefs.reviewer), null, 2), "application/json");
      setStatus("#review-status", Object.keys(academy.review).length + " decisions exported.");
    }
    if (b.dataset.reviewExport === "register") {
      setStatus("#review-status", "Preparing the updated register…");
      try {
        const { register, changed } = applyReview(master ?? (master = await loadMasterRegister()), academy.review);
        download("source-coverage-register.json", JSON.stringify(register, null, 2) + "\n", "application/json");
        setStatus("#review-status", "Updated register downloaded with " + changed + " reviewed pages.");
      } catch (error) {
        setStatus("#review-status", "Export failed: " + error.message);
      }
    }
    if (b.hasAttribute("data-review-discard")) {
      if (!Object.keys(academy.review).length) { setStatus("#review-status", "No drafts to discard."); return; }
      if (!window.confirm("Discard all review decisions saved in this browser?")) return;
      academy.review = {};
      save();
      withMaster(register => renderReview(register, document.querySelector("#review-list")?.dataset.deck));
    }
  });
}
