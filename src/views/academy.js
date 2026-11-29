// Guided-path screens: mission map, reference search, progress backup and the
// Foundations readiness check.

import { lessons, courseGroups } from "../../data/lessons.js";
import { sources } from "../../data/sources.js";
import { terms, definitions } from "../../data/glossary.js";
import { injects } from "../../data/tabletop.js";
import { readinessItems } from "../../data/simulations.js";
import { decks } from "../../data/decks.js";
import { depthTopics } from "../../data/curriculum.js";
import { main, esc, safeUrl, navButton, pageNav, heading, panel, updateRegion, setStatus, download } from "../dom.js";
import { academy, save, replaceAcademy, parsePack, exportPack, exportMarkdown } from "../store.js";
import { levels, modules, findModule, renderModule, moduleNeedsRegister, rubricScore } from "./curriculum.js";
import { gameView, completeFields } from "./simulations.js";
import { lessonSlides, slideRoute } from "./lessons.js";
import { homeView } from "./home.js";
import { auditView } from "./review.js";
import { applyTheme } from "../theme.js";
import { route, withRegister } from "../router.js";
import { sessionSlidesView, sessionStart } from "./slides.js";

// ---------- Mission map ----------

export function academyMap() {
  main.innerHTML = panel(heading("Guided path", "Mission map", "Choose a level. Each mission follows the same five stages.") +
    navButton("academy/search", "Filter reference index") + navButton("academy/audit", "Source verification") + navButton("academy/lessons/0", "Original workshop slides")) +
    levels.map((level, i) => panel("<h2>" + level + "</h2><ol>" + modules().filter(m => m.level === i)
      .map(m => "<li>" + navButton(sessionStart(m.id), esc(m.title)) + "</li>").join("") + "</ol>")).join("") +
    panel("<h2>Workshop lessons and slide decks</h2><p>The ten original workshop lessons, each with a slide deck and a three-question mastery challenge.</p>" +
      pageNav(courseGroups.map(([label], n) => navButton("academy/lessons/" + n, label)), "Workshop days"));
}

// ---------- Reference index ----------

export const typeLabels = {
  Mission: "Lesson Explanation", Practice: "Practice Activity", "Worked Example": "Worked Example",
  "IAEA reference": "IAEA Official Reference", "Source page": "Source PDF Page", Scenario: "Practice Activity"
};
let searchType = "";

export function fullIndex(register) {
  const rows = [];
  for (const m of modules()) {
    const moduleDecks = register.decks.filter(d => d.module === m.id);
    const day = moduleDecks.map(d => d.day).join(" ");
    const files = moduleDecks.map(d => d.file).join(" ");
    const refs = moduleDecks.map(d => d.file + " · pp. 1–" + d.slides.length).join(" / ");
    const metadata = { day, files, role: m.role ?? "All roles" };
    rows.push({ ...metadata, type: "Mission", title: m.title, body: [m.summary, m.source, m.example, m.task].join(" "), ref: refs, route: "academy/" + m.id + "/1/reference" });
    rows.push({ ...metadata, type: "Practice", title: m.title + " practice", body: m.task + " " + m.summary, ref: refs, route: "academy/" + m.id + "/3/reference" });
    rows.push({ ...metadata, type: "Worked Example", title: m.title + " worked example", body: m.example, ref: refs, route: "academy/" + m.id + "/1/" + m.id + "-worked" });
    (depthTopics[m.id] ?? []).forEach(([title, body, example, task], n) =>
      rows.push({ ...metadata, type: "Mission", title, body: body + " " + example + " " + task, ref: refs, route: "academy/" + m.id + "/1/" + m.id + "-topic-" + (n + 1) }));
    for (const d of moduleDecks) for (const p of d.slides) {
      rows.push({ ...metadata, day: String(d.day), files: d.file, type: "Source page", title: p.topic, body: d.file, ref: d.file + " · p. " + p.page,
        route: (p.teachingRoute ?? p.route).slice(1), citationRoute: p.route.slice(1) });
    }
  }
  for (const [title, body] of Object.entries({ ...terms, ...definitions })) rows.push({ type: "Definition", title, body, route: "terms" });
  for (let i = 0; i < lessons.length; i++) {
    for (const [n, [title, body]] of lessonSlides(i).entries()) rows.push({ type: "Slide", title, body: body.replace(/<[^>]+>/g, " "), route: slideRoute(i, n) });
  }
  for (const [title, url] of sources) rows.push({ type: "IAEA reference", title, body: title, url, route: "refs" });
  for (const [i, [title, body]] of injects.entries()) rows.push({ type: "Scenario", title, body, route: "practice/" + i + "/0" });
  rows.push({ type: "IAEA reference", title: "Requirements 10 and 13 · paragraph 5.69", body: "Public communication and fallback channels. 5.69", url: sources[0][1], route: "academy/communication/1/reference" });
  return rows;
}

let indexCache = null;
export function searchAcademy(register, query = "", day = "", role = "", file = "") {
  indexCache ??= fullIndex(register);
  const q = query.toLowerCase().trim();
  const hits = text => q.split(/\s+/).every(token => text.toLowerCase().includes(token));
  return indexCache.filter(r => (!day || r.day?.split(" ").includes(day)) && (!role || r.role === role) && (!file || r.files?.includes(file)) &&
      hits(r.title + " " + r.body + " " + (r.ref ?? "")))
    .sort((a, b) => Number(b.title.toLowerCase().includes(q)) - Number(a.title.toLowerCase().includes(q)));
}

export function resultExcerpt(row, query) {
  const value = [row.title, row.body, row.ref].filter(Boolean).join(" · ").replace(/\s+/g, " ");
  const q = query.trim();
  const lower = value.toLowerCase();
  const phrase = q.toLowerCase();
  const match = q && (lower.includes(phrase) ? q : q.split(/\s+/).find(token => lower.includes(token.toLowerCase())));
  const cursor = match ? lower.indexOf(match.toLowerCase()) : -1;
  const start = Math.max(0, cursor - 42);
  const excerpt = value.slice(start, start + 146);
  const at = cursor - start;
  const content = cursor < 0 ? esc(excerpt)
    : esc(excerpt.slice(0, at)) + "<mark>" + esc(excerpt.slice(at, at + match.length)) + "</mark>" + esc(excerpt.slice(at + match.length));
  return (start ? "…" : "") + content + (start + excerpt.length < value.length ? "…" : "");
}

function searchView(register) {
  searchType = "";
  const roles = [...new Set(modules().map(m => m.role ?? "All roles"))];
  const options = (all, values) => '<option value="">' + all + "</option>" + values.map(x => "<option>" + esc(x) + "</option>").join("");
  main.innerHTML = panel(heading("Reference index", "Search the classroom") +
    '<label class="field">Topic<input id="academy-query" type="search" placeholder="OIL, worker briefing, 5.69"></label>' +
    '<div class="academy-filters"><label>Day<select id="academy-day">' + options("All days", [1, 2, 3, 4]) + "</select></label>" +
    '<label>Role<select id="academy-role">' + options("All roles", roles) + "</select></label>" +
    '<label>Presentation<select id="academy-file">' + options("All presentations", decks.map(d => d.file)) + "</select></label></div>" +
    '<div id="academy-results"></div>');
  showAcademyResults(register);
}

export function showAcademyResults(register) {
  const value = id => document.querySelector("#academy-" + id)?.value ?? "";
  if (!document.querySelector("#academy-results")) return;
  const rows = searchAcademy(register, value("query"), value("day"), value("role"), value("file"));
  const label = r => typeLabels[r.type] ?? r.type;
  const kinds = [...new Set(rows.map(label))];
  const chips = ["", ...kinds].map(type => '<button data-search-type="' + esc(type) + '" aria-pressed="' + (type === searchType) + '">' + (esc(type) || "All types") + "</button>").join("");
  const filtered = rows.filter(r => !searchType || label(r) === searchType);
  updateRegion("#academy-results", '<div class="actions">' + chips + '</div><p role="status">' + filtered.length +
    " matches. Up to 12 per type are shown.</p>" + kinds.filter(type => !searchType || type === searchType).map(type =>
      '<ul class="search-results">' + filtered.filter(r => label(r) === type).slice(0, 12).map(r =>
        '<li><span class="result-badge">' + esc(type) + "</span>" + navButton(r.route, esc(r.title)) +
        "<p>" + resultExcerpt(r, value("query")) + "</p>" + (r.url ? '<a href="' + esc(safeUrl(r.url)) + '">Official publication</a>' : "") +
        (r.ref ? "<details><summary>Source citation</summary><small>" + esc(r.ref) + "</small>" + (r.citationRoute ? navButton(r.citationRoute, "Open source record") : "") + "</details>" : "") +
        "</li>").join("") + "</ul>").join(""));
}

// ---------- Progress and backup ----------

function progressView() {
  main.innerHTML = panel(heading("Your study record", "Progress and notes", "Export before moving devices. Import replaces the study record in this browser.") +
    '<div class="actions"><button data-academy-export="json">Export JSON</button><button data-academy-export="md">Export Markdown</button></div>' +
    '<label class="field">Import JSON or Markdown<input type="file" id="academy-import" accept=".json,.md"></label><p id="academy-status" role="status"></p>' +
    "<ul>" + modules().filter(m => academy.notes[m.id] || academy.scores[m.id] !== undefined).map(m => "<li>" + navButton("academy/" + m.id + "/4", esc(m.title)) +
      (academy.scores[m.id] === undefined ? "" : " · " + academy.scores[m.id] + "/10 on rubric") + "</li>").join("") + "</ul>");
}

// ---------- Readiness check ----------

export function passedReadiness() {
  return readinessItems.every((q, i) => academy.outputs["readiness-" + i] === String(q[2]));
}

function readinessBody() {
  return readinessItems.map(([prompt, options, answer, id, feedback], i) => {
    const selected = academy.outputs["readiness-" + i];
    return '<fieldset class="assessment-question"><legend>' + esc(prompt) + "</legend>" + options.map((label, n) =>
      '<button data-ready="' + i + '" data-choice="' + n + '" aria-pressed="' + (selected === String(n)) + '">' + esc(label) + "</button>").join("") +
      (selected !== undefined && selected !== String(answer) ? "<p>" + esc(feedback) + "</p>" + navButton("academy/" + id + "/1", "Review " + findModule(id).title) : "") + "</fieldset>";
  }).join("") + pageNav([passedReadiness() ? navButton("academy/monitoring/0", "Start guided Emergency Monitoring") : "",
    navButton("academy/search", "Open Reference Index")], "Readiness navigation");
}

function readinessView() {
  main.innerHTML = panel(heading("Foundations", "Readiness check",
    "Answer all three questions to enter guided Workshop and Applied study. You can browse the Reference Index at any time.") +
    '<div id="readiness">' + readinessBody() + "</div>");
}

// ---------- Routing within the academy ----------

export function academyRoute(id, step, sourcePage) {
  if (id === "audit") return withRegister(auditView);
  if (id === "readiness") return readinessView();
  if (id === "map") return academyMap();
  if (id === "search") return withRegister(searchView, "Loading the reference index…");
  if (id === "progress") return progressView();
  if (id === "game") return gameView(step);
  const m = findModule(id);
  if (!m) return homeView();
  if (step === "slides") return m.level > 0 && !passedReadiness() ? readinessView() : sessionSlidesView(m, sourcePage);
  if (m.level > 0 && !sourcePage && !passedReadiness()) return readinessView();
  if (sourcePage) academy.deep = true;
  const stage = /^[0-4]$/.test(step ?? "") ? Number(step) : 0;
  const reference = Boolean(sourcePage);
  const scrollToSource = () => {
    if (sourcePage) requestAnimationFrame(() => document.getElementById(sourcePage)?.scrollIntoView({ block: "center" }));
  };
  if (moduleNeedsRegister(m, stage)) {
    return withRegister(register => { renderModule(m, stage, reference, register); scrollToSource(); });
  }
  renderModule(m, stage, reference);
  scrollToSource();
  return undefined;
}

// ---------- Events ----------

export function bindAcademy() {
  document.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.academyExport) {
      const markdown = button.dataset.academyExport === "md";
      download("classroom-progress." + (markdown ? "md" : "json"), markdown ? exportMarkdown() : exportPack());
      return;
    }
    if (button.hasAttribute("data-academy-depth")) {
      academy.deep = !academy.deep;
      save();
      route(false);
      return;
    }
    if (button.hasAttribute("data-score-rubric")) {
      const id = button.dataset.scoreRubric;
      if (["meridia", "island-brief"].includes(id) && (!completeFields(id, "reason") ||
          (id === "island-brief" && !completeFields(id, "local")) || academy.outputs[id + "-calibrated"] !== "yes")) {
        setStatus("#academy-status", "Complete the handover fields and compare your work with the examples before scoring.");
        return;
      }
      const values = [...document.querySelectorAll("[data-rubric]")].map(s => Number(s.value));
      academy.scores[id] = rubricScore(values);
      academy.outputs[id + "-rubric"] = JSON.stringify(values);
      save();
      setStatus("#academy-status", academy.scores[id] + " / 10");
      return;
    }
    if (button.dataset.ready !== undefined) {
      academy.outputs["readiness-" + button.dataset.ready] = button.dataset.choice;
      save();
      updateRegion("#readiness", readinessBody(), '[data-ready="' + button.dataset.ready + '"][data-choice="' + button.dataset.choice + '"]');
      return;
    }
    if (button.dataset.searchType !== undefined) {
      searchType = button.dataset.searchType;
      withRegister(register => showAcademyResults(register));
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "academy-query") {
      searchType = "";
      withRegister(register => showAcademyResults(register));
    }
    for (const [attr, key] of [["academyNote", "notes"], ["academyOutput", "outputs"]]) {
      if (t.dataset?.[attr]) {
        academy[key][t.dataset[attr]] = t.value;
        save();
      }
    }
  });

  document.addEventListener("change", async e => {
    const t = e.target;
    if (["academy-day", "academy-role", "academy-file"].includes(t.id)) withRegister(register => showAcademyResults(register));
    if (t.id === "academy-import" && t.files.length) {
      try {
        replaceAcademy(parsePack(await t.files[0].text()));
        applyTheme();
        setStatus("#academy-status", "Progress imported.");
      } catch (error) {
        setStatus("#academy-status", "Import failed: " + error.message);
      }
    }
  });
}
