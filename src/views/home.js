// Course screens: home, all sessions and the course plan. Same layout as the
// other training hubs: a hero with the phase strip, numbered session cards and
// a day-by-day plan.

import { lessons } from "../../data/lessons.js";
import { totalPages } from "../../data/decks.js";
import { main, esc, panel } from "../dom.js";
import { academy, classroom } from "../store.js";
import { levels, phases, modules, findModule } from "./curriculum.js";
import { passedReadiness } from "./academy.js";
import { missionScore, lessonSlides, slideRoute, lessonRoute } from "./lessons.js";
import { hasDeck, slidesRoute, lastSlide, sessionStart } from "./slides.js";
import { deckInfo } from "../session-decks.js";
import { PHASES, phaseOf, sessionNumber, sessionsInPhase, activityOf, status, isComplete, nextSession, decksFor, lessonsForPhase } from "../course.js";

// Rubric score (0–10) to earned skill stars (0–3).
export const starsForScore = score => (score === undefined || score === 0 ? 0 : score >= 8 ? 3 : score >= 5 ? 2 : 1);

const reached = m => (academy.progress[m.id] === undefined ? 0 : academy.progress[m.id] + 1);

export function progressSummary() {
  const all = modules();
  const stagesDone = all.reduce((sum, m) => sum + reached(m), 0);
  const byLevel = levels.map((name, level) => {
    const list = all.filter(m => m.level === level);
    return {
      name, level, total: list.length,
      completed: list.filter(isComplete).length,
      stages: list.reduce((sum, m) => sum + reached(m), 0),
      stars: list.reduce((sum, m) => sum + starsForScore(academy.scores[m.id]), 0),
      maxStars: list.length * 3
    };
  });
  const lessonStars = lessons.reduce((sum, _, i) => sum + missionScore(i), 0);
  return {
    percent: Math.round((stagesDone / (all.length * 5)) * 100),
    stagesDone, totalStages: all.length * 5, byLevel,
    completed: all.filter(isComplete).length,
    stars: byLevel.reduce((n, l) => n + l.stars, 0),
    lessonStars, lessonMax: lessons.length * 3,
    lessonsMastered: lessons.filter((_, i) => missionScore(i) === 3).length
  };
}

const signedInName = () => document.querySelector("#account-slot .who")?.textContent.trim() ?? "";
const dots = m => '<span class="dots" aria-hidden="true">' + phases.map((_, n) => '<span class="' + (n <= (academy.progress[m.id] ?? -1) ? "on" : "") + '"></span>').join("") + "</span>";

export function sessionCard(m, { unlocked, next }) {
  const s = status(m, unlocked);
  const activity = activityOf(m);
  const deck = decksFor(m)[0];
  const chip = m === next && s.key !== "locked" ? '<span class="chip now">Up next</span>'
    : s.key === "done" ? '<span class="chip ok">' + esc(s.label) + "</span>"
    : s.label ? '<span class="chip dim">' + esc(s.label) + "</span>" : "";
  const startStage = isComplete(m) ? 0 : Math.min(4, academy.progress[m.id] ?? 0);
  const open = s.key === "locked" ? "academy/readiness" : startStage ? "academy/" + m.id + "/" + startStage : sessionStart(m.id);
  const firstSentence = String(m.summary).split(/(?<=\.)\s/)[0];
  return '<article class="mod-card' + (s.key === "locked" ? " locked" : "") + '" data-session="' + esc(m.id) + '">' +
    '<div class="meta"><span>Session ' + sessionNumber(m) + " · " + esc(phaseOf(m).name) + "</span>" + chip + "</div>" +
    "<h3>" + esc(m.title) + "</h3><p>" + esc(firstSentence) + "</p>" +
    '<p class="act">' + esc(activity.kind) + ": " + esc(activity.title) + (m.role && m.role !== "All roles" ? " · " + esc(m.role) : "") +
    (deck ? '<br><span class="muted">Source: ' + esc(deck.file) + " · " + deck.pages + " pages</span>" : "") + "</p>" +
    (academy.progress[m.id] !== undefined ? '<p class="act">' + dots(m) + " " + (isComplete(m) ? "All five stages reached" : "Stage " + (academy.progress[m.id] + 1) + " of 5 reached") + "</p>" : "") +
    (deckInfo(m.id) ? '<p class="act">Presentation: ' + deckInfo(m.id).slides + " slides with " + "Dr Reef" + (deckInfo(m.id).quick ? " · " + deckInfo(m.id).quick + " quick checks" : "") + "</p>" : "") +
    '<div class="acts"><button class="primary" data-route="' + esc(open) + '">' + (s.key === "locked" ? "Take readiness check" : startStage ? "Continue session" : "Open session") + "</button>" +
    (s.key === "locked" ? "" : (hasDeck(m.id) ? '<button data-route="' + slidesRoute(m.id, lastSlide(m.id)) + '">Slides</button>' : "") + '<button data-route="academy/' + esc(m.id) + '/1">Learn</button><button data-route="' + esc(activity.route) + '">' + (activity.kind === "Simulation" ? "Simulation" : "Practise") + "</button>" +
      '<button data-route="academy/' + esc(m.id) + '/4">Debrief</button>') + "</div></article>";
}

function phaseStrip(currentPhase, unlocked) {
  return '<div class="phase-strip">' + PHASES.map(p => {
    const list = sessionsInPhase(p);
    return '<button data-route="sessions#' + p.id + '" class="c-' + p.id + (p === currentPhase ? " cur" : "") + '">' +
      "<b>" + p.n + "</b><span>" + esc(p.name === p.short ? p.name : p.name + " · " + p.short) + "</span><small>" + list.length + " sessions · " + list.filter(isComplete).length + "/" + list.length + " done</small></button>";
  }).join("") + "</div>";
}

export function homeView() {
  const unlocked = passedReadiness();
  const next = nextSession(unlocked);
  const phase = phaseOf(next);
  const summary = progressSummary();
  const [, id, step] = (academy.position ?? "").split("/");
  const resume = findModule(id);
  const name = signedInName();
  const slides = lessons.reduce((n, _, i) => n + lessonSlides(i).length, 0);
  const lastDeck = classroom().lastDeck;
  const continueRoute = resume && !isComplete(resume) ? academy.position : next.level > 0 && !unlocked ? "academy/readiness" : sessionStart(next.id);

  main.innerHTML =
    '<section class="hero"><div class="top"><div><p class="eyebrow">IAEA workshop · Radiological emergency response</p><h1>Radiological Response Classroom</h1>' +
    '<p class="sub">' + (name ? "Welcome, " + esc(name) + ". " : "") + "A course in six phases: " + modules().length + " sessions from first principles to capstone, " +
    lessons.length + " workshop presentations (" + slides + " slides), the MERIDIA tabletop, and a source index of " + totalPages + " workshop pages.</p></div>" +
    '<div class="wk"><div class="n">' + phase.n + "<small>/" + PHASES.length + '</small></div><div class="ph">Phase you\'re working in</div></div></div>' +
    phaseStrip(phase, unlocked) + "</section>" +
    '<div class="quick">' +
    '<button class="primary" data-route="' + esc(continueRoute) + '">' + (resume && !isComplete(resume) ? "Continue where you left off" : summary.completed ? "Next session" : "Start from zero") + "</button>" +
    '<button data-route="plan">Course plan</button><button data-route="sessions">All sessions</button>' +
    (lastDeck === undefined ? '<button data-route="' + slideRoute(0, 0) + '">Present Lesson 1</button>' : '<button data-route="' + slideRoute(lastDeck, classroom().positions[lastDeck] ?? 0) + '">Resume slides · Lesson ' + (lastDeck + 1) + "</button>") +
    "</div>" +
    '<div class="grid2"><div class="mod-list">' +
    '<div class="phase-sec c-' + phase.id + '"><h2>Phase ' + phase.n + " · " + esc(phase.name === phase.short ? phase.name : phase.name + " · " + phase.short) + "</h2><p>" + esc(phase.blurb) + "</p></div>" +
    (resume && !isComplete(resume) ? '<p class="muted">You were on <strong>' + esc(resume.title) + "</strong>, stage " + (Number(step) + 1) + " of 5: " + phases[Number(step)] + ".</p>" : "") +
    sessionsInPhase(phase).map(m => sessionCard(m, { unlocked, next })).join("") + "</div>" +
    '<div class="mod-list">' +
    panel("<h2>Your progress</h2>" +
      '<div class="stats"><div class="stat"><b>' + summary.completed + "/" + modules().length + "</b><span>sessions done</span></div>" +
      '<div class="stat"><b>' + summary.stars + "</b><span>skill stars from rubrics</span></div>" +
      '<div class="stat"><b>' + summary.lessonStars + "/" + summary.lessonMax + "</b><span>lesson mastery stars</span></div></div>" +
      '<p class="muted spaced">Guided path ' + summary.percent + "% complete</p>" +
      '<progress class="progress" max="' + summary.totalStages + '" value="' + summary.stagesDone + '" aria-label="Guided path progress"></progress>' +
      '<div class="actions"><button data-route="academy/progress">Progress and notes</button><button data-route="academy/search">Search the course</button></div>') +
    panel('<h2>How this course works</h2><div class="tips">' +
      "<p><strong>Each session</strong> runs in five stages: Briefing, Learn, See it, Practise and Debrief. Your notes and answers save as you type.</p>" +
      "<p><strong>Foundations first.</strong> The readiness check at the end of Foundations opens the Workshop and Apply phases.</p>" +
      "<p><strong>Presentations</strong> open every session: 25 to 30 slides with Dr Reef explaining each one. The original workshop lessons are still there too, each ending in a three-question mastery challenge.</p>" +
      "<p><strong>MERIDIA</strong> runs solo as the final capstone, or as a facilitated group tabletop with timed releases.</p>" +
      "<p><strong>Offline:</strong> after your first visit the course opens without a connection. Use the Thaana input button to write in Dhivehi.</p>" +
      "</div>") + "</div></div>";
}

export function sessionsView() {
  const unlocked = passedReadiness();
  const next = nextSession(unlocked);
  main.innerHTML = '<header class="page-head"><p class="eyebrow">' + modules().length + " sessions · " + PHASES.length + " phases</p><h1>Sessions</h1>" +
    "<p>Every session has a briefing, the workshop explanation with its official IAEA source, a worked example, a practice task or simulation, and a debrief with a five-criterion rubric.</p></header>" +
    (unlocked ? "" : '<p class="callout">Finish Foundations and pass the readiness check to open Day 1 to Apply. You can read every source in the reference index at any time.</p>') +
    PHASES.map(p => '<section class="mod-list" id="phase-' + p.id + '"><div class="phase-sec c-' + p.id + '"><h2>' + p.n + " · " + esc(p.name === p.short ? p.name : p.name + " · " + p.short) + "</h2><p>" + esc(p.blurb) + "</p></div>" +
      '<div class="mod-grid">' + sessionsInPhase(p).map(m => sessionCard(m, { unlocked, next })).join("") + "</div></section>").join("");
  const target = location.hash.split("#")[2];
  if (target) requestAnimationFrame(() => document.getElementById("phase-" + target)?.scrollIntoView({ block: "start" }));
}

export function coursePlanView() {
  const unlocked = passedReadiness();
  const row = m => {
    const s = status(m, unlocked);
    const deck = decksFor(m);
    const activity = activityOf(m);
    return '<tr class="c-' + phaseOf(m).id + '"><td class="num">' + sessionNumber(m) + "</td><td><strong>" + esc(m.title) + "</strong><br><small>" + esc(m.role ?? "All roles") + "</small></td>" +
      "<td>" + esc(activity.kind) + ": " + esc(activity.title) + (deckInfo(m.id) ? '<br><small>Presentation · ' + deckInfo(m.id).slides + " slides</small>" : "") + "</td>" +
      "<td>" + (deck.length ? deck.map(d => esc(d.file) + " <small>(" + d.pages + " pages)</small>").join("<br>") : '<span class="muted">Classroom material</span>') + "</td>" +
      "<td>" + (s.key === "done" ? '<span class="chip ok">' + esc(s.label) + "</span>" : s.label ? '<span class="chip dim">' + esc(s.label) + "</span>" : "") + "</td>" +
      '<td><button data-route="' + (s.key === "locked" ? "academy/readiness" : sessionStart(m.id)) + '">Open</button></td></tr>';
  };
  const lessonRow = i => '<tr class="brk"><td class="num">L' + (i + 1) + "</td><td colspan=\"3\">Class presentation: " + esc(lessons[i][1]) + " · " + lessonSlides(i).length + " slides and a mastery challenge</td><td></td>" +
    '<td><button data-route="' + lessonRoute(i) + '">Open</button></td></tr>';
  main.innerHTML = '<header class="page-head"><p class="eyebrow">Course plan</p><h1>Course plan</h1>' +
    "<p>Foundations prepares you for the four workshop days; Apply brings them together. Sessions follow the order the workshop decks were taught. " +
    "The workshop materials don't give session lengths, so the plan sets the order and leaves the timing to your group.</p></header>" +
    PHASES.map(p => {
      const { lessons: lessonIds } = lessonsForPhase(p);
      return '<section class="mod-list"><div class="phase-sec c-' + p.id + '"><h2>' + p.n + " · " + esc(p.name === p.short ? p.name : p.name + " · " + p.short) + "</h2><p>" + esc(p.blurb) + "</p></div>" +
        '<div class="tbl-wrap plan"><table><thead><tr><th>#</th><th>Session</th><th>Activity</th><th>Source deck</th><th>Status</th><th></th></tr></thead><tbody>' +
        sessionsInPhase(p).map(row).join("") + lessonIds.map(lessonRow).join("") + "</tbody></table></div></section>";
    }).join("") +
    panel('<h2>Facilitated MERIDIA tabletop</h2><p>Three timed injects for a group, run from the instructor view after Day 4.</p><div class="actions"><button data-route="practice">Open the tabletop</button><button data-route="practice/instructor">Instructor view</button></div>');
}
