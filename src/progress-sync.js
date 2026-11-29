// Merging two copies of a learner's progress: the one in this browser and the
// one saved to their account. Used by the browser and by the Worker, so both
// sides agree. The merge never loses work:
//
// - Stages reached (progress) take the furthest stage from either copy.
// - Workshop lessons marked done stay done.
// - Everything else is merged key by key; when both copies have a different
//   value for the same key, the copy saved more recently wins.
// - Keys only one copy has are kept.
//
// The result is validated by the same rules as browser storage.

import { normalizeAcademy, isRecord } from "./academy-schema.js";

const MAX_SYNC_BYTES = 512 * 1024;
export const SYNC_LIMIT = MAX_SYNC_BYTES;

function mergeRecords(older, newer) {
  return { ...(isRecord(older) ? older : {}), ...(isRecord(newer) ? newer : {}) };
}

export function mergeAcademy(a, b) {
  const left = normalizeAcademy(a);
  const right = normalizeAcademy(b);
  const [older, newer] = (left.sync.savedAt ?? 0) <= (right.sync.savedAt ?? 0) ? [left, right] : [right, left];
  const out = normalizeAcademy(newer);
  for (const key of ["notes", "outputs", "games", "scores", "review"]) out[key] = mergeRecords(older[key], newer[key]);
  out.progress = { ...older.progress };
  for (const [id, stage] of Object.entries(newer.progress)) out.progress[id] = Math.max(stage, out.progress[id] ?? 0);
  const oc = older.classroom, nc = newer.classroom;
  out.classroom = {
    ...nc,
    done: { ...oc.done, ...nc.done },
    board: mergeRecords(oc.board, nc.board),
    positions: mergeRecords(oc.positions, nc.positions),
    assessment: mergeRecords(oc.assessment, nc.assessment),
    exercise: Object.keys(nc.exercise).length ? nc.exercise : oc.exercise
  };
  if (out.classroom.lastDeck === undefined && oc.lastDeck !== undefined) out.classroom.lastDeck = oc.lastDeck;
  out.position = newer.position ?? older.position;
  out.sync = { owner: newer.sync.owner ?? older.sync.owner, savedAt: Math.max(left.sync.savedAt, right.sync.savedAt) };
  return normalizeAcademy(out);
}

// What is worth sending: the whole store minus per-device preferences.
export function syncPayload(academy) {
  const { prefs, ...rest } = academy;
  return rest;
}

export const tooLarge = text => new TextEncoder().encode(text).length > MAX_SYNC_BYTES;
