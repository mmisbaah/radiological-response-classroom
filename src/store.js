// One browser store for everything the classroom remembers.
//
// All progress lives under STORE_KEY. Data saved by the earlier two-app build
// under LEGACY_KEY is read once, passed through the same validator used for
// imported files, merged in, and the legacy key is removed.

import { lessons } from "../data/lessons.js";
import { soloRoles } from "../data/simulations.js";

export const STORE_KEY = "radiological-academy-v1";
export const LEGACY_KEY = "radiological-classroom-v1";
export const EXPORT_FORMAT = 2;
const MAX_TEXT = 20000;
const KEY = /^[a-z0-9-]+$/;
const INDEX = /^\d+$/;

const isRecord = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);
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
  prefs: { theme: "system", reviewer: "" }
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
  if (isRecord(input.prefs)) {
    if (["system", "light", "dark"].includes(input.prefs.theme)) obj.prefs.theme = input.prefs.theme;
    if (shortText(input.prefs.reviewer, 120)) obj.prefs.reviewer = input.prefs.reviewer;
  }
  return obj;
}

const hasClassroomData = c =>
  Object.keys(c.done).length + Object.keys(c.board).length + Object.keys(c.positions).length +
  Object.keys(c.assessment).length + Object.keys(c.exercise).length > 0 || c.lastDeck !== undefined;

let storageAvailable = true;
export const storageWorks = () => storageAvailable;

function write(value) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(value));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  return storageAvailable;
}

export function loadAcademy() {
  let loaded = emptyAcademy();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) loaded = normalizeAcademy(JSON.parse(raw));
  } catch {
    loaded = emptyAcademy();
  }
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) {
      let parsed = null;
      try { parsed = JSON.parse(legacy); } catch { parsed = null; }
      const migrated = normalizeClassroom(parsed);
      if (!hasClassroomData(loaded.classroom)) loaded.classroom = migrated;
      if (write(loaded)) localStorage.removeItem(LEGACY_KEY);
    }
  } catch {
    // Storage blocked: keep working in memory.
  }
  return loaded;
}

// Live binding: other modules import `academy` and always see the current value.
export let academy = loadAcademy();
export const classroom = () => academy.classroom;

export function replaceAcademy(next) {
  academy = next;
  return save();
}

export function save() {
  const ok = write(academy);
  const message = ok ? "Saved in this browser." : "Browser storage unavailable. Export or download your work to keep it.";
  for (const id of ["#save-status", "#academy-status-storage"]) {
    const node = document.querySelector(id);
    if (node) node.textContent = message;
  }
  if (!ok) {
    const status = document.querySelector("#academy-status");
    if (status) status.textContent = "Storage unavailable. Export to keep your work.";
  }
  return ok;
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

// ---------- Export and import ----------

export function exportPack(source = academy) {
  return JSON.stringify({ format: EXPORT_FORMAT, academy: source }, null, 2);
}

export function exportMarkdown(source = academy) {
  const json = exportPack(source);
  const section = record => Object.entries(record).map(([key, value]) => "## " + key + "\n" + value).join("\n\n");
  return "# Classroom progress and notes\n\n" + section(source.notes) + "\n\n" + section(source.outputs) +
    "\n\n```json\n" + json.replaceAll("`", "\\u0060") + "\n```\n";
}

// Accepts the current format and files saved by the earlier build (format 1,
// whose workshop-lesson data travelled separately as `legacy`).
export function parsePack(content) {
  const match = String(content).match(/```json\s+([\s\S]*?)\s+```\s*$/);
  const pack = JSON.parse(match ? match[1] : content);
  if (!isRecord(pack) || ![1, EXPORT_FORMAT].includes(pack.format)) throw Error("This is not a supported classroom progress file.");
  const restored = normalizeAcademy(pack.academy);
  if (pack.format === 1 && pack.legacy !== undefined) restored.classroom = normalizeClassroom(pack.legacy);
  if (restored.games.meridia !== undefined) restored.games.meridia = checkedSolo(restored.games.meridia);
  return restored;
}
