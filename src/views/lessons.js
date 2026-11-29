// Workshop lessons: day lists, lesson pages, slide decks with full-screen and
// swipe navigation, and the three-question mastery challenge.

import { lessons, courseGroups, lessonTools, sourceSections, lessonExamples, scenarioQuestions } from "../../data/lessons.js";
import { presentationPractice, presentationCases } from "../../data/presentations.js";
import { visualLessons, slideArt, visualIcons, lessonDrawings, diagrams, lessonPhotos } from "../../data/visuals.js";
import { sources } from "../../data/sources.js";
import { main, esc, navButton, pageNav, heading, panel, updateRegion } from "../dom.js";
import { classroom, save } from "../store.js";
import { toolLinks, sourceLink, toolkitItem } from "./reference.js";

const toIndex = (value, max) => (/^\d+$/.test(value ?? "") && Number(value) <= max ? Number(value) : 0);

export const lessonRoute = (i, step = 0) => "academy/lesson/" + i + "/" + step;
export const slideRoute = (i, slide) => "academy/slides/" + i + (slide === undefined ? "" : "/" + slide);

// ---------- Mastery challenge ----------

export function assessment(i) {
  const [question, ...legacy] = lessons[i][5];
  return [
    [question, legacy.slice(0, 3), legacy[3], legacy.slice(0, 3).map((_, n) => (n === legacy[3] ? legacy[4] : "Reconsider this option. " + legacy[4]))],
    ...scenarioQuestions[i].map(([prompt, a, b, c, ...why], n) => {
      const order = n === 0 ? [1, 2, 0] : [0, 1, 2];
      const options = [a, b, c];
      return [prompt, order.map(k => options[k]), order.indexOf(n), order.map(k => why[k])];
    })
  ];
}

export function missionScore(i) {
  return assessment(i).filter((question, n) => classroom().assessment[i]?.[n] === question[2]).length;
}

function renderAssessment(i, missed = false) {
  const data = classroom();
  const answers = data.assessment[i] ?? {};
  const questions = assessment(i);
  const correct = questions.filter((q, n) => answers[n] === q[2]).length;
  return '<div class="mission-debrief" role="status"><strong>' + (correct === questions.length ? "Mission mastered" : "Mission challenge") +
    "</strong><p>" + correct + " of " + questions.length + " mastery stars. " +
    (correct === questions.length ? "All decisions correct." : "Each correct decision earns one star.") + "</p></div>" +
    (data.done[i] && correct < questions.length ? '<p class="muted">Your previously passed check is still recorded.</p>' : "") +
    questions.map(([prompt, options, answer, why], n) => {
      if (missed && answers[n] === answer) return "";
      return '<fieldset class="assessment-question"><legend>' + esc(prompt) + '</legend><div class="options">' +
        options.map((option, k) => '<button data-question="' + n + '" data-option="' + k + '" aria-pressed="' + (answers[n] === k) + '">' + esc(option) + "</button>").join("") +
        '</div><p class="feedback" aria-live="polite">' +
        (answers[n] === undefined ? "" : (answers[n] === answer ? "Correct. " : "Try again. ") + esc(why[answers[n]])) + "</p></fieldset>";
    }).join("") +
    (Object.keys(answers).length > 0 && correct < questions.length
      ? '<button data-review-missed aria-pressed="' + missed + '">' + (missed ? "Show all questions" : "Retry missed questions") + "</button>" : "") +
    (correct === questions.length
      ? pageNav([navButton("", "Return to home"),
        i + 1 < lessons.length ? navButton(lessonRoute(i + 1), "Start next mission") : navButton("practice", "Play MERIDIA tabletop")], "After this challenge")
      : "");
}

const assessmentSection = i => '<section id="lesson-assessment" data-lesson="' + i + '">' + renderAssessment(i) + "</section>";

// ---------- Visuals ----------

function lessonVisual(i, choice = 0) {
  const [title, prompt, kind, items] = visualLessons[i];
  const decay = kind === "decay"
    ? '<div class="decay-grid" role="img" aria-label="' + (16 >> choice) + ' of 16 squares filled">' +
      Array.from({ length: 16 }, (_, n) => "<span " + (n < (16 >> choice) ? 'class="remaining"' : "") + "></span>").join("") + "</div>"
    : "";
  return "<h3>" + title + "</h3><p>" + prompt + "</p>" + decay +
    (kind === "hub" ? '<div class="visual-hub">Incident command coordinates reports</div>' : "") +
    '<div class="visual-nodes visual-' + kind + '" role="group" aria-label="' + esc(title) + '">' +
    items.map(([label], n) => '<button data-visual-lesson="' + i + '" data-visual-choice="' + n + '" aria-pressed="' + (n === choice) + '">' +
      (kind === "flow" || kind === "cycle" ? '<span aria-hidden="true">' + (n + 1) + "</span> " : "") + label + "</button>").join("") +
    '</div><div class="callout visual-detail" role="status"><strong>' + items[choice][0] + "</strong><p>" + items[choice][1] + "</p></div>";
}

function slideIcon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    visualIcons[name] + "</svg>";
}

const drawing = (i, label) =>
  '<svg viewBox="0 0 320 130" role="img" aria-label="' + esc(label) + '"><rect class="illustration-bg" width="320" height="130" rx="15" fill="#e6f3f4"/>' +
  lessonDrawings[i][0] + "</svg>";

function lessonPhoto(i) {
  const photo = lessonPhotos[i];
  return photo
    ? '<figure class="visual-illustration workshop-photo"><img src="' + esc(photo[0]) + '" alt="' + esc(photo[1]) + '" decoding="async" loading="lazy"><figcaption>' + esc(photo[2]) + "</figcaption></figure>"
    : "";
}

function presentationVisual(i, kind, slide) {
  const [label, icon, ...steps] = slideArt[i];
  if (kind === "Interactive") return "";
  if (kind === "Overview" || (i === 0 && slide === 3)) {
    const caption = lessonDrawings[i][1];
    const illustration = '<figure class="visual-illustration">' + drawing(i, caption) + "<figcaption>" + esc(caption) + "</figcaption></figure>";
    const photo = kind === "Overview" ? lessonPhoto(i) : "";
    return photo ? '<div class="visual-pair">' + illustration + photo + "</div>" : illustration;
  }
  if (kind.startsWith("Case ")) {
    const phases = [["Case briefing", "Situation", "book"], ["Case evidence", "Evidence", "eye"], ["Case decision", "Decision", "question"], ["Case takeaway", "Takeaway", "check"]];
    return '<ol class="visual-stages" aria-label="Case workflow">' +
      phases.map(([stage, title, symbol]) => "<li " + (stage === kind ? 'aria-current="step"' : "") + ">" + slideIcon(symbol) + "<span>" + title + "</span></li>").join("") + "</ol>";
  }
  if (kind === "Recap" || kind === "Application") {
    return '<ol class="visual-stages" aria-label="' + esc(label) + '">' +
      steps.map((step, n) => "<li>" + slideIcon([icon, "eye", "check"][n]) + "<span>" + esc(step) + "</span></li>").join("") + "</ol>";
  }
  const mark = { Quiz: "question", Example: "eye", "Key concept": icon, "Work through it": "plan" }[kind] || icon;
  return '<span class="slide-symbol">' + slideIcon(mark) + "</span>";
}

function inspectDiagram(i) {
  const [title, nodes] = diagrams[i];
  const caption = lessonDrawings[i][1];
  return '<section class="inspection"><h2>' + title + '</h2><figure class="visual-illustration">' + drawing(i, caption) +
    "<figcaption>" + esc(caption) + '</figcaption></figure><div class="inspection-map ' + (i === 4 ? "survey-map" : "") + '">' +
    nodes.map(([label, info, icon]) => '<details><summary><span aria-hidden="true">' + icon + "</span>" + label + "</summary><p>" + info + "</p></details>").join("") +
    "</div></section>";
}

function slideContext(i, kind) {
  if (kind.startsWith("Case ")) return '<p class="muted">Fictional classroom scenario.</p>';
  if (!["Key concept", "Application", "Recap"].includes(kind)) return "";
  const [title, source, tool] = sourceSections[i];
  const reference = source === null
    ? toolLinks([tool]) + "<ul>" + toolkitItem(tool).slice(5).map(n => sourceLink(sources[n])).join("") + "</ul>"
    : "<ul>" + sourceLink(sources[source]) + "</ul>";
  return '<details class="source-context"><summary>Source and context</summary><p>' + title + "</p>" + reference +
    (i === 7 ? "<ul>" + sourceLink(sources[2]) + "</ul>" : "") +
    (i === 9 ? "<p>Maldives discussion: confirm the local contacts, transport arrangements and approval authority.</p>" : "") +
    "</details>";
}

// ---------- Slide decks ----------

function caseSlides(i) {
  return presentationCases[i].flatMap(([title, scene, evidence, question, answer, transfer]) => [
    [title, "<p>" + scene + "</p>", "Case briefing"],
    [title + " · Read the evidence", "<p>" + evidence + "</p>", "Case evidence"],
    [title + " · Make a decision", "<p>" + question + "</p><details><summary>Reveal the explanation</summary><p>" + answer + "</p></details>", "Case decision"],
    [title + " · Apply the lesson", "<div class='callout'><p>" + transfer + "</p></div>", "Case takeaway"]
  ]);
}

export function lessonSlides(i) {
  const [, title, description, topics] = lessons[i];
  return [
    [title, "<p>" + description + "</p><ul>" + topics.map(([topic]) => "<li>" + topic + "</li>").join("") + "</ul>", "Overview"],
    ...topics.flatMap(([topic, explanation], n) => {
      const [example, takeaway] = lessonExamples[i][n];
      return [[topic, "<p>" + explanation + "</p>", "Key concept"],
        ["Picture it · " + topic, "<p>" + example + "</p><div class='callout'><strong>Remember</strong><p>" + takeaway + "</p></div>", "Example"]];
    }),
    ["Explore the visual", (diagrams[i] ? inspectDiagram(i) : "") + '<section class="lesson-visual" id="lesson-visual">' + lessonVisual(i) + "</section>", "Interactive"],
    ...presentationPractice[i].map(([topic, question, answer]) => [topic, "<p>" + question + "</p><details><summary>Show the explanation</summary><p>" + answer + "</p></details>", "Work through it"]),
    ["Apply it to the workshop", "<p>" + lessons[i][4] + "</p><h3>Guides inside the classroom</h3>" + toolLinks(lessonTools[i]), "Application"],
    ...caseSlides(i),
    ["Key takeaways", "<ul>" + lessonExamples[i].map(([, takeaway]) => "<li>" + takeaway + "</li>").join("") + "</ul>", "Recap"],
    ["Check your understanding", assessmentSection(i), "Quiz"]
  ];
}

// The legacy lesson slides in the shape the session-deck renderer uses
// (src/views/slides.js): one "html" slide per lesson slide, with a line from
// Dr Reef for each kind of slide. Interactive parts keep their own handlers.
const REEF_BY_KIND = {
  "Example": "Picture this in your own setting first, then read the Remember box. If the example doesn't fit your organization, say what would.",
  "Interactive": "Use the visual: choose each part to see how it fits. Ask yourself where your own organization sits in it.",
  "Work through it": "Answer for yourself before you open the explanation. Saying your answer out loud makes the comparison honest.",
  "Application": "Open one of the guides to see how this applies in the workshop, then note one thing to check at home.",
  "Case briefing": "This case is fictional. Read it as the person who has to decide, not as an observer.",
  "Case evidence": "Separate what is observed from what is assumed before you decide anything.",
  "Case decision": "Commit to a decision and a reason before you read on. A recorded reason is what makes the decision defensible.",
  "Case takeaway": "Compare your decision with the takeaway. A different answer with a sound reason is still useful.",
  "Recap": "These are the lesson's takeaways. Pick one you can use straight away and say who you would tell.",
  "Quiz": "Three questions to check yourself. A wrong answer here is useful: it shows exactly what to revisit."
};
const plain = html => String(html).replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

export function lessonDeck(i) {
  let topic = -1;
  return lessonSlides(i).map(([title, body, kind], n) => {
    if (kind === "Key concept") topic++;
    const reef = kind === "Overview" ? lessons[i][2]
      : kind === "Key concept" ? lessonExamples[i][topic][1]
      : REEF_BY_KIND[kind] ?? "";
    return {
      k: "html", id: "s" + n, t: title.replace(/<[^>]+>/g, ""), kind,
      html: presentationVisual(i, kind, n) + body + slideContext(i, kind),
      r: reef, say: plain(body).slice(0, 600),
      wide: kind === "Interactive" || kind === "Quiz" || kind === "Overview"
    };
  });
}


export function resumeDeck(i) {
  const position = classroom().positions[i];
  const slide = position ?? 0;
  return navButton(slideRoute(i, slide), position === undefined ? "Open presentation" : "Resume presentation · slide " + (slide + 1));
}

// ---------- Lesson pages and day lists ----------

export function courseView(rawGroup) {
  const group = toIndex(rawGroup, courseGroups.length - 1);
  const [day, ids] = courseGroups[group];
  const data = classroom();
  main.innerHTML = panel(heading("Workshop lessons", day) +
    pageNav(courseGroups.map(([label], n) => navButton("academy/lessons/" + n, label, n === group)), "Workshop days")) +
    '<div class="grid">' + ids.map(i => {
      const [, title, description] = lessons[i];
      return panel("<h2>" + title + "</h2><p>" + description + "</p>" + (data.done[i] ? '<p class="muted">Check passed</p>' : "") +
        pageNav([navButton(lessonRoute(i), "Open lesson"), resumeDeck(i)], "Lesson formats"));
    }).join("") + "</div>";
}

export function lessonView(rawLesson, rawStep) {
  const i = toIndex(rawLesson, lessons.length - 1);
  const [day, title, description, sections, example, , refs] = lessons[i];
  const step = toIndex(rawStep, sections.length + 1);
  const group = courseGroups.findIndex(([label]) => label === day);
  const last = sections.length + 1;
  const labels = [...sections.map((_, n) => "Topic " + (n + 1)), "Application", "Quiz"];
  const expansion = lessonExamples[i][step];
  const body = step < sections.length
    ? "<h2>" + sections[step][0] + "</h2><p>" + sections[step][1] + "</p><h3>Picture it</h3><p>" + expansion[0] +
      '</p><div class="callout"><strong>Remember</strong><p>' + expansion[1] + "</p></div>" + navButton(lessonRoute(i, sections.length), "Explore the lesson visual")
    : step === sections.length
      ? "<h2>Apply the idea</h2><p>" + example + '</p><section class="lesson-visual" id="lesson-visual">' + lessonVisual(i) +
        "</section><h3>Reference guides</h3><p>Open an in-app guide for an explanation and workshop examples.</p>" + toolLinks(lessonTools[i]) +
        "<details><summary>Original sources</summary><ul>" + refs.map(n => sourceLink(sources[n])).join("") + "</ul></details>"
      : "<h2>Check your understanding</h2>" + assessmentSection(i);
  main.innerHTML = panel(heading(day + " · Lesson " + (i + 1) + " of " + lessons.length, title, step === 0 ? description : "") +
    pageNav([navButton("academy/lessons/" + (group < 0 ? 2 : group), "Lesson list"), resumeDeck(i),
      ...labels.map((name, n) => navButton(lessonRoute(i, n), name, n === step))], "Lesson pages")) +
    panel('<p class="eyebrow">Page ' + (step + 1) + " of " + labels.length + "</p>" + body +
      pageNav([
        step > 0 ? navButton(lessonRoute(i, step - 1), "Previous page") : i > 0 ? navButton(lessonRoute(i - 1), "Previous lesson") : "",
        step < last ? navButton(lessonRoute(i, step + 1), "Next page") : i < lessons.length - 1 ? navButton(lessonRoute(i + 1), "Next lesson") : navButton("practice", "Start tabletop")
      ], "Continue lesson"));
}

export function bindLessons() {
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.visualChoice !== undefined) {
      const i = Number(b.dataset.visualLesson);
      const choice = Number(b.dataset.visualChoice);
      updateRegion(b.closest("#lesson-visual"), lessonVisual(i, choice), '[data-visual-choice="' + choice + '"]');
      return;
    }
    if (b.dataset.question !== undefined || b.hasAttribute("data-review-missed")) {
      const area = b.closest("#lesson-assessment");
      if (!area) return;
      const i = Number(area.dataset.lesson);
      const data = classroom();
      const reviewing = area.dataset.missed === "true";
      const answers = (data.assessment[i] ??= {});
      if (b.dataset.question !== undefined) {
        answers[b.dataset.question] = Number(b.dataset.option);
        if (assessment(i).every((q, n) => answers[n] === q[2])) data.done[i] = true;
        save();
      }
      const missed = b.hasAttribute("data-review-missed") ? !reviewing : reviewing;
      area.dataset.missed = String(missed);
      updateRegion(area, renderAssessment(i, missed));
      (area.querySelector('[data-question="' + b.dataset.question + '"][data-option="' + b.dataset.option + '"]') ?? area.querySelector("button"))?.focus();
    }
  });
}
