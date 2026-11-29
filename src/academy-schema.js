// The shape of everything the classroom remembers, and the validator used for
// browser storage, imported files and (in the Worker) synced progress.
// No DOM or storage access here, so the Worker can import it too.

import { lessons } from "../data/lessons.js";
import { soloRoles } from "../data/simulations.js";

export const STORE_KEY = "radiological-academy-v1";
export const LEGACY_KEY = "radiological-classroom-v1";
export const EXPORT_FORMAT = 2;
const MAX_TEXT = 20000;
const KEY = /^[a-z0-9-]+$/;
const INDEX = /^\d+$/;

export const isRecord = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const pick = (input, keyPattern, accept) =>
  isRecord(input) ? Object.fromEntries(Object.entries(input).filter(([k, v]) => keyPattern.test(k) && accept(v, k))) : {};
const shortText = (value, max) => typeof value === "string" && value.length <= max;

export const emptyClassroom = () => ({ done: {}, board: {}, positions: {}, assessment: {}, exercise: {} });
export const emptyAcademy = () => ({
  position: null,
  notes: {},
  outputs: {},
  scores: {},
  games: {},
  progress: {},
  deep: false,
  classroom: emptyClassroom(),
  review: {},
  prefs: { theme: "system", reviewer: "" },
  // Account sync: whose progress this is, and when it last changed here.
  sync: { owner: null, savedAt: 0 }
});

const lessonIndex = k => INDEX.test(k) && Number(k) < lessons.length;

// Workshop lessons, slide positions and the facilitated tabletop.
export function normalizeClassroom(input) {
  const out = emptyClassroom();
  if (!isRecord(input)) return out;
  out.done = pick(input.done, INDEX, (v, k) => v === true && lessonIndex(k));
  out.board = pick(input.board, KEY, v => shortText(v, MAX_TEXT));
  out.positions = pick(input.positions, INDEX, (v, k) => Number.isInteger(v) && v >= 0 && v < 500 && lessonIndex(k));
  out.assessment = pick(input.assessment, INDEX, (v, k) =>
    lessonIndex(k) && isRecord(v) && Object.entries(v).every(([n, choice]) => /^[0-2]$/.test(n) && [0, 1, 2].includes(choice)));
  const ex = input.exercise;
  if (isRecord(ex) && ex.controlled === true &&
      Number.isInteger(ex.released) && ex.released >= 0 && ex.released <= 2 &&
      Number.isInteger(ex.minutes) && ex.minutes >= 1 && ex.minutes <= 120 &&
      (ex.due === null || ex.due === undefined || (Number.isSafeInteger(ex.due) && ex.due >= 0))) {
    out.exercise = { controlled: true, released: ex.released, minutes: ex.minutes, due: ex.due ?? null };
  }
  if (Number.isInteger(input.lastDeck) && input.lastDeck >= 0 && input.lastDeck < lessons.length) out.lastDeck = input.lastDeck;
  return out;
}

const optionalMeta = v => (v.note === undefined || shortText(v.note, 4000)) && (v.by === undefined || shortText(v.by, 120)) &&
  (v.at === undefined || (shortText(v.at, 40) && !Number.isNaN(Date.parse(v.at))));

function normalizeReview(input) {
  return pick(input, KEY, (v, k) => isRecord(v) && (k.startsWith("deck-")
    // Session-slide approvals: deck-<session>--<slide>.
    ? typeof v.approved === "boolean" && optionalMeta(v)
    : 
    ["explanationVerified", "visualOrWorkedExampleVerified", "practiceTaskVerified", "visualReviewed"].every(f => typeof v[f] === "boolean") &&
    (v.note === undefined || shortText(v.note, 4000)) &&
    (v.by === undefined || shortText(v.by, 120)) &&
    (v.at === undefined || (shortText(v.at, 40) && !Number.isNaN(Date.parse(v.at))))));
}

export function normalizeAcademy(input) {
  if (!isRecord(input)) throw Error("Invalid classroom progress.");
  const obj = emptyAcademy();
  if (typeof input.position === "string" && /^academy\/[a-z-]+\/[0-4]$/.test(input.position)) obj.position = input.position;
  for (const key of ["notes", "outputs", "games"]) obj[key] = pick(input[key], KEY, v => shortText(v, MAX_TEXT));
  obj.scores = pick(input.scores, KEY, v => Number.isInteger(v) && v >= 0 && v <= 10);
  obj.progress = pick(input.progress, KEY, v => Number.isInteger(v) && v >= 0 && v <= 4);
  obj.deep = input.deep === true;
  obj.classroom = normalizeClassroom(input.classroom);
  obj.review = normalizeReview(input.review);
  if (isRecord(input.sync)) {
    if (Number.isSafeInteger(input.sync.owner) && input.sync.owner > 0) obj.sync.owner = input.sync.owner;
    if (Number.isSafeInteger(input.sync.savedAt) && input.sync.savedAt >= 0) obj.sync.savedAt = input.sync.savedAt;
  }
  if (isRecord(input.prefs)) {
    if (["system", "light", "dark"].includes(input.prefs.theme)) obj.prefs.theme = input.prefs.theme;
    if (shortText(input.prefs.reviewer, 120)) obj.prefs.reviewer = input.prefs.reviewer;
  }
  return obj;
}

// ---------- Solo MERIDIA record (checked on import) ----------

export function checkedSolo(record) {
  if (record === undefined) return undefined;
  let state;
  try { state = JSON.parse(record); } catch { throw Error("The MERIDIA save record is damaged."); }
  if (!isRecord(state)) throw Error("Invalid MERIDIA save record.");
  const roles = {
    "Medical lead": "Medical / Reception Lead",
    "Radiological adviser": "Radiation Protection Officer",
    "Incident coordination": "Incident Commander / On-Scene Coordinator",
    "Public information": "Public Information Officer",
    "Security liaison": "Incident Commander / On-Scene Coordinator"
  };
  if (state.role && Object.hasOwn(roles, state.role)) state.role = roles[state.role];
  if ((state.role !== undefined && state.role !== "" && !Object.hasOwn(soloRoles, state.role)) ||
      (state.stage !== undefined && ![0, 1, 2].includes(state.stage)) ||
      (state.delay !== undefined && ![0, 60].includes(state.delay)) ||
      (state.until !== undefined && (!Number.isSafeInteger(state.until) || state.until < 0)) ||
      [0, 1, 2].some(n => (state["commit" + n] !== undefined && typeof state["commit" + n] !== "string") ||
        (state["resolved" + n] !== undefined && typeof state["resolved" + n] !== "boolean"))) {
    throw Error("Invalid MERIDIA role, stage or decision log.");
  }
  return JSON.stringify(state);
}

