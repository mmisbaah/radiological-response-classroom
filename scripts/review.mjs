#!/usr/bin/env node
// Content-verification helper for subject-matter experts.
//
//   node scripts/review.mjs status              verification counts per presentation
//   node scripts/review.mjs pending [deck-id]   pages still waiting for review
//   node scripts/review.mjs sheet <file.csv> [--by "Name"]
//                                               apply the SME review sheet (docs/sme, exported
//                                               from Google Sheets as CSV): Approve / Revise rows
//   node scripts/review.mjs apply <file.json>   merge a review-decisions file (from the
//                                               in-app SME sign-off screen) or an updated
//                                               register into the master, then rebuild
//
// The master is data/source-coverage-register.json. After apply, the browser
// register, docs/source-coverage-register.md and sw.js are regenerated.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readMaster, validateRegister, buildRegisterOutputs, writeOrCheck } from "./build-register.mjs";
import { buildServiceWorker } from "./build-sw.mjs";
import { applyReview, applySlideApprovals, summarize, isVerified, validateDecisions, slideKey, FLAGS, DECISIONS_FORMAT } from "../src/review-core.js";
import { buildSessionDecks } from "./build-session-decks.mjs";
import { sheetToReviews } from "./review-sheet.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const MASTER = join(root, "data/source-coverage-register.json");
const [command, arg] = process.argv.slice(2);

function status(register) {
  const t = summarize(register);
  console.log("Pages fully verified: " + t.verified + " / " + t.pages + "   visual reviews pending: " + t.visualPending + "\n");
  for (const deck of register.decks) {
    const done = deck.slides.filter(isVerified).length;
    const visual = deck.slides.filter(s => s.visualOnlyPendingReview).length;
    console.log(("Day " + deck.day + " · " + deck.id).padEnd(30) + String(done).padStart(3) + " / " + String(deck.slides.length).padEnd(4) + " verified   " + visual + " visual pending");
  }
}

function pending(register, deckId) {
  const decks = deckId ? register.decks.filter(d => d.id === deckId) : register.decks;
  if (!decks.length) throw Error("No presentation with id " + deckId + ". Run `status` to list ids.");
  for (const deck of decks) for (const slide of deck.slides) {
    if (isVerified(slide)) continue;
    const missing = FLAGS.filter(f => !slide[f]).map(f => f.replace("Verified", "")).join(", ");
    console.log(slideKey(deck, slide).padEnd(30) + (slide.visualOnlyPendingReview ? "[visual] " : "         ") + slide.topic + (missing ? "  (needs: " + missing + ")" : ""));
  }
}

function fromFullRegister(incoming, master) {
  // An updated register downloaded from the app: carry over review fields for
  // pages whose verification state differs from the master.
  const current = new Map(master.decks.flatMap(d => d.slides.map(s => [slideKey(d, s), s])));
  const reviews = {};
  for (const deck of incoming.decks) for (const slide of deck.slides) {
    const before = current.get(slideKey(deck, slide));
    if (before && [...FLAGS, "visualOnlyPendingReview", "reviewerNotes", "reviewedBy", "reviewedAt"].every(f => before[f] === slide[f])) continue;
    reviews[slideKey(deck, slide)] = {
      explanationVerified: slide.explanationVerified === true,
      visualOrWorkedExampleVerified: slide.visualOrWorkedExampleVerified === true,
      practiceTaskVerified: slide.practiceTaskVerified === true,
      visualReviewed: slide.visualOnlyPendingReview !== true,
      ...(slide.reviewerNotes ? { note: slide.reviewerNotes } : {}),
      ...(slide.reviewedBy ? { by: slide.reviewedBy } : {}),
      ...(slide.reviewedAt ? { at: slide.reviewedAt } : {})
    };
  }
  return reviews;
}

async function apply(register, file) {
  if (!file) throw Error("Usage: node scripts/review.mjs apply <review-decisions.json | source-coverage-register.json>");
  const incoming = JSON.parse(readFileSync(resolve(file), "utf8"));
  const reviews = incoming.format === DECISIONS_FORMAT ? validateDecisions(incoming) : Array.isArray(incoming.decks) ? fromFullRegister(incoming, register) : null;
  if (!reviews) throw Error("Expected a review decisions file or a source coverage register.");
  return applyReviews(register, reviews);
}

async function sheet(register, file) {
  if (!file) throw Error('Usage: node scripts/review.mjs sheet <sme-review-sheet.csv> [--by "Name"]');
  const byIndex = process.argv.indexOf("--by");
  const reviews = validateDecisions({ format: DECISIONS_FORMAT, version: 1, reviews: sheetToReviews(readFileSync(resolve(file), "utf8"), { by: byIndex > 0 ? process.argv[byIndex + 1] ?? "" : "" }) });
  const n = Object.keys(reviews).length;
  if (!n) throw Error("No rows are marked Approve or Revise yet.");
  console.log("Read " + n + " decisions from the sheet (" + Object.values(reviews).filter(r => r.approved === true || r.explanationVerified === true).length + " approved).");
  return applyReviews(register, reviews);
}

async function applyReviews(register, reviews) {
  const known = new Set(register.decks.flatMap(d => d.slides.map(s => slideKey(d, s))));
  const { decks } = await buildSessionDecks({ check: true });
  for (const [id, slides] of Object.entries(decks)) for (const s of slides) known.add("deck-" + id + "--" + s.id);
  const unknown = Object.keys(reviews).filter(key => !known.has(key));
  if (unknown.length) throw Error("These pages are not in the master register: " + unknown.slice(0, 10).join(", "));
  const before = summarize(register);
  const { register: updated, changed } = applyReview(register, reviews);
  const problems = validateRegister(updated);
  if (problems.length) throw Error("The merged register is invalid:\n  " + problems.slice(0, 10).join("\n  "));
  writeFileSync(MASTER, JSON.stringify(updated, null, 2) + "\n");
  const approvalsPath = join(root, "data/session-deck-reviews.json");
  const slideResult = applySlideApprovals(JSON.parse(readFileSync(approvalsPath, "utf8")), reviews);
  if (slideResult.changed) writeFileSync(approvalsPath, JSON.stringify(slideResult.approvals, null, 2) + "\n");
  await buildSessionDecks();
  writeOrCheck(buildRegisterOutputs(updated), false);
  const sw = buildServiceWorker();
  if (sw.current !== sw.next) writeFileSync(join(root, "sw.js"), sw.next);
  const after = summarize(updated);
  if (slideResult.changed) console.log("Recorded " + slideResult.changed + " session-slide decisions in data/session-deck-reviews.json.");
  console.log("Applied " + changed + " page decisions. Fully verified: " + before.verified + " → " + after.verified + " of " + after.pages +
    "; visual reviews pending: " + before.visualPending + " → " + after.visualPending + ".\nRegenerated the browser register, the Markdown audit table and sw.js. Review the diff, then commit.");
}

try {
  const register = readMaster();
  if (command === "status") status(register);
  else if (command === "pending") pending(register, arg);
  else if (command === "apply") await apply(register, arg);
  else if (command === "sheet") await sheet(register, arg);
  else {
    console.log("Usage:\n  node scripts/review.mjs status\n  node scripts/review.mjs pending [deck-id]\n  node scripts/review.mjs sheet <file.csv> [--by Name]\n  node scripts/review.mjs apply <file.json>");
    process.exit(command ? 1 : 0);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
