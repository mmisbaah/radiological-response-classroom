// Facilitator speaker notes for every session slide: what to say, what to ask
// the room, what to watch for, and how long to spend. Built from the slide
// itself (its points, cards, scenario, quick-check options and answer), Dr Reef's
// explanation, the session's recorded common error, and the per-session
// facilitator material in data/facilitator.js. Used by the presenter view and
// by the .pptx and PDF exports, so all three say the same thing.

import { facilitator } from "../data/facilitator.js";

// Planned minutes by kind of slide (about 45-55 minutes per session).
export const MINUTES = { diagram: 3, cover: 1, agenda: 1, divider: 0.5, points: 2, cards: 2, terms: 2, flow: 2, compare: 2.5, scenario: 4, quick: 2, key: 1.5, recap: 2 };

const STOP = new Set("the and for with that this from into your their what when where which who why how are was were will can not but its about than then them they you our out has have had also only each every some any very more most such been being over under".split(" "));
const words = text => new Set(String(text).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(w => w.length > 3 && !STOP.has(w)));
const overlap = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n; };
const join = list => list.length < 2 ? list.join("") : list.slice(0, -1).join("; ") + "; " + list.at(-1);
const firstSentence = text => (String(text).match(/^.*?[.!?](\s|$)/)?.[0] ?? String(text)).trim();

export const slideWords = s => [s.t, s.sub, s.big, s.text, s.ask, s.cap, ...(s.b ?? []), ...(s.c ?? []).flat(), ...(s.s ?? []).flat(),
  ...(s.l ? [s.l[0], ...s.l[1]] : []), ...(s.rt ? [s.rt[0], ...s.rt[1]] : []), ...(s.o ?? []), s.r].filter(Boolean).join(" ");

// Pick the facilitator item that best matches the slide; spread ties so
// neighbouring slides don't all get the same prompt.
function pick(items, s, n, fallback = "") {
  if (!items?.length) return fallback;
  const terms = words(slideWords(s));
  let best = -1, choice = items[n % items.length], hits = 0;
  items.forEach((item, i) => {
    const shared = overlap(words(item), terms);
    const score = shared * 10 - ((i - n) % items.length + items.length) % items.length * 0.01;
    if (score > best) { best = score; choice = item; hits = shared; }
  });
  return hits || !fallback ? choice : fallback;
}

function say(s) {
  switch (s.k) {
    case "cover": return "Open the session: " + s.sub + " " + firstSentence(s.r);
    case "agenda": return "Walk through the plan: " + join(s.b) + ". " + firstSentence(s.r);
    case "divider": return "New part: " + s.t + ". " + s.r;
    case "points": case "recap": return (s.k === "recap" ? "Draw the session together: " : "Key points: ") + join(s.b) + ". " + firstSentence(s.r);
    case "cards": case "terms": return "Take each in turn. " + s.c.map(([h, t]) => h + ": " + t.replace(/\.$/, "")).join(". ") + ". " + firstSentence(s.r);
    case "flow": return "Walk the steps in order: " + s.s.map(([h, t]) => h + " (" + t.replace(/\.$/, "") + ")").join(", then ") + ". " + firstSentence(s.r);
    case "compare": return "Contrast the two columns. " + s.l[0] + ": " + join(s.l[1]) + ". " + s.rt[0] + ": " + join(s.rt[1]) + ".";
    case "scenario": return "Read the situation aloud and give the room a minute: " + s.text + " Then draw out the model answer: " + s.r;
    case "diagram": return "Talk the room through the diagram, pointing at each part: " + s.cap + " " + firstSentence(s.r);
    case "key": return "State it plainly and pause: “" + s.big + "” " + s.r;
    case "quick": return "Let everyone choose before anyone answers. Correct answer: " + "ABCD"[s.a] + ". " + s.o[s.a] + ". " + s.why;
    default: return s.r ?? "";
  }
}

function ask(sessionId, s, n) {
  const room = facilitator[sessionId]?.ask;
  switch (s.k) {
    case "quick": return "Show of hands for each option: " + s.o.map((o, i) => "ABCD"[i] + ") " + o).join("; ") + ". If the room splits, ask one person from each side to explain.";
    case "scenario": return s.ask;
    case "terms": return "Ask someone to explain “" + s.c[0][0] + "” in their own words, then someone else for “" + s.c[s.c.length - 1][0] + "”.";
    case "compare": return "Ask for one example from your own organization for each column: " + s.l[0] + " and " + s.rt[0] + ".";
    case "flow": return "Which of these steps breaks first in your organization, and what would show you it had?";
    case "diagram": return "Ask someone to trace one path through the diagram aloud, then ask where your own arrangements differ from it.";
    case "cover": return pick(room, s, n) || "What do you already know about this topic from your own work?";
    case "agenda": return "Which of these parts matters most for your role? Note it and come back to it at the recap.";
    case "divider": return "";
    case "recap": return "Ask two people for the one point they'll take back to their organization.";
    default: return pick(room, s, n, "How does \u201c" + s.t.toLowerCase() + "\u201d work in your own organization today? Ask for one concrete example.");
  }
}

function watch(sessionId, s, n, error) {
  const items = facilitator[sessionId]?.watch;
  if (s.k === "quick") {
    const wrong = s.o.filter((_, i) => i !== s.a);
    return "Common wrong answer" + (wrong.length > 1 ? "s" : "") + ": " + wrong.map(o => "“" + o + "”").join(" or ") + ". If chosen, give Dr Reef's hint first: " + s.hint;
  }
  if (s.k === "key" && error && s.big === error) return "This is the session's common error. " + pick(items, s, n);
  if (s.k === "cover" || s.k === "agenda" || s.k === "divider") return "";
  if (s.d) return pick(items, s, n) + " (New slide pending SME review: teach it as written, and note any questions for the reviewer.)";
  return pick(items, s, n);
}

export function speakerNotes(sessionId, slides, n, { error = "" } = {}) {
  const s = slides[n];
  if (s.k === "html") return { say: s.say, ask: "", watch: "", minutes: s.kind === "Quiz" || s.kind === "Interactive" ? 4 : 2 };
  return { say: say(s), ask: ask(sessionId, s, n), watch: watch(sessionId, s, n, error), minutes: MINUTES[s.k] ?? 2 };
}

export const plannedMinutes = slides => slides.reduce((total, s) => total + (MINUTES[s.k] ?? 2), 0);

// Plain-text form for .pptx notes.
export function notesText(notes, { total } = {}) {
  return [
    "SAY: " + notes.say,
    notes.ask ? "ASK THE ROOM: " + notes.ask : "",
    notes.watch ? "WATCH FOR: " + notes.watch : "",
    "TIME: about " + notes.minutes + " min" + (total ? " (session planned at " + total + " min)" : "")
  ].filter(Boolean).join("\n\n");
}
