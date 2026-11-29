// Instructor dashboard figures, computed from the synced progress in D1.
// Pure functions over rows of { user, data }, so they can be tested in Node.

import { COURSE } from "./course.generated.js";
import { normalizeAcademy } from "../src/academy-schema.js";

const SESSIONS = COURSE.sessions;
const APPLIED = new Set(SESSIONS.filter(s => s.level === 2 || s.id === "meridia" || s.id === "island-brief").map(s => s.id));

function meridiaOf(data) {
  try {
    const state = data.games.meridia ? JSON.parse(data.games.meridia) : null;
    if (!state) return null;
    const committed = [0, 1, 2].filter(n => typeof state["commit" + n] === "string" && state["commit" + n].trim()).length;
    const unresolved = [0, 1, 2].filter(n => state["commit" + n] && state["resolved" + n] === false).length;
    return { role: state.role || "", stage: (state.stage ?? 0) + 1, committed, unresolved, ready: committed === 3 && unresolved === 0 };
  } catch {
    return null;
  }
}

export function learnerSummary(user, raw) {
  let data;
  try { data = normalizeAcademy(typeof raw === "string" ? JSON.parse(raw) : raw ?? {}); } catch { data = normalizeAcademy({}); }
  const reached = SESSIONS.map(s => data.progress[s.id]);
  const completed = reached.filter(stage => stage >= 4).length;
  const started = reached.filter(stage => stage !== undefined).length;
  let right = 0, answered = 0;
  const answers = {};
  for (const [session, quick] of Object.entries(COURSE.quick)) for (const q of quick) {
    const picked = data.outputs["deck-" + session + "-" + q.id];
    if (picked === undefined) continue;
    answered++;
    const ok = picked === String(q.a);
    if (ok) right++;
    answers[session + "/" + q.id] = ok;
  }
  const readiness = COURSE.readiness.every((answer, i) => data.outputs["readiness-" + i] === answer);
  const scores = Object.fromEntries(SESSIONS.filter(s => data.scores[s.id] !== undefined).map(s => [s.id, data.scores[s.id]]));
  return {
    id: user.id, username: user.username, name: user.display_name || user.username, role: user.role,
    lastLogin: user.last_login_at, updatedAt: user.updated_at ?? null,
    completed, started, readiness, right, answered, answers, scores,
    progress: Object.fromEntries(SESSIONS.map(s => [s.id, data.progress[s.id]])),
    meridia: meridiaOf(data),
    applied: SESSIONS.filter(s => APPLIED.has(s.id)).map(s => ({ id: s.id, title: s.title, stage: data.progress[s.id], score: data.scores[s.id] }))
  };
}

export function classSummary(learners) {
  const sessions = SESSIONS.map((s, i) => {
    const reached = learners.map(l => l.progress[s.id]).filter(v => v !== undefined);
    const scores = learners.map(l => l.scores[s.id]).filter(v => v !== undefined);
    return {
      n: String(i + 1).padStart(2, "0"), id: s.id, title: s.title,
      started: reached.length, completed: reached.filter(v => v >= 4).length,
      rubric: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : null
    };
  });
  const questions = [];
  for (const [session, quick] of Object.entries(COURSE.quick)) for (const q of quick) {
    const results = learners.map(l => l.answers[session + "/" + q.id]).filter(v => v !== undefined);
    if (!results.length) continue;
    const wrong = results.filter(v => !v).length;
    questions.push({ session, title: SESSIONS.find(s => s.id === session)?.title ?? session, question: q.t, attempts: results.length, wrong, missRate: wrong / results.length });
  }
  const hotspots = questions.filter(q => q.wrong > 0).sort((a, b) => b.missRate - a.missRate || b.attempts - a.attempts).slice(0, 12);
  const bands = [["90–100%", 0.9, 1.01], ["70–89%", 0.7, 0.9], ["50–69%", 0.5, 0.7], ["Below 50%", 0, 0.5]].map(([label, lo, hi]) => ({
    label, count: learners.filter(l => l.answered && l.right / l.answered >= lo && l.right / l.answered < hi).length
  }));
  return {
    learners: learners.length,
    active: learners.filter(l => l.started > 0).length,
    readiness: learners.filter(l => l.readiness).length,
    meanCompleted: learners.length ? Math.round(learners.reduce((a, l) => a + l.completed, 0) / learners.length * 10) / 10 : 0,
    noQuick: learners.filter(l => !l.answered).length,
    sessions, hotspots, bands,
    meridiaReady: learners.filter(l => l.meridia?.ready).length,
    totalSessions: SESSIONS.length
  };
}

export const csvOf = learners => {
  const cell = v => { const s = String(v ?? ""); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g, '""') + '"' : s; };
  const head = ["Username", "Name", "Role", "Sessions completed", "Sessions started", "Readiness passed", "Quick checks right", "Quick checks answered",
    "MERIDIA stage", "MERIDIA decisions", "MERIDIA handover ready", "Last sign-in", "Last synced", ...SESSIONS.map(s => "Rubric " + s.id)];
  const rows = learners.map(l => [l.username, l.name, l.role, l.completed, l.started, l.readiness ? "yes" : "no", l.right, l.answered,
    l.meridia?.stage ?? "", l.meridia?.committed ?? "", l.meridia ? (l.meridia.ready ? "yes" : "no") : "", l.lastLogin ?? "", l.updatedAt ?? "", ...SESSIONS.map(s => l.scores[s.id] ?? "")]);
  return [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n") + "\r\n";
};

export { SESSIONS };
