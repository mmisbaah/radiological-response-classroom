// Decision simulations and the solo MERIDIA capstone.

import { games, branchFeedback, recoveries, soloRoles, localFlags, siteFunctions, siteAreas } from "../../data/simulations.js";
import { injects } from "../../data/tabletop.js";
import { main, esc, navButton, pageNav, heading, tag, updateRegion, setStatus } from "../dom.js";
import { academy, save } from "../store.js";
import { modules, rubric, sessionHead, sessionKicker } from "./curriculum.js";
import { stageTabs } from "./slides.js";
import { academyMap } from "./academy.js";
import { viewInterval, clearViewTimer } from "../router.js";

export function gameState(id) {
  try { return JSON.parse(academy.games[id] ?? "{}"); } catch { return {}; }
}
export function saveGame(id, patch) {
  academy.games[id] = JSON.stringify({ ...gameState(id), ...patch });
  save();
}

// ---------- Shared capstone fields ----------

export function handoverFields(id, kind) {
  const labels = kind === "local" ? localFlags : rubric;
  return labels.map((label, i) => {
    const key = id + "-" + kind + "-" + i;
    return '<label class="field">' + (kind === "local" ? "[Maldives Local Application] Requires verification · " : "") + esc(label) +
      '<textarea dir="auto" data-academy-output="' + key + '">' + esc(academy.outputs[key]) + "</textarea></label>";
  }).join("");
}
export function completeFields(id, kind) {
  return (kind === "local" ? localFlags : rubric).every((_, i) => academy.outputs[id + "-" + kind + "-" + i]?.trim());
}
export function calibration(id) {
  const scenario = id === "meridia" ? "the initial alert, worker record and receiving confirmation" : "the conflicting reports, weather delay and receiving confirmation";
  return '<section><h2>Calibrate your handover</h2><div class="academy-visual">' + [
    ["Weak · 0/10", "Proceed now. The team should be ready. No evidence, owner or review point is given."],
    ["Partial · 4/10", "The route is delayed and reception is uncertain. Ask coordination to check. This identifies a problem, but leaves the protection rationale, acceptance evidence and review trigger incomplete."],
    ["Defensible · 10/10", "Cite " + scenario + ". Record missing evidence separately. Name who authorizes the action and who confirms reception. Justify the protection priority and identify a confirmed change that triggers review."]
  ].map(([label, example]) => '<div class="callout"><strong>' + label + "</strong><p>" + example + "</p></div>").join("") +
    '</div><label><input type="checkbox" id="calibration-confirm" ' + (academy.outputs[id + "-calibrated"] === "yes" ? "checked" : "") +
    "> I compared my handover with the examples and applied the five criteria.</label></section>";
}
function decisionSnapshot(id) {
  return rubric.map((label, i) => label + " — " + academy.outputs[id + "-reason-" + i]).join("\n");
}

// ---------- Branching decision games ----------

function decisionsMarkup(id, questions, state) {
  const answers = state.answers ?? {};
  return questions.map(([prompt, options, correct, consequence], i) => {
    if (i > 0 && answers[i - 1] === undefined) return "";
    const changed = i > 0 && answers[0] !== questions[0][2];
    const nextPrompt = changed ? ({
      alert: "Dispatch asks for a correction. The primary channel now fails. How do you contact the receiving team?",
      survey: "The briefing combined unlike readings. How do you record the unmeasured waiting area?",
      press: "The unapproved statement has circulated. How do you issue an authorized correction?",
      island: "Dispatch has no confirmed route or reception. What must change before proceeding?"
    }[id] ?? prompt) : prompt;
    return '<section class="callout"><h2>' + esc(nextPrompt) + '</h2><div class="options">' + options.map((option, n) =>
      '<button data-game="' + id + '" data-game-question="' + i + '" data-game-option="' + n + '" aria-pressed="' + (answers[i] === n) + '">' + esc(option) + "</button>").join("") +
      "</div>" + (answers[i] === undefined ? "" : '<p role="status">' + esc(branchFeedback[id]?.[i]?.[answers[i]] ?? consequence) + "</p>") + "</section>";
  }).join("");
}

function branchMarkup(id, state) {
  const answers = state.answers ?? {};
  const questions = games[id][3];
  const first = answers[0];
  const second = answers[1];
  const failed = questions.some(([, , correct], i) => answers[i] !== undefined && answers[i] !== correct);
  const [label, action] = recoveries[id];
  const recovery = state.recovered === true;
  return (first !== undefined && first !== questions[0][2]
    ? '<div class="callout"><strong>Changed situation</strong><p>' + esc(branchFeedback[id][0][first]) + "</p><p>Account for this unresolved issue in your next decision.</p></div>" : "") +
    (second !== undefined && failed
      ? '<section class="callout"><h2>' + label + "</h2><p>" + esc(action) + "</p>" +
        '<label class="field">Recovery record<textarea dir="auto" data-academy-output="' + id + '-recovery">' + esc(academy.outputs[id + "-recovery"]) + "</textarea></label>" +
        '<button data-recover="' + id + '">Record recovery</button><p id="recovery-status" role="status">' + (recovery ? "Recovery recorded. Compare it with the action above." : "") + "</p></section>"
      : "");
}

function siteMarkup(state) {
  const positions = state.positions ?? {};
  const update = state.blocked === true;
  return '<div class="academy-visual site-board" aria-label="Fictional response site">' + siteAreas.map(area =>
    '<section class="callout" data-drop-area="' + area + '"><strong>' + area + "</strong><p>" +
    siteFunctions.filter((_, i) => positions[i] === area).join(", ") + '</p><button data-site-drop="' + area + '" ' + (state.picked === undefined ? "disabled" : "") + ">Place here</button></section>").join("") + "</div>" +
    '<p>Select a function and tap a location, drag it, or use the menus below.</p><div class="actions">' +
    siteFunctions.map((name, i) => '<button class="site-piece" draggable="true" data-site-drag="' + i + '" data-site-pick="' + i + '" aria-pressed="' + (state.picked === i) + '">' + name + "</button>").join("") + "</div>" +
    "<p>" + (update ? "Update: East road is blocked. Reconfigure staging and brief all teams." : "Place three functions, then reveal the route update.") +
    "</p>" + siteFunctions.map((f, i) => '<label class="field">' + f + '<select data-site-place="' + i + '"><option>Choose location</option>' +
      siteAreas.map(a => "<option " + (positions[i] === a ? "selected" : "") + ">" + a + "</option>").join("") + "</select></label>").join("") +
    "<button data-site-commit>" + (update ? "Commit revised layout" : "Commit initial layout") + "</button>" +
    (state.siteFeedback ? '<p role="status">' + esc(state.siteFeedback) + "</p>" : "");
}

const playMarkup = (id, state) => (id === "site" ? siteMarkup(state) : decisionsMarkup(id, games[id][3], state) + branchMarkup(id, state));

function debriefMarkup(id, state) {
  const score = games[id][3].map(([, , correct], i) => state.answers?.[i] === correct);
  const stars = id === "site"
    ? (state.solved ? "Layout and adaptation ★" : "Review the placement")
    : score.map((pass, i) => pass ? "★ " + ["Evidence use", "Decision justification"][i] : "☆ Replay " + ["evidence use", "decision justification"][i]).join(" · ");
  return "<strong>Debrief</strong><p>" + esc(stars) + "</p><p>Use the mission rubric to review your written justification.</p>";
}

// Routine choices update only the play area and the debrief, not the page.
function refreshGame(id, focusSelector) {
  const state = gameState(id);
  if (!document.querySelector("#game-play")) return gameView(id);
  updateRegion("#game-play", playMarkup(id, state), focusSelector);
  updateRegion("#game-debrief", debriefMarkup(id, state));
  return undefined;
}

export function gameView(id) {
  if (id === "meridia") return meridiaView();
  if (!games[id]) return academyMap();
  const [title, brief, evidence] = games[id];
  const state = gameState(id);
  const fields = {
    alert: [["alert-report", "Location, time, observation, uncertainty and recipient"], ["alert-receipt", "Acknowledgment or escalation record"]],
    survey: [["survey-request", "Request missing evidence and explain why it matters"]],
    site: [["site-log", "Revised routes and who needs the update"]],
    press: [["press-initial", "Initial holding statement"], ["press-rumor", "Rumor response and approval route"],
      ["press-english", "Revised English update"], ["press-dhivehi", "Revised Dhivehi update"]],
    island: [["island-output", "Inter-island handover with verification owners"]]
  }[id];
  const module = modules().find(m => m.game === id);
  const fieldsMarkup = fields.map(([key, label]) => '<label class="field">' + label +
    "<textarea " + (key.endsWith("dhivehi") ? 'lang="dv" dir="rtl" data-native-direction="rtl" ' : 'dir="auto" ') + 'data-academy-output="' + key + '">' + esc(academy.outputs[key]) + "</textarea></label>").join("");
  main.innerHTML = '<article class="panel academy-stage">' + sessionHead((module ? sessionKicker(module) + " · " : "") + "Decision simulation", title, module ? "academy/" + module.id + "/3" : "sessions", module ? stageTabs(module, -1, n => "academy/" + module.id + "/" + n) : "") +
    tag("Fictional Scenario Assumption", brief) + '<button data-dv-input aria-pressed="false">Thaana input</button><h2>Inspect evidence</h2><div class="academy-visual">' +
    evidence.map(([label, value]) => "<details><summary>" + esc(label) + "</summary><p>" + esc(value) + "</p></details>").join("") + "</div>" +
    '<div id="game-play">' + playMarkup(id, state) + "</div><h2>Record your output</h2>" + fieldsMarkup +
    '<div class="mission-debrief" id="game-debrief">' + debriefMarkup(id, state) + "</div>" +
    pageNav([navButton("academy/" + module.id + "/4", "Open mission rubric"), navButton("academy/map", "Mission map")], "Simulation navigation") + "</article>";
  return undefined;
}

// ---------- Solo MERIDIA ----------

function roleEvidence(state, n) {
  const role = soloRoles[state.role];
  if (!role) return "";
  return tag("Fictional Scenario Assumption", esc(role[0])) + "<p><strong>Your responsibility</strong> " + esc(role[1]) + "</p>" +
    "<details><summary>Cross-check with another role</summary><p>" + esc(role[2]) + "</p></details>" +
    (n > 0 && state["resolved" + (n - 1)] === false ? '<div class="callout"><strong>Carry-over issue</strong><p>' +
      (n === 1 ? "Your earlier verification is unresolved. The next team cannot use it to confirm its assignment."
        : "The transfer or follow-up remains provisional. The receiving team asks who owns verification and when it will be reviewed.") + "</p></div>" : "");
}

function soloCountdown() {
  const clock = document.querySelector("#solo-countdown");
  if (!clock) { clearViewTimer("solo"); return; }
  const remaining = Math.ceil(((gameState("meridia").until ?? 0) - Date.now()) / 1000);
  if (remaining <= 0) meridiaView();
  else if (clock.textContent !== "Next update in " + remaining + " seconds.") clock.textContent = "Next update in " + remaining + " seconds.";
}

export function meridiaView() {
  const state = gameState("meridia");
  const n = Math.min(2, state.stage ?? 0);
  const [title, situation, model, gaps] = injects[n];
  const release = state.until ?? 0;
  const waiting = release > Date.now();
  const capstone = modules().find(m => m.id === "meridia");
  main.innerHTML = '<article class="panel academy-stage">' + sessionHead((capstone ? sessionKicker(capstone) + " · " : "") + "Solo capstone", "MERIDIA · " + title, "academy/meridia/3", capstone ? stageTabs(capstone, -1, n => "academy/meridia/" + n) : "") +
    '<button data-dv-input aria-pressed="false">Thaana input</button><label class="field">Your role<select id="solo-role" ' + (state.commit0 ? "disabled" : "") + "><option>Choose role</option>" +
    Object.keys(soloRoles).map(r => "<option " + (r === state.role ? "selected" : "") + ">" + r + "</option>").join("") + "</select></label>" +
    '<label class="field"><span>Optional delay between updates</span><select id="solo-delay"><option value="0">No clock</option><option value="60" ' + (state.delay === 60 ? "selected" : "") + ">60 seconds</option></select></label>" +
    "<p>Update " + (n + 1) + " / 3</p>" +
    (waiting ? '<p id="solo-countdown" role="status">The next inject opens when the countdown ends.</p><button data-solo-refresh>Check release</button>'
      : tag("Fictional Scenario Assumption", esc(situation)) + roleEvidence(state, n) +
        handoverFields("meridia-" + n, "reason") +
        '<label>Verification status <select id="solo-verified"><option value="pending">Still unresolved</option><option value="recorded" ' + (state["resolved" + n] === true ? "selected" : "") + ">Verification recorded in evidence above</option></select></label>" +
        '<button data-solo-commit="' + n + '">Commit decision</button>' +
        (state["commit" + n] ? '<section class="callout"><h2>Compare with the model</h2><ul>' + model.map(([a, b]) => "<li>" + esc(a) + " · " + esc(b) + "</li>").join("") +
          "</ul><p>" + esc(gaps) + "</p><p>Next update tests whether your log carries the decision forward.</p></section>" +
          (n < 2 ? "<button data-solo-next>Receive next inject</button>"
            : '<label class="field">Final handover<textarea dir="auto" data-academy-output="meridia">' + esc(academy.outputs.meridia) + "</textarea></label>" + navButton("academy/meridia/4", "Capstone debrief")) : "")) +
    "<details><summary>Decision log</summary><ol>" + injects.map((_, i) => state["commit" + i] ? "<li>" + esc(state["commit" + i]) + "</li>" : "").join("") + "</ol></details>" +
    navButton("practice", "Open facilitated MERIDIA") + '<p id="academy-status" role="status"></p></article>';
  // The countdown clock only runs while it is on screen.
  if (waiting) viewInterval("solo", soloCountdown, 1000);
  else clearViewTimer("solo");
  return undefined;
}

// ---------- Events ----------

export function bindSimulations() {
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.gameQuestion !== undefined) {
      const id = b.dataset.game;
      const n = Number(b.dataset.gameQuestion);
      const choice = Number(b.dataset.gameOption);
      const previous = gameState(id).answers ?? {};
      saveGame(id, { answers: n === 0 && previous[0] !== choice ? { 0: choice } : { ...previous, [n]: choice }, recovered: false });
      refreshGame(id, '[data-game-question="' + n + '"][data-game-option="' + choice + '"]');
      return;
    }
    if (b.dataset.sitePick !== undefined) {
      saveGame("site", { picked: Number(b.dataset.sitePick) });
      refreshGame("site", '[data-site-pick="' + b.dataset.sitePick + '"]');
      return;
    }
    if (b.dataset.siteDrop && siteAreas.includes(b.dataset.siteDrop)) {
      const state = gameState("site");
      if ([0, 1, 2].includes(state.picked)) saveGame("site", { picked: undefined, positions: { ...state.positions, [state.picked]: b.dataset.siteDrop } });
      refreshGame("site", '[data-site-drop="' + b.dataset.siteDrop + '"]');
      return;
    }
    if (b.hasAttribute("data-site-commit")) {
      const { positions = {}, blocked } = gameState("site");
      const expected = blocked ? ["West yard", "South approach", "Clinic lane"] : ["West yard", "East road", "Clinic lane"];
      const correct = expected.every((place, i) => place === positions[i]);
      if (!blocked && !correct && siteFunctions.every((_, i) => siteAreas.includes(positions[i]))) {
        saveGame("site", { blocked: true, siteFeedback: "The initial layout did not preserve the assessed routes. East road has closed; relocate the affected functions and confirm the clinic route." });
      } else {
        saveGame("site", correct
          ? (blocked ? { solved: true, siteFeedback: "The alternate route keeps reception separate." }
            : { blocked: true, siteFeedback: "Road closure reported. Move staging without changing the clinic route." })
          : { siteFeedback: "Review the available routes and the separation between command, staging and reception." });
      }
      refreshGame("site", "[data-site-commit]");
      return;
    }
    if (b.dataset.recover !== undefined) {
      const id = b.dataset.recover;
      if (!academy.outputs[id + "-recovery"]?.trim()) { setStatus("#recovery-status", "Write a recovery record first."); return; }
      saveGame(id, { recovered: true });
      refreshGame(id, "[data-recover]");
      return;
    }
    if (b.dataset.soloCommit !== undefined) {
      const n = Number(b.dataset.soloCommit);
      const state = gameState("meridia");
      const key = "meridia-" + n;
      if (!completeFields(key, "reason") || !soloRoles[state.role]) { setStatus("#academy-status", "Choose a role and complete all five decision fields."); return; }
      saveGame("meridia", { ["commit" + n]: decisionSnapshot(key), ["resolved" + n]: document.querySelector("#solo-verified").value === "recorded" });
      meridiaView();
      return;
    }
    if (b.hasAttribute("data-solo-next")) {
      const state = gameState("meridia");
      const { stage = 0, delay = 0 } = state;
      if (!state["commit" + stage]) return;
      saveGame("meridia", { stage: Math.min(2, stage + 1), until: Date.now() + delay * 1000 });
      meridiaView();
      return;
    }
    if (b.hasAttribute("data-solo-refresh")) meridiaView();
  });

  document.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset?.sitePlace !== undefined) saveGame("site", { positions: { ...gameState("site").positions, [t.dataset.sitePlace]: t.value } });
    if (t.id === "solo-role") saveGame("meridia", { role: t.value === "Choose role" ? "" : t.value });
    if (t.id === "solo-delay") saveGame("meridia", { delay: Number(t.value) });
    if (t.id === "calibration-confirm") {
      const id = location.hash.split("/")[1];
      academy.outputs[id + "-calibrated"] = t.checked ? "yes" : "no";
      save();
    }
  });

  document.addEventListener("dragstart", e => {
    const piece = e.target.closest?.("[data-site-drag]");
    if (piece) e.dataTransfer.setData("text/plain", piece.dataset.siteDrag);
  });
  document.addEventListener("dragover", e => { if (e.target.closest?.("[data-drop-area]")) e.preventDefault(); });
  document.addEventListener("drop", e => {
    const area = e.target.closest?.("[data-drop-area]");
    const slot = e.dataTransfer.getData("text/plain");
    if (!area || !/^([0-2])$/.test(slot)) return;
    e.preventDefault();
    saveGame("site", { positions: { ...gameState("site").positions, [slot]: area.dataset.dropArea } });
    refreshGame("site");
  });
}
