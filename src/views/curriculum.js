// Guided-path missions: Foundations, Workshop and Applied, each taught in the
// same five stages (Briefing, Learn, See it, Practise, Debrief).

import { official } from "../../data/sources.js";
import { definitions } from "../../data/glossary.js";
import { foundations, monitoring, applied, workshopData, practiceTemplates, modelChecks, depthTopics } from "../../data/curriculum.js";
import { moduleOrder } from "../../data/decks.js";
import { main, esc, safeUrl, navButton, pageNav, heading, tag } from "../dom.js";
import { academy, save } from "../store.js";
import { handoverFields, calibration } from "./simulations.js";
import { phaseOf, sessionNumber } from "../course.js";

export const levels = ["Foundations", "Workshop", "Applied"];
export const phases = ["Briefing", "Learn", "See it", "Practise", "Debrief"];
export const rubric = ["Evidence cited", "Explicit uncertainty", "Responsible authority and partners", "Protection priority justification", "Review trigger"];

export function rubricScore(values) {
  return rubric.reduce((sum, _, i) => sum + ([0, 1, 2].includes(values[i]) ? values[i] : 0), 0);
}

// Abbreviations get an inline definition the first time they appear.
export const define = text => esc(text).replace(/\b(Bq|Gy|Sv|OIL|EAL|MSEL|ERF|USIE|RANET|IEC)\b/g, (word, _, at, whole) =>
  whole.slice(0, at).includes(word) ? word : '<abbr title="' + esc(definitions[word]) + '">' + word + "</abbr>");

export const makeModule = (id, level, title, role, source, section, summary, example, error, task, visual, game) =>
  ({ id, level, title, role, source: official[source]?.[0] + " · " + section, url: official[source]?.[1], summary, example, error, task, visual, game });

let cachedModules = null;
export function modules() {
  if (cachedModules) return cachedModules;
  const byId = new Map(workshopData.map(([id, ...rest]) => [id, makeModule(id, 1, ...rest)]));
  const monitoringModule = makeModule(...monitoring);
  byId.set(monitoringModule.id, monitoringModule);
  cachedModules = [
    ...foundations.map(args => makeModule(...args)),
    ...moduleOrder.map(id => byId.get(id)),
    ...applied.map(args => makeModule(...args))
  ];
  return cachedModules;
}
export const findModule = id => modules().find(m => m.id === id);

// The header every session screen shares with the other training hubs: where
// you are in the course, the title, a way back, and (for sessions) the stages.
export function sessionHead(kicker, title, closeRoute, tabs = "") {
  return '<header class="session-head"><div class="hrow"><div><p class="k">' + kicker + "</p><h1>" + title + "</h1></div>" +
    '<button class="x" data-route="' + esc(closeRoute) + '">Close</button></div>' + tabs + "</header>";
}
export const sessionKicker = m => {
  const phase = phaseOf(m);
  return "Phase " + phase.n + " · " + esc(phase.name) + " · Session " + sessionNumber(m);
};

export function depthMarkup(id) {
  const topics = depthTopics[id];
  return topics ? topics.map(([title, explanation, worked, task], n) => '<section id="' + id + "-topic-" + (n + 1) + '" class="callout"><h2>' + esc(title) + "</h2>" +
    tag("Workshop Interpretation", define(explanation)) + tag("Fictional Scenario Assumption", define(worked)) +
    "<p><strong>Practice</strong> " + define(task) + "</p></section>").join("") : "";
}

function structuredPractice(m) {
  const rows = practiceTemplates[m.id];
  if (!rows) return "";
  return "<h2>" + ({ exercise: "Exercise Builder", evaluation: "Observation Sheet", integration: "Six coordination mini-cases", "reading-context": "Foundations readiness check" }[m.id]) + "</h2>" +
    rows.map(([key, label]) => {
      const field = m.id + "-" + key;
      return '<label class="field">' + esc(label) + '<textarea dir="auto" data-academy-output="' + field + '">' + esc(academy.outputs[field]) + "</textarea></label>";
    }).join("");
}

function monitoringComparison(register) {
  const pairs = register.monitoringExactTextMatches;
  const d2 = register.decks.find(d => d.id === "d2-monitoring");
  const d3 = register.decks.find(d => d.id === "d3-monitoring");
  const locations = d => d.slides.filter(slide => !pairs.some(pair => pair[d.day === 2 ? "day2" : "day3"] === slide.page))
    .map(slide => "p. " + slide.page + " " + slide.topic).join("; ");
  return "<details><summary>How the two monitoring decks are combined</summary><p>" + pairs.length +
    " exact extracted-text matches share this mission. Visual equivalence remains open for review.</p><p>" + esc(d2.file) +
    " unmatched: " + esc(locations(d2)) + "</p><p>" + esc(d3.file) + " unmatched: " + esc(locations(d3)) +
    "</p><ol>" + pairs.map(pair => "<li>Day 2 p. " + pair.day2 + " ↔ Day 3 p. " + pair.day3 + "</li>").join("") + "</ol></details>";
}

// The deep reference view and the monitoring comparison list individual
// source pages, so they need the lazily loaded register.
export const moduleNeedsRegister = (m, step) => academy.deep || (m.id === "monitoring" && step === 1);

export function renderModule(m, step, reference = false, register = null) {
  if (!reference) {
    academy.position = "academy/" + m.id + "/" + step;
    academy.progress[m.id] = Math.max(academy.progress[m.id] ?? 0, step);
    save();
  }
  const adjacent = modules();
  const next = adjacent[adjacent.findIndex(item => item.id === m.id) + 1];
  const decks = register ? register.decks.filter(d => d.module === m.id) : [];
  const notes = '<label class="field">Study notes<textarea dir="auto" data-academy-note="' + m.id + '">' + esc(academy.notes[m.id]) + "</textarea></label>";
  const learning = tag("Workshop Interpretation", define(m.summary)) +
    '<div id="' + m.id + '-worked">' + tag("Fictional Scenario Assumption", define(m.example)) + "</div><p><strong>Common error</strong> " + define(m.error) + "</p>" +
    tag("Official IAEA Source", '<a href="' + esc(safeUrl(m.url)) + '">' + esc(m.source) + "</a>") +
    tag("Maldives Local Application", "Verify named authority, callout route, and any transport or receiving capability relevant to this topic.");
  const refs = decks.map(d => "<details open><summary>" + esc(d.file) + " · " + d.slides.length + " pages</summary><ol>" +
    d.slides.map(p => '<li id="' + d.id + "-p" + p.page + '" value="' + p.page + '">' + esc(p.topic) + " <small>" +
      esc(p.visualOnlyPendingReview ? "Visual review pending. This record identifies the source page." : "Instructional coverage for this page remains pending review.") +
      "</small>" + (p.teachingRoute ? navButton(p.teachingRoute.slice(1), "Open related teaching section") : "") + "</li>").join("") + "</ol></details>").join("");
  const visual = '<div class="academy-visual">' + m.visual.map(node => {
    const [label, value] = node.split("|");
    return "<details open><summary>" + esc(label) + "</summary><p>" + define(value) + "</p></details>";
  }).join("") + "</div>";
  const output = '<label class="field">Your decision or worked answer<textarea dir="auto" data-academy-output="' + m.id + '">' + esc(academy.outputs[m.id]) + "</textarea></label>";
  const savedScores = JSON.parse(academy.outputs[m.id + "-rubric"]?.match(/^\[[0-2](,[0-2]){4}\]$/)?.[0] ?? "[0,0,0,0,0]");
  const score = rubric.map((criterion, i) => '<label class="field">' + criterion + "<select data-rubric>" +
    ["0 · Missing", "1 · Partial", "2 · Specific and defensible"].map((label, n) => '<option value="' + n + '" ' + (savedScores[i] === n ? "selected" : "") + ">" + label + "</option>").join("") +
    "</select></label>").join("");
  const capstone = ["island-brief", "meridia"].includes(m.id);
  const content = [
    "<p>" + esc(m.task) + "</p>",
    learning + depthMarkup(m.id) + (m.id === "monitoring" && register ? monitoringComparison(register) : "") + (academy.deep ? refs : ""),
    visual + tag("Fictional Scenario Assumption", define(m.example)),
    "<p>" + define(m.task) + "</p>" + structuredPractice(m) + output + (m.game ? navButton("academy/game/" + m.game, "Play simulation") : ""),
    "<p>Review your answer against each criterion. This is a learner or instructor self-assessment.</p>" + output +
      (capstone ? handoverFields(m.id, "reason") + (m.id === "island-brief" ? handoverFields(m.id, "local") : "") + calibration(m.id) : "") +
      (modelChecks[m.id] ? "<details><summary>Compare with the model</summary><p>" + esc(modelChecks[m.id]) + "</p></details>" : "") + score +
      '<button data-score-rubric="' + m.id + '">Save rubric score</button><p id="academy-status" role="status">' +
      (academy.scores[m.id] === undefined ? "" : academy.scores[m.id] + " / 10") + "</p>"
  ][step];
  const prefix = "academy/" + m.id + "/";
  const routeFor = n => prefix + n + (reference ? "/reference" : "");
  main.innerHTML = '<article class="panel academy-stage">' +
    sessionHead(sessionKicker(m) + " · " + phases[step] + (m.role && m.role !== "All roles" ? " · " + esc(m.role) : ""), esc(m.title), "sessions#" + phaseOf(m).id,
      '<div class="mission-stage-tabs">' + pageNav(phases.map((name, n) => navButton(routeFor(n), name, n === step)), "Mission stages") + "</div>") +
    "<button data-academy-depth>" + (academy.deep ? "Concise study view" : "Deep reference view") + '</button><button data-dv-input aria-pressed="false">Thaana input</button>' + content +
    (academy.deep && step !== 1 ? refs : "") + notes +
    '<div class="academy-steps">' + pageNav([step ? navButton(routeFor(step - 1), "Back") : "", navButton("academy/search", "Index"),
      step < 4 ? navButton(routeFor(step + 1), phases[step + 1]) : m.id === "reading-context" ? navButton("academy/readiness", "Take readiness check")
        : next ? navButton("academy/" + next.id + "/0", "Next mission") : navButton("academy/map", "Mission map")], "Continue mission") + "</div></article>";
}
