// Home launchpad: where to continue, how far along each level is, and quick
// access to search, the capstone and progress backup.

import { lessons } from "../../data/lessons.js";
import { main, esc, navButton, panel } from "../dom.js";
import { academy, classroom } from "../store.js";
import { levels, phases, modules, findModule } from "./curriculum.js";
import { passedReadiness } from "./academy.js";
import { missionScore, resumeDeck } from "./lessons.js";

// Rubric score (0–10) to earned skill stars (0–3).
export const starsForScore = score => (score === undefined || score === 0 ? 0 : score >= 8 ? 3 : score >= 5 ? 2 : 1);
const starText = (earned, max) => '<span class="stars" aria-hidden="true">' + "★".repeat(earned) + "☆".repeat(Math.max(0, max - earned)) + "</span>";

const reached = m => (academy.progress[m.id] === undefined ? 0 : academy.progress[m.id] + 1);
const complete = m => (academy.progress[m.id] ?? -1) >= 4;

export function progressSummary() {
  const all = modules();
  const stagesDone = all.reduce((sum, m) => sum + reached(m), 0);
  const byLevel = levels.map((name, level) => {
    const list = all.filter(m => m.level === level);
    const stars = list.reduce((sum, m) => sum + starsForScore(academy.scores[m.id]), 0);
    const nextModule = list.find(m => !complete(m)) ?? list[0];
    return {
      name, level, total: list.length,
      completed: list.filter(complete).length,
      stages: list.reduce((sum, m) => sum + reached(m), 0),
      stars, maxStars: list.length * 3, next: nextModule
    };
  });
  const lessonStars = lessons.reduce((sum, _, i) => sum + missionScore(i), 0);
  return {
    percent: Math.round((stagesDone / (all.length * 5)) * 100),
    stagesDone, totalStages: all.length * 5, byLevel,
    lessonStars, lessonMax: lessons.length * 3,
    lessonsMastered: lessons.filter((_, i) => missionScore(i) === 3).length
  };
}

function levelCard(summary, unlocked) {
  const { name, level, total, completed, stages, stars, maxStars, next } = summary;
  const nextStage = academy.progress[next.id] === undefined ? 0 : Math.min(4, academy.progress[next.id] + (complete(next) ? 0 : 1));
  const action = !unlocked
    ? navButton("academy/readiness", "Take the readiness check")
    : navButton("academy/" + next.id + "/" + (complete(next) ? 0 : nextStage), completed === total ? "Review " + esc(next.title) : (stages ? "Continue: " : "Start: ") + esc(next.title));
  return '<section class="panel level-card"><span class="step">Step ' + (level + 1) + "</span><h2>" + name + "</h2>" +
    "<p>" + completed + " of " + total + " missions complete</p>" +
    '<progress class="progress" max="' + total * 5 + '" value="' + stages + '" aria-label="' + name + ' stages reached"></progress>' +
    "<p>" + starText(1, 1) + " " + stars + " / " + maxStars + " skill stars</p>" +
    (unlocked ? "" : '<p class="muted">Workshop and Applied missions open after the Foundations readiness check.</p>') +
    '<div class="actions">' + action + "</div></section>";
}

export function homeView() {
  const [, id, step] = (academy.position ?? "").split("/");
  const resume = findModule(id);
  const summary = progressSummary();
  const unlocked = passedReadiness();
  const continueCard = resume
    ? '<div class="continue-card"><span>Continue where you left off</span><strong>' + esc(resume.title) + "</strong><span>" +
      levels[resume.level] + " · Stage " + (Number(step) + 1) + " of 5: " + phases[Number(step)] + '</span><div class="actions">' +
      '<button class="primary" data-route="' + esc(academy.position) + '">Continue where you left off</button></div></div>'
    : '<div class="continue-card"><span>New here?</span><strong>Start with atoms and radiation</strong><span>Foundations · Stage 1 of 5: Briefing</span>' +
      '<div class="actions"><button class="primary" data-route="academy/atoms/0">Start from zero</button></div></div>';
  const lastDeck = classroom().lastDeck;
  main.innerHTML = '<section class="panel mission-hero launch-hero"><p class="eyebrow">IAEA workshop companion</p><h1>Radiological Response Classroom</h1>' +
    "<p>" + (resume ? "Resume " + esc(resume.title) + " · " + phases[Number(step)]
      : "Build your knowledge from first principles, study the workshop, then practise independent decisions.") + "</p>" +
    continueCard +
    '<div class="overall"><label for="overall-progress"><span>Guided path progress</span><span>' + summary.percent + "%</span></label>" +
    '<progress class="progress" id="overall-progress" max="' + summary.totalStages + '" value="' + summary.stagesDone + '"></progress>' +
    '<div class="mission-stats"><span><strong>' + summary.byLevel.reduce((n, l) => n + l.completed, 0) + " / " + modules().length + "</strong> missions complete</span>" +
    "<span><strong>" + summary.byLevel.reduce((n, l) => n + l.stars, 0) + "</strong> skill stars</span>" +
    "<span><strong>" + summary.lessonStars + " / " + summary.lessonMax + "</strong> workshop mastery stars</span></div></div>" +
    '<div class="actions">' + navButton("academy/map", "Mission map") + navButton("academy/search", "Search course") + navButton("academy/progress", "Progress and notes") + "</div></section>" +
    '<h2 class="path-heading">Your path: Foundations → Workshop → Applied</h2>' +
    '<div class="level-grid">' + summary.byLevel.map(level => levelCard(level, level.level === 0 || unlocked)).join("") + "</div>" +
    panel("<h2>Workshop lessons</h2><p>" + summary.lessonsMastered + " of " + lessons.length + " lessons mastered · " + summary.lessonStars + " / " + summary.lessonMax + " mastery stars from the lesson challenges.</p>" +
      '<progress class="progress" max="' + summary.lessonMax + '" value="' + summary.lessonStars + '" aria-label="Workshop mastery stars"></progress>' +
      '<div class="actions">' + navButton("academy/lessons/0", "Browse workshop lessons") + (lastDeck === undefined ? "" : resumeDeck(lastDeck)) + "</div>") +
    panel('<h2>Quick access</h2><div class="quick-grid">' +
      [["academy/search", "Reference search", "Find a term, page or worked example"],
        ["academy/game/meridia", "MERIDIA capstone", "Solo staged decisions with a model comparison"],
        ["practice", "Facilitated tabletop", "Group exercise with timed releases"],
        ["academy/progress", "Progress backup", "Export or import your study record"]]
        .map(([route, title, note]) => '<button data-route="' + route + '"><span>' + title + "</span><small>" + note + "</small></button>").join("") +
      "</div>");
}
