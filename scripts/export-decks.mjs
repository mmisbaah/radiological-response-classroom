#!/usr/bin/env node
// Offline exports for running a room without the web app:
//
//   exports/pptx/NN-<session>.pptx            the session presentation, with
//                                             facilitator speaker notes on every slide
//   exports/pdf/NN-<session>-participant.pdf  slides and Dr Reef's explanations,
//                                             space for notes, answers at the end
//   exports/pdf/NN-<session>-trainer.pdf      the same plus say / ask / watch / timing
//
//   node scripts/export-decks.mjs [--only pptx|pdf] [--session <id>]
//
// Content comes from data/session-decks/*.js and src/speaker-notes.js, so the
// exports always match the app. PDFs are printed by the bundled Chromium
// (Playwright); the .pptx files by pptxgenjs.

import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDecks } from "./build-session-decks.mjs";
import { sessionList } from "../src/course-data.js";
import { foundations, monitoring, applied, workshopData } from "../data/curriculum.js";
import { speakerNotes, plannedMinutes, notesText } from "../src/speaker-notes.js";
import { REEF_SVG, GUIDE_NAME } from "../src/reef.js";
import { DIAGRAMS, diagramFigure } from "../src/diagrams.js";
import { readFileSync } from "node:fs";
import { deckIndex } from "../data/session-deck-index.js";
import { approvals } from "../data/session-deck-reviews.js";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "exports");
const args = process.argv.slice(2);
const arg = name => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const only = arg("--only");
const onlySession = arg("--session");

const errors = Object.fromEntries([
  ...foundations.map(a => [a[0], a[8]]), [monitoring[0], monitoring[8]],
  ...workshopData.map(a => [a[0], a[7]]), ...applied.map(a => [a[0], a[8]])
]);
const isDraft = (id, s) => s.d && !Object.hasOwn(approvals, id + "/" + s.id);
const pad = n => String(n).padStart(2, "0");

// ---------- Palette (the app's briefing-screen colours) ----------

const C = { bg: "0E1B33", panel: "172A4B", panel2: "1E365E", line: "33507E", ink: "EEF2F8", dim: "B4C1D4", brass: "E0AE4C", sea: "3BA3B0", ok: "57C990", bad: "F28C82", kid: "FFF4DA", kidInk: "2B2108", kidHead: "8A5A00" };
const FONT = "Calibri";

// ---------- Dr Reef as a PNG (rendered once by Chromium) ----------

async function renderAvatar(browser) {
  const page = await browser.newPage({ viewport: { width: 192, height: 192 }, deviceScaleFactor: 1 });
  const svg = REEF_SVG.replace('class="reef-avatar"', 'width="192" height="192"');
  await page.setContent('<html><body style="margin:0;background:transparent">' + svg + "</body></html>");
  const png = await page.locator("svg").screenshot({ omitBackground: true });
  await page.close();
  return png;
}

// Diagram styles, lifted from the app's stylesheet (custom properties and .dg rules).
const DIAGRAM_CSS = (readFileSync(join(root, "css/classroom.css"), "utf8").match(/\/\* DIAGRAMS:START[\s\S]*?DIAGRAMS:END \*\//) ?? [""])[0];
if (!DIAGRAM_CSS) throw Error("css/classroom.css lost its DIAGRAMS:START/END block.");

async function renderDiagrams(browser) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  const out = {};
  for (const name of Object.keys(DIAGRAMS)) {
    await page.setContent('<html><head><style>body{margin:0;background:#0E1B33;font-family:Calibri,Carlito,Arial,sans-serif}' + DIAGRAM_CSS + '.dg{max-height:none;width:1200px}</style></head><body><div class="sl">' + DIAGRAMS[name].svg() + "</div></body></html>");
    out[name] = await page.locator("svg").screenshot({ omitBackground: true });
  }
  await page.close();
  return out;
}

// ---------- .pptx ----------

function buildPptx(PptxGenJS, session, number, slides, avatar, diagrams) {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
  pres.title = "Session " + number + " · " + session.title;
  pres.subject = "Radiological Response Classroom";
  pres.author = "EPR classroom";
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.defineSlideMaster({
    title: "BRIEFING",
    background: { color: C.bg },
    objects: [{ text: { text: "EPR classroom  ·  Session " + number + "  ·  " + session.title, options: { x: 0.5, y: 7.0, w: 10.5, h: 0.3, fontFace: FONT, fontSize: 10, color: C.dim, margin: 0 } } }],
    slideNumber: { x: 12.0, y: 7.0, w: 0.83, h: 0.3, fontFace: FONT, fontSize: 10, color: C.dim, align: "right" }
  });
  const total = plannedMinutes(slides);
  const avatarData = "image/png;base64," + avatar.toString("base64");
  let section = "Introduction";
  pres.addSection({ title: section });

  slides.forEach((s, n) => {
    if (s.k === "divider") { section = s.t; pres.addSection({ title: section }); }
    const slide = pres.addSlide({ masterName: "BRIEFING", sectionTitle: section });
    const wide = s.k === "cover" || s.k === "divider" || s.k === "diagram";
    const text = (value, opts) => slide.addText(value, { fontFace: FONT, color: C.ink, margin: 0, isTextBox: true, valign: "top", ...opts });
    const box = (x, y, w, h, fill = C.panel, name = "panel") => slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: C.line, width: 0.75 }, objectName: name });
    if (!wide || s.k === "diagram") text(s.k === "quick" ? "Quick check" : s.t, { x: 0.5, y: 0.35, w: isDraft(session.id, s) ? 9.8 : 12.3, h: 0.8, fontSize: 30, bold: true, valign: "middle", objectName: "title" });
    if (isDraft(session.id, s)) {
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.55, y: 0.55, w: 2.28, h: 0.36, rectRadius: 0.06, fill: { color: C.brass }, line: { color: C.brass }, objectName: "draft badge" });
      text("DRAFT · PENDING SME REVIEW", { x: 10.55, y: 0.55, w: 2.28, h: 0.36, fontSize: 9, bold: true, color: "1A1405", align: "center", valign: "middle", charSpacing: 1 });
    }
    // Content area: left of the guide on content slides, full width on cover and dividers.
    const cx = 0.5, cy = 1.4, cw = wide ? 12.33 : 7.95, ch = wide ? 3.3 : 5.35;
    const tag = (label, y = cy) => text(label.toUpperCase(), { x: cx, y, w: cw, h: 0.3, fontSize: 12, bold: true, color: C.brass, charSpacing: 3 });
    switch (s.k) {
      case "cover":
        tag("Session " + number + " · " + session.title, 1.2);
        text(s.t, { x: cx, y: 1.6, w: cw, h: 1.6, fontSize: 48, bold: true, valign: "bottom" });
        text(s.sub, { x: cx, y: 3.35, w: 9.5, h: 1.0, fontSize: 18, color: C.dim });
        break;
      case "divider": {
        const part = slides.slice(0, n + 1).filter(x => x.k === "divider").length;
        text(String(part), { x: cx, y: 1.0, w: 2.4, h: 3.0, fontSize: 150, bold: true, color: C.brass, valign: "middle" });
        text("PART " + part, { x: 3.1, y: 1.7, w: 9.7, h: 0.3, fontSize: 12, bold: true, color: C.brass, charSpacing: 3 });
        text(s.t, { x: 3.1, y: 2.05, w: 9.7, h: 1.1, fontSize: 36, bold: true });
        text(s.sub, { x: 3.1, y: 3.15, w: 9.7, h: 0.8, fontSize: 18, color: C.dim });
        break;
      }
      case "agenda": case "points": case "recap": {
        let y = cy;
        if (s.k !== "points") { tag(s.k === "agenda" ? "In this session" : "Key points"); y += 0.45; }
        const gap = 0.15, h = Math.min(0.95, (cy + ch - y - gap * (s.b.length - 1)) / s.b.length);
        s.b.forEach((b, i) => {
          box(cx, y, cw, h, C.panel, "point " + (i + 1));
          text(pad(i + 1), { x: cx + 0.2, y, w: 0.6, h, fontSize: 14, color: C.brass, bold: true, valign: "middle", fontFace: "Courier New" });
          text(b, { x: cx + 0.85, y, w: cw - 1.05, h, fontSize: 17, valign: "middle" });
          y += h + gap;
        });
        break;
      }
      case "cards": case "terms": {
        let y = cy;
        if (s.k === "terms") { tag("Key terms"); y += 0.45; }
        const n = s.c.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 0.25;
        const w = (cw - gap * (cols - 1)) / cols, h = Math.min(2.6, (cy + ch - y - gap * (rows - 1)) / rows);
        const heads = [C.brass, C.sea, C.ok];
        s.c.forEach(([head, body], i) => {
          const x = cx + (i % cols) * (w + gap), yy = y + Math.floor(i / cols) * (h + gap);
          box(x, yy, w, h, C.panel, "card " + (i + 1));
          text([{ text: head, options: { bold: true, fontSize: 19, color: heads[i % 3], breakLine: true } }, { text: body, options: { fontSize: 15, color: C.dim } }],
            { x: x + 0.2, y: yy + 0.18, w: w - 0.4, h: h - 0.36, paraSpaceAfter: 4 });
        });
        break;
      }
      case "flow": {
        const n = s.s.length, gap = 0.4, w = (cw - gap * (n - 1)) / n, h = 3.2, y = cy + 0.9;
        s.s.forEach(([head, body], i) => {
          const x = cx + i * (w + gap);
          box(x, y, w, h, C.panel, "step " + (i + 1));
          text([{ text: pad(i + 1), options: { fontSize: 12, color: C.brass, bold: true, breakLine: true, fontFace: "Courier New" } },
            { text: head, options: { fontSize: 18, bold: true, breakLine: true } }, { text: body, options: { fontSize: 14, color: C.dim } }],
          { x: x + 0.18, y: y + 0.2, w: w - 0.36, h: h - 0.4, paraSpaceAfter: 6 });
          if (i < n - 1) slide.addShape(pres.shapes.RIGHT_ARROW, { x: x + w + 0.07, y: y + h / 2 - 0.16, w: gap - 0.14, h: 0.32, fill: { color: C.brass }, line: { color: C.brass }, objectName: "arrow" });
        });
        break;
      }
      case "compare": {
        const gap = 0.3, w = (cw - gap) / 2;
        [[s.l, C.bad], [s.rt, C.ok]].forEach(([[head, items], color], i) => {
          const x = cx + i * (w + gap);
          box(x, cy, w, ch, C.panel, i ? "right column" : "left column");
          text(head.toUpperCase(), { x: x + 0.25, y: cy + 0.2, w: w - 0.5, h: 0.6, fontSize: 15, bold: true, color, charSpacing: 1 });
          text(items.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < items.length - 1 } })), { x: x + 0.25, y: cy + 0.9, w: w - 0.5, h: ch - 1.1, fontSize: 16, paraSpaceAfter: 10 });
        });
        break;
      }
      case "scenario":
        tag("Scenario · fictional");
        box(cx, cy + 0.45, cw, 2.9, C.panel, "situation");
        text(s.text, { x: cx + 0.3, y: cy + 0.65, w: cw - 0.6, h: 2.5, fontSize: 19 });
        text([{ text: "YOUR CALL  ", options: { bold: true, color: C.brass, charSpacing: 2 } }, { text: s.ask }], { x: cx, y: cy + 3.6, w: cw, h: 1.6, fontSize: 17 });
        break;
      case "diagram": {
        const ratio = { cordons: 450 / 820, notification: 420 / 840, command: 430 / 840, decon: 400 / 860, survey: 400 / 860 }[s.g] ?? 0.5;
        const w = 12.33, h = Math.min(3.9, w * ratio);
        slide.addImage({ data: "image/png;base64," + diagrams[s.g].toString("base64"), x: cx + (w - h / ratio) / 2, y: cy - 0.05, w: h / ratio, h, altText: DIAGRAMS[s.g].claim });
        break;
      }
      case "key":
        tag("Key idea");
        text(s.big, { x: cx, y: cy + 0.6, w: cw, h: 4.2, fontSize: 30, bold: true, color: C.brass });
        break;
      case "quick": {
        text(s.t, { x: cx, y: cy, w: cw, h: 1.4, fontSize: 22, bold: true });
        const h = 0.85, gap = 0.18;
        s.o.forEach((o, i) => {
          const y = cy + 1.6 + i * (h + gap);
          box(cx, y, cw, h, C.panel, "option " + "ABCD"[i]);
          slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx + 0.18, y: y + 0.17, w: 0.5, h: 0.5, rectRadius: 0.06, fill: { color: C.panel2 }, line: { color: C.panel2 }, objectName: "letter" });
          text("ABCD"[i], { x: cx + 0.18, y: y + 0.17, w: 0.5, h: 0.5, fontSize: 15, bold: true, color: C.brass, align: "center", valign: "middle" });
          text(o, { x: cx + 0.9, y, w: cw - 1.1, h, fontSize: 16, valign: "middle" });
        });
        break;
      }
    }
    // Dr Reef's panel: beside the content, or along the bottom of cover and divider slides.
    const guide = s.k === "quick" ? GUIDE_NAME + "'s hint" : GUIDE_NAME + " explains";
    const words = s.k === "quick" ? s.hint : s.r;
    const panel = wide ? (s.k === "diagram" ? { x: 0.5, y: 5.35, w: 12.33, h: 1.5 } : { x: 0.5, y: 4.85, w: 12.33, h: 1.95 }) : { x: 8.75, y: 1.4, w: 4.08, h: 5.35 };
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { ...panel, rectRadius: 0.1, fill: { color: C.kid }, line: { color: C.kid }, objectName: "Dr Reef panel" });
    slide.addImage({ data: avatarData, x: panel.x + 0.2, y: panel.y + 0.18, w: 0.8, h: 0.8, altText: GUIDE_NAME + ", the classroom's fictional radiation-protection guide" });
    text(guide.toUpperCase(), { x: panel.x + 1.15, y: panel.y + 0.3, w: panel.w - 1.35, h: 0.5, fontSize: 12, bold: true, color: C.kidHead, charSpacing: 2, valign: "middle" });
    const body = [{ text: words, options: { breakLine: Boolean(s.rem) } }];
    if (s.rem && s.k !== "quick") body.push({ text: "REMEMBER  ", options: { bold: true, color: C.kidHead } }, { text: s.rem, options: { bold: true } });
    text(body, wide ? { x: panel.x + 1.15, y: panel.y + (s.k === "diagram" ? 0.7 : 0.8), w: panel.w - 1.4, h: panel.h - (s.k === "diagram" ? 0.8 : 0.95), fontSize: s.k === "diagram" ? 13 : 14, color: C.kidInk }
      : { x: panel.x + 0.22, y: panel.y + 1.15, w: panel.w - 0.44, h: panel.h - 1.35, fontSize: 16, color: C.kidInk, paraSpaceAfter: 6 });
    slide.addNotes(notesText(speakerNotes(session.id, slides, n, { error: errors[session.id] }), { total }));
  });
  return pres;
}

// ---------- PDF handouts ----------

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function slideBody(s) {
  switch (s.k) {
    case "cover": return "<p class=lead>" + esc(s.sub) + "</p>";
    case "divider": return "<p class=lead>" + esc(s.sub) + "</p>";
    case "agenda": case "points": case "recap": return "<ol>" + s.b.map(b => "<li>" + esc(b) + "</li>").join("") + "</ol>";
    case "cards": case "terms": return "<dl>" + s.c.map(([h, t]) => "<dt>" + esc(h) + "</dt><dd>" + esc(t) + "</dd>").join("") + "</dl>";
    case "flow": return "<ol class=flow>" + s.s.map(([h, t]) => "<li><b>" + esc(h) + "</b> " + esc(t) + "</li>").join("") + "</ol>";
    case "compare": return "<div class=cmp><div><h4>" + esc(s.l[0]) + "</h4><ul>" + s.l[1].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div><div><h4>" + esc(s.rt[0]) + "</h4><ul>" + s.rt[1].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div></div>";
    case "scenario": return "<p class=situ>" + esc(s.text) + "</p><p><b>Your call:</b> " + esc(s.ask) + "</p>";
    case "key": return "<p class=key>" + esc(s.big) + "</p>";
    case "diagram": return diagramFigure(s.g, s.cap);
    case "quick": return "<p class=q>" + esc(s.t) + "</p><ul class=opts>" + s.o.map((o, i) => "<li><span class=box></span><b>" + "ABCD"[i] + "</b> " + esc(o) + "</li>").join("") + "</ul>";
    default: return "";
  }
}

function handoutHtml(session, number, slides, avatarB64, trainer) {
  const total = plannedMinutes(slides);
  const items = slides.map((s, n) => {
    const notes = speakerNotes(session.id, slides, n, { error: errors[session.id] });
    const guide = s.k === "quick" ? (trainer ? s.why : s.hint) : s.r;
    return '<section class="slide ' + s.k + '"><header><span class=num>' + pad(n + 1) + " / " + pad(slides.length) + "</span><h3>" + esc(s.k === "quick" ? "Quick check" : s.t) + "</h3>" +
      (isDraft(session.id, s) ? "<span class=draft>Draft · pending SME review</span>" : "") + (trainer ? "<span class=min>" + notes.minutes + " min</span>" : "") + "</header>" +
      slideBody(s) +
      '<aside class=reef><img alt="" src="data:image/png;base64,' + avatarB64 + '"><div><b>' + esc(s.k === "quick" ? (trainer ? GUIDE_NAME + " explains" : GUIDE_NAME + "'s hint") : GUIDE_NAME + " explains") + "</b><p>" + esc(guide) + "</p>" + (s.rem ? "<p class=rem><b>Remember</b> " + esc(s.rem) + "</p>" : "") + "</div></aside>" +
      (trainer
        ? "<dl class=notes><dt>Say</dt><dd>" + esc(notes.say) + "</dd>" + (notes.ask ? "<dt>Ask the room</dt><dd>" + esc(notes.ask) + "</dd>" : "") + (notes.watch ? "<dt>Watch for</dt><dd>" + esc(notes.watch) + "</dd>" : "") + "</dl>"
        : (["cover", "divider", "agenda"].includes(s.k) ? "" : "<div class=lines>Your notes</div>")) + "</section>";
  }).join("");
  const quick = slides.map((s, n) => [s, n]).filter(([s]) => s.k === "quick");
  const answers = !trainer && quick.length ? '<section class="answers"><h2>Quick-check answers</h2><ol>' + quick.map(([s, n]) => "<li><b>Slide " + (n + 1) + ": " + "ABCD"[s.a] + ". " + esc(s.o[s.a]) + "</b><br>" + esc(s.why) + "</li>").join("") + "</ol></section>" : "";
  const plan = trainer ? '<table class=plan><thead><tr><th>#</th><th>Slide</th><th>Min</th></tr></thead><tbody>' + slides.map((s, n) => "<tr><td>" + (n + 1) + "</td><td>" + esc(s.k === "quick" ? "Quick check: " + s.t : s.t) + "</td><td>" + speakerNotes(session.id, slides, n).minutes + "</td></tr>").join("") + "</tbody></table>" : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Session ${number} · ${esc(session.title)} · ${trainer ? "Trainer" : "Participant"} handout</title><style>
  @page { size: A4; margin: 16mm 14mm 18mm; }
  body { font: 10.5pt/1.45 Calibri, Carlito, "Segoe UI", Arial, sans-serif; color: #12213B; margin: 0; }
  .doc-cover { background: #0E1B33; color: #EEF2F8; border-radius: 10px; padding: 22px 26px; margin-bottom: 14px; }
  .doc-cover .k { color: #E0AE4C; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; font-size: 9pt; margin: 0 }
  .doc-cover h1 { font-size: 26pt; margin: 6px 0 4px; line-height: 1.05 } .doc-cover p { color: #B4C1D4; margin: 0 }
  .meta { display: flex; gap: 18px; font-size: 9pt; color: #4B5870; margin: 0 0 12px }
  .slide { border: 1px solid #CDD5E0; border-radius: 8px; padding: 10px 14px; margin: 0 0 10px; break-inside: avoid; }
  .slide header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 4px } .slide h3 { font-size: 13pt; margin: 0; flex: 1 }
  .num { font: 8.5pt "Courier New", monospace; color: #4B5870 } .min { font-size: 8.5pt; color: #7A560E; font-weight: 700 }
  .draft { font-size: 7.5pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; background: #E0AE4C; color: #1A1405; border-radius: 4px; padding: 1px 6px }
  ol, ul { margin: 4px 0 6px; padding-left: 20px } dl { margin: 4px 0 6px } dt { font-weight: 700 } dd { margin: 0 0 4px }
  .lead { color: #4B5870; font-size: 11.5pt } .key { font-size: 13pt; font-weight: 700; color: #7A560E } .situ { background: #F1F4F8; border-radius: 6px; padding: 6px 10px }
  .q { font-weight: 700 } .opts { list-style: none; padding-left: 0 } .opts li { margin: 3px 0 } .box { display: inline-block; width: 10px; height: 10px; border: 1.2px solid #12213B; border-radius: 2px; margin-right: 6px; vertical-align: -1px }
  .cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 10px } .cmp h4 { margin: 0; font-size: 10pt; text-transform: uppercase; letter-spacing: .05em } .cmp div:first-child h4 { color: #B42318 } .cmp div:last-child h4 { color: #166A40 }
  .reef { display: flex; gap: 10px; background: #FFF4DA; border-radius: 8px; padding: 8px 10px; margin-top: 6px } .reef img { width: 38px; height: 38px } .reef b { color: #8A5A00; text-transform: uppercase; letter-spacing: .1em; font-size: 8.5pt } .reef p { margin: 2px 0 0 } .rem b { margin-right: 4px }
  .notes { border-left: 3px solid #7A560E; padding: 2px 0 2px 10px; margin-top: 8px } .notes dt { font-size: 8.5pt; text-transform: uppercase; letter-spacing: .08em; color: #4B5870 }
  .lines { margin-top: 8px; height: 48px; border-top: 1px dashed #CDD5E0; background: repeating-linear-gradient(#fff 0 15px, #E4E9F0 15px 16px); font-size: 8pt; color: #4B5870 }
  .plan { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 14px; break-after: page } .plan td, .plan th { border-bottom: 1px solid #E4E9F0; padding: 2px 6px; text-align: left }
  ${DIAGRAM_CSS} .dg { max-height: 95mm }
  .answers { break-before: page } footer { font-size: 8pt; color: #4B5870; margin-top: 12px }
  </style></head><body>
  <div class="doc-cover"><p class="k">Session ${number} · ${trainer ? "Trainer handout" : "Participant handout"}</p><h1>${esc(session.title)}</h1><p>${esc(slides[0].sub ?? "")}</p></div>
  <p class="meta"><span>${slides.length} slides</span><span>About ${total} min</span><span>${slides.filter(s => s.k === "quick").length} quick checks</span>${trainer ? "<span>Common error: " + esc(errors[session.id]) + "</span>" : ""}</p>
  ${plan}${items}${answers}
  <footer>Radiological Response Classroom. Training material: in an actual incident, follow approved plans, incident command and qualified radiological advice. ${GUIDE_NAME} is a fictional guide, not a real person or an IAEA employee. Slides marked Draft are new content awaiting subject-matter expert review.</footer>
  </body></html>`;
}

// ---------- Run ----------

async function main() {
  const decks = await readDecks();
  const sessions = sessionList().filter(s => decks[s.id] && (!onlySession || s.id === onlySession));
  if (!sessions.length) throw Error("No session matches " + onlySession);
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const avatar = await renderAvatar(browser);
  const diagrams = await renderDiagrams(browser);
  const order = sessionList().map(s => s.id);
  if (!only || only === "pptx") {
    const PptxGenJS = require("pptxgenjs");
    mkdirSync(join(OUT, "pptx"), { recursive: true });
    for (const session of sessions) {
      const number = pad(order.indexOf(session.id) + 1);
      const pres = buildPptx(PptxGenJS, session, number, decks[session.id], avatar, diagrams);
      // Rewrite the zip without folder entries (they trip some cloud editors).
      const JSZip = require("jszip");
      const source = await JSZip.loadAsync(await pres.write({ outputType: "nodebuffer" }));
      const clean = new JSZip();
      // [Content_Types].xml first, as Office expects; then every file, no folder entries.
      const names = Object.keys(source.files).filter(name => !source.files[name].dir).sort((a, b) => (a === "[Content_Types].xml" ? -1 : b === "[Content_Types].xml" ? 1 : 0));
      for (const name of names) clean.file(name, await source.files[name].async("nodebuffer"), { createFolders: false });
      writeFileSync(join(OUT, "pptx", number + "-" + session.id + ".pptx"), await clean.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
    }
    console.log("Wrote " + sessions.length + " .pptx decks to exports/pptx/.");
  }
  if (!only || only === "pdf") {
    mkdirSync(join(OUT, "pdf"), { recursive: true });
    const page = await browser.newPage();
    for (const session of sessions) {
      const number = pad(order.indexOf(session.id) + 1);
      for (const trainer of [false, true]) {
        await page.setContent(handoutHtml(session, number, decks[session.id], avatar.toString("base64"), trainer), { waitUntil: "load" });
        await page.pdf({ path: join(OUT, "pdf", number + "-" + session.id + "-" + (trainer ? "trainer" : "participant") + ".pdf"), format: "A4", printBackground: true,
          displayHeaderFooter: true, headerTemplate: "<span></span>",
          footerTemplate: '<div style="font:8px Arial;color:#4B5870;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>Session ' + number + " · " + esc(session.title) + '</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
          margin: { top: "16mm", bottom: "18mm", left: "14mm", right: "14mm" } });
      }
    }
    console.log("Wrote " + sessions.length * 2 + " PDF handouts to exports/pdf/.");
  }
  await browser.close();
}

await main();
