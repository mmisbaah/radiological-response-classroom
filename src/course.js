// The classroom as a course: six phases and 31 numbered sessions.
//
// Phases come from real data: Foundations and Applied are the guided-path
// levels, and each Workshop mission sits on the day its first source deck was
// taught. Day descriptions are the workshop-material summaries also shown on
// the Sources page.

import { decks } from "../data/decks.js";
import { courseGroups } from "../data/lessons.js";
import { games } from "../data/simulations.js";
import { practiceTemplates } from "../data/curriculum.js";
import { academy } from "./store.js";
import { modules } from "./views/curriculum.js";

export const PHASES = [
  { id: "foundations", n: 1, name: "Foundations", short: "Foundations", color: "var(--p1)",
    blurb: "Radiation from first principles: atoms, decay, radiation types, sources, exposure, units and reading a measurement in context." },
  { id: "day1", n: 2, name: "Day 1", short: "Framework and roles", color: "var(--p2)", day: 1,
    blurb: "EPR goals, framework, security threats, roles, interfaces, IAEA support and course logistics." },
  { id: "day2", n: 3, name: "Day 2", short: "Planning and response", color: "var(--p3)", day: 2,
    blurb: "Hazard assessment, activation, plans, response facilities, initial priorities, worker protection, coordination and monitoring." },
  { id: "day3", n: 4, name: "Day 3", short: "Contamination and exercises", color: "var(--p4)", day: 3,
    blurb: "Monitoring, contamination management, evidence, drills, exercises and evaluation." },
  { id: "day4", n: 5, name: "Day 4", short: "Communication and integration", color: "var(--p5)", day: 4,
    blurb: "Public communication, integrated response, lessons from emergencies and the MERIDIA tabletop briefing." },
  { id: "apply", n: 6, name: "Apply", short: "Capstones", color: "var(--p6)",
    blurb: "Put it together: an inter-island coordination brief and the MERIDIA solo capstone." }
];

const firstDay = new Map();
for (const d of decks) if (!firstDay.has(d.module)) firstDay.set(d.module, d.day);

export function phaseOf(m) {
  if (m.level === 0) return PHASES[0];
  if (m.level === 2) return PHASES[5];
  return PHASES[firstDay.get(m.id) ?? 1];
}

export const sessionNumber = m => String(modules().findIndex(x => x.id === m.id) + 1).padStart(2, "0");
export const sessionLabel = m => "Session " + sessionNumber(m) + " · " + phaseOf(m).name;
export const decksFor = m => decks.filter(d => d.module === m.id);

// Workshop lesson decks that belong to each phase (the original day groupings).
export function lessonsForPhase(phase) {
  const label = { foundations: "Foundations", day1: "Day 1", day2: "Day 2", day3: "Day 3", day4: "Day 4", apply: "Apply it" }[phase.id];
  const group = courseGroups.findIndex(([name]) => name === label);
  return group < 0 ? { group: 0, lessons: [] } : { group, lessons: courseGroups[group][1] };
}

export function activityOf(m) {
  if (m.game && games[m.game]) return { kind: "Simulation", title: games[m.game][0], route: "academy/game/" + m.game };
  if (m.game === "meridia") return { kind: "Simulation", title: "MERIDIA solo capstone", route: "academy/game/meridia" };
  const templates = { exercise: "Exercise Builder", evaluation: "Observation Sheet", integration: "Six coordination mini-cases", "reading-context": "Foundations readiness check" };
  if (practiceTemplates[m.id]) return { kind: "Practice", title: templates[m.id] ?? "Structured practice", route: "academy/" + m.id + "/3" };
  return { kind: "Practice", title: "Written decision", route: "academy/" + m.id + "/3" };
}

// Stage reached: undefined (not started) or 0–4. Complete = reached the debrief.
export const stageReached = m => academy.progress[m.id];
export const isComplete = m => (academy.progress[m.id] ?? -1) >= 4;

export function status(m, unlocked) {
  if (m.level > 0 && !unlocked) return { key: "locked", label: "After readiness check" };
  if (isComplete(m)) return { key: "done", label: academy.scores[m.id] === undefined ? "Done" : "Done · " + academy.scores[m.id] + "/10" };
  if (stageReached(m) !== undefined) return { key: "progress", label: "Stage " + (stageReached(m) + 1) + " of 5" };
  return { key: "new", label: "" };
}

export function nextSession(unlocked) {
  const list = modules();
  const [, id] = (academy.position ?? "").split("/");
  const current = list.find(m => m.id === id && !isComplete(m));
  if (current) return current;
  return list.find(m => !isComplete(m) && (m.level === 0 || unlocked)) ?? list.find(m => !isComplete(m)) ?? list[0];
}

export const sessionsInPhase = phase => modules().filter(m => phaseOf(m).id === phase.id);
