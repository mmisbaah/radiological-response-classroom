// One browser store for everything the classroom remembers.
//
// All progress lives under STORE_KEY. Data saved by the earlier two-app build
// under LEGACY_KEY is read once, passed through the same validator used for
// imported files, merged in, and the legacy key is removed.

import {
  STORE_KEY, LEGACY_KEY, EXPORT_FORMAT, isRecord, emptyClassroom, emptyAcademy, normalizeClassroom, normalizeAcademy, checkedSolo
} from "./academy-schema.js";

export { STORE_KEY, LEGACY_KEY, EXPORT_FORMAT, emptyClassroom, emptyAcademy, normalizeClassroom, normalizeAcademy, checkedSolo };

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

export function replaceAcademy(next, options) {
  academy = next;
  return save(options);
}

// Account sync listens here (src/sync.js); nothing listens when the
// classroom runs without the sign-in Worker.
const saveListeners = new Set();
export const onSave = fn => { saveListeners.add(fn); return () => saveListeners.delete(fn); };

export function save({ fromSync = false } = {}) {
  if (!fromSync) academy.sync.savedAt = Date.now();
  const ok = write(academy);
  if (!fromSync) for (const fn of saveListeners) { try { fn(academy); } catch { /* a listener must never break saving */ } }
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
