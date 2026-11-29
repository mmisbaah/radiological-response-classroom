// Account sync: keeps this browser's progress and the learner's account (in the
// sign-in Worker's D1 database) in step, so work follows the learner across
// devices. Progress is still saved in the browser first, so the classroom keeps
// working offline; changes are sent when the connection returns.
//
// - On start, the account copy is fetched and merged with this browser's copy.
// - If this browser holds someone else's progress (a shared computer), it is
//   replaced by the signed-in learner's account copy.
// - Each save is sent a few seconds later; leaving the page sends at once.
// - Without the Worker (GitHub Pages, a file:// copy) /api/progress is absent
//   and sync stays off quietly.

import { academy, onSave, replaceAcademy } from "./store.js";
import { mergeAcademy, syncPayload, tooLarge } from "./progress-sync.js";
import { emptyAcademy } from "./academy-schema.js";

const ENDPOINT = "api/progress";
const DELAY = 3000;
const state = { enabled: false, userId: null, timer: null, inflight: null, pending: false, status: "off" };
export const syncStatus = () => state.status;

function setStatus(status, message) {
  state.status = status;
  const node = document.querySelector("#sync-status");
  if (node) node.textContent = message;
  document.documentElement.dataset.sync = status;
}

async function request(method, body, { keepalive = false } = {}) {
  const response = await fetch(ENDPOINT, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    keepalive,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  if (response.status === 404) throw Object.assign(Error("No sync endpoint"), { off: true });
  if (response.status === 401) throw Object.assign(Error("Signed out"), { signedOut: true });
  if (!response.ok) throw Error("Sync failed (" + response.status + ")");
  return response.json();
}

// Merge the account copy into this browser, then store it.
function adopt(server, userId) {
  const local = academy;
  const foreign = local.sync.owner !== null && local.sync.owner !== userId;
  const base = foreign ? emptyAcademy() : local;
  const merged = server?.data ? mergeAcademy(base, server.data) : base;
  merged.sync.owner = userId;
  merged.prefs = local.prefs;
  replaceAcademy(merged, { fromSync: true });
  return foreign;
}

async function push({ keepalive = false } = {}) {
  if (!state.enabled) return;
  if (state.inflight) { state.pending = true; return state.inflight; }
  const payload = syncPayload({ ...academy, sync: { ...academy.sync, owner: state.userId } });
  if (tooLarge(JSON.stringify(payload))) { setStatus("error", "Too much saved work to sync; export a backup."); return; }
  state.inflight = request("PUT", { data: payload }, { keepalive })
    .then(server => {
      // The server returns the merged copy; fold in anything typed meanwhile.
      adopt(server, state.userId);
      setStatus("synced", "Saved to your account.");
    })
    .catch(error => {
      if (error.signedOut) { state.enabled = false; setStatus("signed-out", "Signed out: progress is kept in this browser."); }
      else setStatus("offline", "Saved in this browser; will sync when online.");
    })
    .finally(() => {
      state.inflight = null;
      if (state.pending) { state.pending = false; schedule(); }
    });
  return state.inflight;
}

function schedule() {
  clearTimeout(state.timer);
  state.timer = setTimeout(() => push(), DELAY);
}

export async function flushSync() {
  clearTimeout(state.timer);
  if (state.enabled) await push({ keepalive: true });
}

export async function startSync() {
  // Only pages served through the sign-in Worker carry the account links.
  if (!location.protocol.startsWith("http") || typeof fetch !== "function" || !document.querySelector("#account-slot .who")) return false;
  let server;
  try {
    server = await request("GET");
  } catch (error) {
    if (error.off || error.signedOut) return false;
    setStatus("offline", "Saved in this browser; will sync when online.");
    window.addEventListener("online", () => startSync(), { once: true });
    return false;
  }
  state.userId = server.userId;
  state.enabled = true;
  const replaced = adopt(server, server.userId);
  setStatus("synced", replaced ? "Loaded your account's progress (this browser held someone else's)." : "Saved to your account.");
  onSave(schedule);
  window.addEventListener("online", () => push());
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushSync(); });
  // Send unsynced work before signing out, then clear it from this browser.
  document.addEventListener("submit", async event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.action.endsWith("/logout") || form.dataset.flushed) return;
    event.preventDefault();
    try { await flushSync(); } finally { form.dataset.flushed = "1"; form.submit(); }
  }, true);
  await push();
  if (replaced && state.status === "synced") setStatus("synced", "Loaded your account's progress (this browser held someone else's).");
  return true;
}
