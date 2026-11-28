// Facilitated MERIDIA tabletop: three injects, a shared response board, timed
// releases controlled from the instructor view, and a downloadable report.

import { injects, injectTools, facilitation, groups, decisionFields, finalFields, tabletopPages } from "../../data/tabletop.js";
import { main, esc, navButton, pageNav, heading, panel, download } from "../dom.js";
import { classroom, save, storageWorks } from "../store.js";
import { toolLinks } from "./reference.js";
import { route } from "../router.js";

const toIndex = (value, max) => (/^\d+$/.test(value ?? "") && Number(value) <= max ? Number(value) : 0);
const exercise = () => classroom().exercise;

const field = (key, label, help = "") =>
  '<label class="field">' + label + (help ? "<span>" + help + "</span>" : "") +
  '<textarea data-note="' + esc(key) + '">' + esc(classroom().board[key]) + "</textarea></label>";

function tabletopBoard(stage) {
  return '<aside class="panel tabletop-board"><h2>Response board</h2>' + groups.map(([k, label, help]) => field(stage + "-" + k, label, help)).join("") + "</aside>";
}

export function report(limit = 3) {
  const data = classroom();
  if (data.exercise.controlled) limit = Math.min(limit, data.exercise.released + 1);
  const val = k => data.board[k]?.trim() || "[pending]";
  const out = ["MERIDIA · Integrated tabletop exercise"];
  for (let s = 0; s < limit; s++) {
    out.push("", "INJECT " + (s + 1) + " · " + injects[s][0], injects[s][1]);
    for (const [k, l] of groups.slice(0, 2)) out.push(l + " — " + val(s + "-" + k));
    out.push("Priority decisions");
    for (let i = 0; i < 3; i++) {
      out.push("  Decision " + (i + 1));
      for (const [k, l] of decisionFields) out.push("    " + l + " — " + val(s + "-" + i + "-" + k));
    }
    out.push(groups[2][1] + " — " + val(s + "-" + groups[2][0]));
  }
  if (limit === 3) for (const [k, l] of finalFields) out.push("", l + " — " + val(k));
  return out.join("\n");
}

export function instructorView() {
  const ex = exercise();
  const entries = injects.map(([title], n) => {
    const [objective, outputs, prompts] = facilitation[n];
    return '<section class="panel"><h2>' + title + "</h2><p><strong>Focus</strong> " + objective +
      "</p><p><strong>Expected group outputs</strong> " + outputs + "</p><p><strong>Debrief prompts</strong> " + prompts + "</p>" +
      '<div class="actions">' + (n > ex.released
        ? '<button data-release="' + n + '" ' + (n === ex.released + 1 ? "" : "disabled") + ">Release update</button>"
        : navButton("practice/" + n + "/0", "Open released update")) + "</div></section>";
  }).join("");
  const minutes = ex.minutes ?? 10;
  main.innerHTML = panel(heading("MERIDIA tabletop", "Instructor view",
    "Choose an interval between updates and start the exercise. Updates release automatically on the timer. You can also release the next update early.") +
    '<label>Minutes per update <input id="release-minutes" type="number" min="1" max="120" value="' + minutes + '"></label>' +
    '<p id="release-clock" role="status"></p><div class="actions"><button data-timed-exercise>' +
    (ex.controlled ? "Restart timed session" : "Start timed session") + "</button>" +
    (ex.controlled ? "<button data-free-exercise>Return to self-paced mode</button>" : "") +
    navButton("practice", "Participant overview") + "</div>") + entries;
}

// Runs once a second, only while a tabletop screen is open (see router.js).
export function tabletopTick() {
  const ex = exercise();
  if (!ex.controlled) return;
  const clock = document.querySelector("#release-clock");
  const due = ex.due;
  if (!due) { if (clock) clock.textContent = "All updates released."; return; }
  const waiting = ex.released < injects.length - 1;
  const seconds = Math.ceil(Math.max(0, due - Date.now()) / 1000);
  if (clock) {
    const message = !waiting ? "All updates released." : seconds
      ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") + " until the next update."
      : "The next update is ready to release.";
    if (clock.textContent !== message) clock.textContent = message;
  }
  if (!seconds && waiting) {
    ex.released++;
    ex.due = ex.released < injects.length - 1 ? Date.now() + ex.minutes * 60000 : null;
    save();
    if (location.hash === "#practice/instructor") instructorView();
    else if (location.hash === "#practice" || main.querySelector("[data-awaiting-release]")) route(false);
  }
}

export function practiceView(rawStage, rawStep) {
  const stage = rawStage === "report" || rawStage === "preview" ? rawStage : rawStage === undefined ? null : toIndex(rawStage, 2);
  const step = toIndex(rawStep, 5);
  const ex = exercise();
  const released = ex.controlled ? ex.released : injects.length - 1;
  const stages = injects.map(([title], n) => n <= released
    ? navButton("practice/" + n + "/0", "Inject " + (n + 1) + " · " + title, stage === n)
    : "<button disabled>Inject " + (n + 1) + " · Awaiting release</button>");
  const tabs = pageNav([navButton("practice", "Overview", stage === null), ...stages,
    navButton("practice/report", "Final report", stage === "report"), navButton("practice/instructor", "Instructor view")], "Tabletop sections");
  const status = '<p id="save-status" class="save-status muted" role="status">' +
    (storageWorks() ? "Drafts stay in this browser." : "Browser storage unavailable. Download your report to keep your work.") + "</p>";
  if (stage === null) {
    main.innerHTML = panel(heading("Fictional tabletop", "MERIDIA exercise",
      "A sealed Cs-137 source went missing. Monitoring confirmed localized surface contamination near a possible container and police are investigating possible interference.") +
      "<p>Work through three incident updates. For each, update the response board and record three decisions with leads before comparing your work with the model response.</p>" +
      tabs + status);
    return;
  }
  if (stage === "report") {
    main.innerHTML = panel(heading("MERIDIA tabletop", "Final group report", "Summarize the response, record one unresolved interface and propose two improvements.") +
      tabs + status + finalFields.map(x => field(...x)).join("") +
      '<div class="actions"><button class="primary" data-export>Download report</button>' + navButton("practice/preview", "Preview report") + "</div>");
    return;
  }
  if (stage === "preview") {
    main.innerHTML = panel(heading("MERIDIA tabletop", "Report preview") +
      pageNav([navButton("practice/report", "Back to final report"), "<button data-export>Download report</button>"], "Report navigation") +
      '<pre class="output">' + esc(report()) + "</pre>");
    return;
  }
  if (stage > released) {
    main.innerHTML = panel(heading("MERIDIA tabletop", "Awaiting release", "This update will open when the timer ends or the instructor releases it.") +
      "<div data-awaiting-release>" + tabs + "</div>");
    return;
  }
  const [title, situation, model, gaps] = injects[stage];
  const prefix = "practice/" + stage + "/";
  let body;
  if (step === 0) {
    body = "<p>" + situation + "</p><h2>Decision references</h2>" + toolLinks(injectTools[stage]) +
      (stage ? '<details><summary>Earlier board updates</summary><div class="output">' + esc(report(stage)) + "</div></details>" : "");
  } else if (step === 1) {
    body = "<p>Update the response board with what changed and what needs a decision. The board remains available on the other pages of this update.</p>";
  } else if (step < 5) {
    body = decisionFields.map(([k, l]) => field(stage + "-" + (step - 2) + "-" + k, l)).join("");
  } else {
    body = "<ol>" + model.map(([a, l]) => "<li>" + a + " <strong>Lead</strong> " + l + ".</li>").join("") + "</ol><p>" + gaps + "</p>";
  }
  main.innerHTML = panel(heading("MERIDIA · Inject " + (stage + 1), title) + tabs +
    pageNav(tabletopPages.map((label, n) => navButton(prefix + n, label, n === step)), "Pages for this inject") + status) +
    '<div class="tabletop-layout">' + panel("<h2>" + tabletopPages[step] + "</h2>" + body + pageNav([
      step > 0 ? navButton(prefix + (step - 1), "Previous page") : "",
      step < 5 ? navButton(prefix + (step + 1), "Next page") : stage < 2 ? navButton("practice/" + (stage + 1) + "/0", "Next inject") : navButton("practice/report", "Final report")
    ], "Continue tabletop")) + tabletopBoard(stage) + "</div>";
}

export function bindTabletop() {
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const data = classroom();
    if (b.hasAttribute("data-timed-exercise")) {
      const minutes = Math.min(120, Math.max(1, Math.round(Number(document.querySelector("#release-minutes").value) || 10)));
      data.exercise = { controlled: true, released: 0, minutes, due: Date.now() + minutes * 60000 };
      save(); instructorView(); tabletopTick();
      return;
    }
    if (b.hasAttribute("data-free-exercise")) {
      data.exercise = {};
      save(); instructorView();
      return;
    }
    if (b.dataset.release !== undefined) {
      const next = Number(b.dataset.release);
      if (!data.exercise.controlled || next !== data.exercise.released + 1) return;
      data.exercise.released = next;
      data.exercise.due = next < injects.length - 1 ? Date.now() + data.exercise.minutes * 60000 : null;
      save(); instructorView(); tabletopTick();
      return;
    }
    if (b.hasAttribute("data-export")) download("MERIDIA-Tabletop-Report.txt", report());
  });
  document.addEventListener("input", e => {
    if (e.target.dataset?.note) {
      classroom().board[e.target.dataset.note] = e.target.value;
      save();
    }
  });
}
