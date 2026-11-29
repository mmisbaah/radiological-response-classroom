// Reference toolkit, source list and glossary.

import { toolkit, guidePages } from "../../data/toolkit.js";
import { sources } from "../../data/sources.js";
import { terms } from "../../data/glossary.js";
import { main, esc, safeUrl, navButton, pageNav, heading, panel, updateRegion } from "../dom.js";

// One Reference section, like the other hubs: guides, glossary, sources, quiz.
const refTabs = active => '<header class="page-head"><p class="eyebrow">Reference</p><h1>' +
  ({ reference: "IAEA guidance", terms: "Glossary", refs: "Sources", "toolkit/check": "Reference quiz" }[active]) + "</h1></header>" +
  '<div class="ref-tabs">' + pageNav([["reference", "Guides"], ["terms", "Glossary"], ["refs", "Sources"], ["toolkit/check", "Quiz"]]
    .map(([route, label]) => navButton(route, label, route === active)), "Reference sections") + "</div>";

export const toolkitItem = id => toolkit.find(item => item[0] === id);

export function toolLinks(ids) {
  return '<div class="actions">' + ids.map(id => '<button data-tool="' + esc(id) + '">' + esc(toolkitItem(id)[1]) + "</button>").join("") + "</div>";
}

// Source citations always render escaped, with only http(s) targets.
export function sourceLink([label, url]) {
  return '<li><a href="' + esc(safeUrl(url)) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + "</a></li>";
}

export function toolReference(id, requestedPage) {
  const index = toolkit.findIndex(item => item[0] === id);
  if (index >= 0) {
    const [, title, category, question, blocks, ...refs] = toolkit[index];
    const pages = guidePages[id];
    const page = requestedPage === "summary" ? "summary" : Number(requestedPage ?? 0);
    const current = page === "summary" || (Number.isInteger(page) && page >= 0 && page < pages.length) ? page : 0;
    const prefix = "toolkit/" + id + "/";
    const sections = pageNav([...pages.map(([label], n) => navButton(prefix + n, label, n === current)),
      navButton(prefix + "summary", "Quick recap", current === "summary")], "Guide sections");
    let body;
    if (current === "summary") {
      body = "<h2>Quick recap</h2>" + blocks.map(([label, copy]) => "<h3>" + label + "</h3><p>" + copy + "</p>").join("");
    } else {
      const [, topic, explanation, points, example] = pages[current];
      body = '<p class="eyebrow">Section ' + (current + 1) + " of " + pages.length + "</p><h2>" + topic + "</h2><p>" + explanation + "</p>" +
        "<ul>" + points.map(point => "<li>" + point + "</li>").join("") + "</ul>" +
        '<div class="callout"><strong>Workshop example</strong><p>' + example + "</p></div>";
    }
    main.innerHTML = panel(heading(category, title, question) + sections) + panel(body +
      pageNav([navButton("reference", "All guides"),
        current === "summary" ? navButton(prefix + (pages.length - 1), "Previous section") : current > 0 ? navButton(prefix + (current - 1), "Previous section") : "",
        current === "summary" ? "" : current < pages.length - 1 ? navButton(prefix + (current + 1), "Next section") : navButton(prefix + "summary", "Quick recap"),
        current === "summary" && index + 1 < toolkit.length ? navButton("toolkit/" + toolkit[index + 1][0], "Next guide") : ""], "Guide navigation") +
      "<details><summary>Original sources</summary><ul>" + refs.map(n => sourceLink(sources[n])).join("") + "</ul></details>");
    return;
  }
  main.innerHTML = refTabs("reference") + panel(heading("Official guidance", "Reference toolkit", "Open any guide to read its workshop-relevant guidance, worked examples and quick recap here.") +
    '<ul class="guide-index">' + toolkit.map(([key, title, category]) => "<li>" + navButton("toolkit/" + key, esc(title)) + "<small>" + esc(category) + "</small></li>").join("") + "</ul>" +
    pageNav([navButton("refs", "Source list"), navButton("toolkit/check", "Reference quiz")], "Reference navigation"));
}

export function referenceQuiz() {
  main.innerHTML = refTabs("toolkit/check") + panel(heading("Reference toolkit", "Check your understanding", "Which guide helps explain whether a measurement matches a protective-action trigger?") +
    '<div class="options"><button data-reference-answer="criteria">GSG-2</button><button data-reference-answer="public">GSG-14</button><button data-reference-answer="international">USIE</button></div><p id="tool-feedback" role="status" class="feedback"></p>' +
    navButton("toolkit", "Guide index"));
}

export function referencesView() {
  main.innerHTML = refTabs("refs") + '<div class="panel"><h1>Sources and further reading</h1><h2>Workshop materials</h2><ul>' +
    "<li><strong>Day 1</strong> · EPR goals, framework, security threats, roles, interfaces, IAEA support and course logistics.</li>" +
    "<li><strong>Day 2</strong> · Hazard assessment, activation, plans, response facilities, initial priorities, worker protection, coordination and monitoring.</li>" +
    "<li><strong>Day 3</strong> · Monitoring, contamination management, evidence, drills, exercises and evaluation.</li>" +
    "<li><strong>Day 4</strong> · Public communication, integrated response, lessons from emergencies and the MERIDIA tabletop briefing.</li>" +
    "</ul><h2>Official guidance</h2><ul>" + sources.map(sourceLink).join("") + "</ul></div>";
}

export function termRows(query) {
  const q = String(query ?? "").toLowerCase().trim();
  return Object.entries(terms).filter(([t, d]) => (t + " " + d).toLowerCase().includes(q));
}

function showTerms(query) {
  const rows = termRows(query);
  updateRegion("#term-list", rows.map(([t, d]) => "<dt>" + esc(t) + "</dt><dd>" + esc(d) + "</dd>").join(""));
  const count = document.querySelector("#term-count");
  if (count) count.textContent = rows.length ? rows.length + " terms" : "No matching terms";
}

export function glossaryView() {
  main.innerHTML = refTabs("terms") + '<div class="panel"><h1>Glossary</h1><label class="field">Find a term<input type="search" id="term-search" placeholder="Try dose or contamination"></label>' +
    '<p id="term-count" class="muted" role="status"></p><dl class="terms" id="term-list"></dl></div>';
  showTerms("");
}

export function bindReference() {
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-reference-answer]");
    if (!b) return;
    const feedback = document.querySelector("#tool-feedback");
    const correct = b.dataset.referenceAnswer === "criteria";
    feedback.className = "feedback " + (correct ? "correct" : "incorrect");
    feedback.textContent = correct
      ? "Correct. GSG-2 explains how measurable criteria support protective decisions."
      : "Try again. Look for guidance on interpreting measurable criteria for protective decisions.";
  });
  document.addEventListener("input", e => {
    if (e.target.id === "term-search") showTerms(e.target.value);
  });
}
