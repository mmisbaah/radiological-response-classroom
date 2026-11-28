// Source verification: the read-only audit, and the subject-matter-expert
// sign-off screen where reviewers record what they checked page by page.

import { main, esc, navButton, pageNav, heading, panel, loadingPanel, updateRegion, setStatus, download } from "../dom.js";
import { academy, save } from "../store.js";
import { loadMasterRegister } from "../register.js";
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
    "Check each workshop page against its source, tick what you verified and add notes. Decisions are saved in this browser until you export them.") +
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

export function reviewView(rawDeck) {
  return withMaster(register => renderReview(register, rawDeck));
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
