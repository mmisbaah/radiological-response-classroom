// Content-verification rules shared by the in-app SME sign-off screen and the
// scripts/review.mjs command-line helper. No DOM access here.

export const FLAGS = ["explanationVerified", "visualOrWorkedExampleVerified", "practiceTaskVerified"];
export const FLAG_LABELS = {
  explanationVerified: "Explanation checked against the source",
  visualOrWorkedExampleVerified: "Visual or worked example checked",
  practiceTaskVerified: "Practice task checked",
  visualReviewed: "Visual review complete"
};
export const VERIFIED_TEXT = "SME verified: explanation, worked example, practice task and visuals checked against the source";

export const slideKey = (deck, slide) => slide.anchor ?? deck.id + "-p" + slide.page;

// The starting draft for a slide is its current state in the register.
export function draftFrom(slide) {
  return {
    explanationVerified: slide.explanationVerified === true,
    visualOrWorkedExampleVerified: slide.visualOrWorkedExampleVerified === true,
    practiceTaskVerified: slide.practiceTaskVerified === true,
    visualReviewed: slide.visualOnlyPendingReview !== true
  };
}

// A slide's flags after any reviewer draft is applied.
export function effectiveSlide(slide, draft) {
  if (!draft) return slide;
  return {
    ...slide,
    explanationVerified: draft.explanationVerified,
    visualOrWorkedExampleVerified: draft.visualOrWorkedExampleVerified,
    practiceTaskVerified: draft.practiceTaskVerified,
    visualOnlyPendingReview: slide.visualOnlyPendingReview === true && !draft.visualReviewed
  };
}

export const isVerified = slide => FLAGS.every(flag => slide[flag] === true) && slide.visualOnlyPendingReview !== true;

export function statusOf(slide, draft) {
  const current = effectiveSlide(slide, draft);
  if (isVerified(current)) return "verified";
  if (draft) return "draft";
  if (current.visualOnlyPendingReview) return "visual";
  return "unverified";
}

export function summarize(register, reviews = {}) {
  const totals = { pages: 0, verified: 0, visualPending: 0, drafts: 0, unverified: 0 };
  for (const deck of register.decks) for (const slide of deck.slides) {
    const draft = reviews[slideKey(deck, slide)];
    const current = effectiveSlide(slide, draft);
    totals.pages++;
    if (draft) totals.drafts++;
    if (isVerified(current)) totals.verified++;
    else totals.unverified++;
    if (current.visualOnlyPendingReview) totals.visualPending++;
  }
  return totals;
}

// Session-slide approvals (keys deck-<session>--<slide>) merged into the
// approvals master, data/session-deck-reviews.json.
export function applySlideApprovals(approvals, reviews) {
  const next = { ...approvals };
  let changed = 0;
  for (const [key, review] of Object.entries(reviews)) {
    const match = key.match(/^deck-([a-z0-9-]+)--([a-z0-9-]+)$/);
    if (!match) continue;
    const id = match[1] + "/" + match[2];
    changed++;
    if (review.approved) next[id] = { by: review.by || "", at: review.at || new Date().toISOString(), ...(review.note?.trim() ? { note: review.note.trim() } : {}) };
    else delete next[id];
  }
  return { approvals: next, changed };
}

// Merge reviewer decisions into a copy of the master register.
export function applyReview(register, reviews) {
  const copy = structuredClone(register);
  let changed = 0;
  for (const deck of copy.decks) for (const slide of deck.slides) {
    const review = reviews[slideKey(deck, slide)];
    if (!review || review.approved !== undefined) continue;
    changed++;
    for (const flag of FLAGS) slide[flag] = review[flag] === true;
    if (review.visualReviewed === true) slide.visualOnlyPendingReview = false;
    if (typeof review.note === "string" && review.note.trim()) slide.reviewerNotes = review.note.trim();
    if (typeof review.by === "string" && review.by.trim()) slide.reviewedBy = review.by.trim();
    if (typeof review.at === "string") slide.reviewedAt = review.at;
    if (isVerified(slide)) {
      slide.verification = VERIFIED_TEXT;
      slide.currentCoverage = "SME-verified teaching coverage";
    }
  }
  return { register: copy, changed };
}

// Reviewer decisions exported from the browser, ready for scripts/review.mjs.
export const DECISIONS_FORMAT = "rrc-review-decisions";
export function decisionsFile(reviews, reviewer = "") {
  return { format: DECISIONS_FORMAT, version: 1, exportedAt: new Date().toISOString(), reviewer, reviews };
}

export function validateDecisions(file) {
  if (!file || file.format !== DECISIONS_FORMAT || file.version !== 1 || typeof file.reviews !== "object" || file.reviews === null) {
    throw Error("Not a review decisions file.");
  }
  for (const [key, review] of Object.entries(file.reviews)) {
    if (!/^[a-z0-9-]+$/.test(key)) throw Error("Invalid slide key: " + key);
    if (key.startsWith("deck-")) {
      if (!/^deck-[a-z0-9-]+--[a-z0-9-]+$/.test(key) || typeof review.approved !== "boolean") throw Error(key + ": session-slide decisions need approved: true or false.");
      continue;
    }
    for (const flag of [...FLAGS, "visualReviewed"]) if (typeof review[flag] !== "boolean") throw Error(key + ": " + flag + " must be true or false.");
    if (review.note !== undefined && (typeof review.note !== "string" || review.note.length > 4000)) throw Error(key + ": note is too long.");
  }
  return file.reviews;
}
