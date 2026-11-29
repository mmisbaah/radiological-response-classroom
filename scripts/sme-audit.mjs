#!/usr/bin/env node
// Builds the subject-matter-expert review pack: one row per draft session slide
// and per workshop source page, each with the best-matching passages from
// official IAEA texts and an audit flag.
//
//   node scripts/sme-audit.mjs [--corpus DIR]
//
// The corpus is plain text extracted from IAEA publications (see
// docs/sme/README.md for the documents and how to fetch them). It is not
// committed; only short reference snippets end up in the pack.
//
// Writes:
//   docs/sme/sme-review-pack.csv   import into Google Sheets (or Excel)
//   docs/sme/sme-review-pack.json  the same rows, for scripts
//   docs/sme/audit-summary.md      counts and every revise/check finding
//
// The finished sheet comes back with: node scripts/review.mjs sheet <file.csv>

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readDecks } from "./build-session-decks.mjs";
import { readMaster } from "./build-register.mjs";
import { slideKey, isVerified } from "../src/review-core.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const corpusDir = resolve(args[args.indexOf("--corpus") + 1] && args.includes("--corpus") ? args[args.indexOf("--corpus") + 1] : join(root, ".iaea-corpus"));
const OUT = join(root, "docs/sme");

export const COLUMNS = ["Slide / Source ID", "Session & Title", "Current Slide Copy & Dr Reef Script", "IAEA Reference & Audit Flag", "SME Status (Approve / Revise)", "SME Notes"];

// ---------- The IAEA corpus ----------

const DOCS = {
  "gsr7.txt": { name: "GSR Part 7 (2015)", kind: "paragraphs" },
  "gsg2.txt": { name: "GSG-2 (2011)", kind: "paragraphs" },
  "firstresp.txt": { name: "EPR-First Responders 2006", kind: "pages" },
  "glossary.txt": { name: "IAEA Safety Glossary (2018)", kind: "pages" }
};

const STOP = new Set("a an and are as at be but by can could do does each for from has have how if in into is it its may more most must need no not of on one or other our out over own so some such than that the their them then there these they this those to too under up use used very was we were what when where which while who why will with would you your about after all also any because been before being between both during every few here just like many much only same should through until upon whether yet".split(" "));
const words = text => String(text).toLowerCase().replace(/[^a-z0-9\- ]+/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));

function passagesOf(file, { name, kind }, text) {
  const out = [];
  if (kind === "paragraphs") {
    // Numbered paragraphs (4.18., I.4.) and requirement statements.
    const lines = text.split("\n");
    let current = null;
    const flush = () => { if (current && current.text.length > 60) out.push(current); current = null; };
    for (const line of lines) {
      const para = line.match(/^\s{0,8}((?:\d{1,2}|[IVX]{1,3})\.\d{1,3})\.\s+(\S.*)$/);
      const req = line.match(/^\s{0,4}Requirement (\d{1,2}): (.+)$/);
      if (req && !/\.\s*\.\s*\./.test(line)) { flush(); current = { ref: name + ", Requirement " + req[1] + ": " + req[2].trim(), text: req[2] }; continue; }
      if (para) { flush(); current = { ref: name + ", para. " + para[1], text: para[2] }; continue; }
      if (current) current.text += " " + line.trim();
    }
    flush();
  } else {
    text.split("\f").forEach((page, i) => {
      for (const block of page.split(/\n\s*\n/)) {
        const clean = block.replace(/\s+/g, " ").trim();
        if (clean.length > 80) out.push({ ref: name + ", p. " + (i + 1), text: clean });
      }
    });
  }
  // Drop tables of contents, fill-in templates and reference lists: they match everything and explain nothing.
  const noisy = p => /\.{5,}/.test(p.text) || (p.text.match(/\[[^\]]{2,40}\]/g) ?? []).length > 2 || /^(REFERENCES|CONTRIBUTORS|BIBLIOGRAPHY)/i.test(p.text);
  // PDF bullet glyphs come through as C1 control or private-use characters.
  return out.filter(p => !noisy(p)).map(p => ({ ...p, text: p.text.replace(/[\u0080-\u009f\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim() }))
    .map(p => ({ ...p, terms: words(p.text), glossary: name.includes("Glossary") }));
}

export function loadCorpus(dir = corpusDir) {
  if (!existsSync(dir)) return [];
  const passages = [];
  for (const file of readdirSync(dir)) if (DOCS[file]) passages.push(...passagesOf(file, DOCS[file], readFileSync(join(dir, file), "utf8")));
  return passages;
}

// BM25 over the corpus passages.
function indexOf(passages) {
  const df = new Map();
  for (const p of passages) for (const t of new Set(p.terms)) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = passages.reduce((n, p) => n + p.terms.length, 0) / Math.max(1, passages.length);
  return { passages, df, avg, n: passages.length };
}
function search(index, query, k = 2, { glossary = false } = {}) {
  const q = [...new Set(words(query))];
  const scored = index.passages.filter(p => glossary || !p.glossary).map(p => {
    const tf = new Map();
    for (const t of p.terms) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0, matched = 0;
    for (const t of q) {
      const f = tf.get(t);
      if (!f) continue;
      matched++;
      const idf = Math.log(1 + (index.n - index.df.get(t) + 0.5) / (index.df.get(t) + 0.5));
      score += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * p.terms.length / index.avg));
    }
    return { p, score, matched };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, k).filter(x => x.score > 0);
}

// ---------- Automatic checks ----------

const REQUIREMENT_TITLES = {};
function requirementTitles(passages) {
  for (const p of passages) {
    const m = p.ref.match(/^GSR Part 7 \(2015\), Requirement (\d+): (.+)$/);
    if (m) REQUIREMENT_TITLES[m[1]] = m[2];
  }
}
const KNOWN_DOCS = /\b(GSR Part 7|GSG-2|GSG-11|GSG-14|NSS No\. ?\d+-G|RS-G-1\.9)\b/g;

function automatic(text) {
  const notes = [];
  for (const [, n] of text.matchAll(/Requirements? (\d{1,2})\b/g)) {
    notes.push(REQUIREMENT_TITLES[n] ? "Requirement " + n + " exists in GSR Part 7: “" + REQUIREMENT_TITLES[n] + "”." : "Requirement " + n + " NOT found in GSR Part 7.");
  }
  for (const [, para] of text.matchAll(/paragraph (\d+\.\d+)/g)) notes.push("Cites GSR Part 7 para. " + para + "; check the wording.");
  const docs = [...new Set([...text.matchAll(KNOWN_DOCS)].map(m => m[1]))];
  if (docs.length) notes.push("Names IAEA documents: " + docs.join(", ") + ".");
  if (/\d[\d,.]*\s?(mSv|µSv|Sv|Gy|Bq|%|rad|rem|half-li)/i.test(text) || /\b(19|20)\d\d\b/.test(text)) notes.push("Contains figures or dates; check each against the source.");
  return notes;
}

// ---------- Rows ----------

const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const slideText = s => [s.t, s.k === "diagram" ? "[diagram: " + s.g + "] " + s.cap : null, s.sub, s.big, s.text, s.ask, ...(s.b ?? []), ...(s.c ?? []).flat(), ...(s.s ?? []).flat(),
  ...(s.l ? [s.l[0], ...s.l[1]] : []), ...(s.rt ? [s.rt[0], ...s.rt[1]] : []), ...(s.o ?? [])].filter(Boolean).join(" · ");

export const RELATED = { score: 18, matched: 6 };
function auditCell(key, text, index, findings, { glossary = false } = {}) {
  const manual = findings[key];
  const auto = automatic(text);
  const hits = (index.n ? search(index, text, 2, { glossary }) : []).filter(h => h.score >= RELATED.score && h.matched >= RELATED.matched);
  const flag = manual?.flag ?? (auto.some(n => n.includes("NOT found")) ? "revise" : hits.length ? "match" : "check");
  const label = { revise: "REVISE: conflicts with or misstates IAEA text", revised: "REVISED to follow the IAEA text: SME to confirm the new wording", verified: "VERIFIED against IAEA text (SME to confirm)", match: "RELATED IAEA PASSAGE: compare the claim with the passage quoted below", check: "CHECK: no closely related passage in the audited IAEA texts; verify against the workshop deck" }[flag];
  const parts = [label];
  if (manual) parts.push("Reference: " + manual.ref, "Finding: " + manual.note);
  parts.push(...auto);
  hits.forEach((h, i) => parts.push((i ? "Also: " : "Closest IAEA passage: ") + h.p.ref + " — “" + clip(h.p.text, 220) + "”"));
  return { flag, cell: parts.join("\n") };
}

export async function buildPack({ corpus = loadCorpus() } = {}) {
  requirementTitles(corpus);
  const index = indexOf(corpus);
  const findings = JSON.parse(readFileSync(join(OUT, "audit-findings.json"), "utf8"));
  const decks = await readDecks();
  const rows = [];
  const sessionTitle = id => decks[id][0]?.t ?? id;
  for (const id of Object.keys(decks)) {
    for (const [i, s] of decks[id].entries()) {
      if (!s.d) continue;
      const key = "deck-" + id + "--" + s.id;
      const copy = slideText(s);
      const script = s.k === "quick" ? "Hint: " + s.hint + "\nExplanation: " + s.why : s.r;
      const { flag, cell } = auditCell(key, copy + " " + script, index, findings, { glossary: s.k === "terms" });
      rows.push({ key, kind: "slide", flag, session: id,
        cells: [key, sessionTitle(id) + " (" + id + ")\nSlide " + (i + 1) + ": " + (s.k === "quick" ? "Quick check" : s.t),
          "SLIDE: " + copy + "\nDR REEF: " + script, cell, "", ""] });
    }
  }
  const register = readMaster();
  for (const deck of register.decks) for (const page of deck.slides) {
    if (isVerified(page)) continue;
    const key = slideKey(deck, page);
    const text = page.topic + " " + (page.plannedModule ?? "");
    const { flag, cell } = auditCell(key, text, index, findings);
    rows.push({ key, kind: "page", flag, session: page.plannedModule,
      cells: [key, "Workshop deck: " + deck.file + "\nPage " + page.page + ": " + page.topic + (page.plannedModule ? "\nTaught in session: " + page.plannedModule : ""),
        "SOURCE PAGE: " + page.topic + (page.visualOnlyPendingReview ? "\n(Page has an image or form; check the visual too.)" : "") + "\nVerify explanation, visual or worked example, and practice task coverage.",
        cell.replace("CHECK: no closely related passage in the audited IAEA texts; verify against the workshop deck", "CHECK: verify against the workshop deck page"), "", ""] });
  }
  return rows;
}

// ---------- CSV ----------

export const csvCell = v => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : "") + s.replace(/"/g, '""') + '"' : s;
};
export const toCsv = rows => [COLUMNS, ...rows.map(r => r.cells)].map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

async function main() {
  const corpus = loadCorpus();
  if (!corpus.length) console.warn("No IAEA corpus at " + corpusDir + "; rows will only carry manual findings and automatic checks.");
  const rows = await buildPack({ corpus });
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "sme-review-pack.csv"), toCsv(rows));
  writeFileSync(join(OUT, "sme-review-pack.json"), JSON.stringify({ columns: COLUMNS, rows: rows.map(r => r.cells) }, null, 1) + "\n");
  const count = (kind, flag) => rows.filter(r => r.kind === kind && (!flag || r.flag === flag)).length;
  const flags = ["revise", "revised", "verified", "match", "check"];
  const md = ["# SME review pack: audit summary", "",
    "Generated by `node scripts/sme-audit.mjs` from " + (corpus.length ? corpus.length + " passages of official IAEA texts (" + Object.values(DOCS).map(d => d.name).join(", ") + ")" : "no IAEA corpus") + ".", "",
    "| Rows | Total | Revise | Revised | Verified | Related passage | Check |", "|---|---:|---:|---:|---:|---:|---:|",
    "| Draft session slides | " + count("slide") + " | " + flags.map(f => count("slide", f)).join(" | ") + " |",
    "| Workshop source pages | " + count("page") + " | " + flags.map(f => count("page", f)).join(" | ") + " |", "",
    "**Revise** means the audit found a conflict with, or a misstatement of, the IAEA text. **Revised** means the slide conflicted with the IAEA text and has already been corrected; the SME confirms the new wording. **Verified** means a person checked the claim against the cited IAEA text; the SME still signs off. **Related passage** means the audit found an IAEA paragraph on the same subject (at least " + RELATED.matched + " shared key terms) and quotes it so the SME can compare; it does not mean the slide is correct. **Check** means no close passage was found in the four documents, so the slide or page must be checked against the workshop deck or another source.", "",
    "## Findings to act on", "",
    ...rows.filter(r => r.flag === "revise" || r.flag === "revised" || (r.flag === "check" && JSON.parse(readFileSync(join(OUT, "audit-findings.json"), "utf8"))[r.key])).map(r => "- **" + r.key + "** (" + r.flag + "): " + r.cells[3].split("\n").filter(l => l.startsWith("Finding:") || l.startsWith("Reference:")).join(" ").replace(/\s+/g, " ")), ""];
  writeFileSync(join(OUT, "audit-summary.md"), md.join("\n"));
  console.log("Wrote " + rows.length + " rows (" + count("slide") + " draft slides, " + count("page") + " source pages) to docs/sme/.");
  for (const kind of ["slide", "page"]) console.log("  " + kind + ": " + flags.map(f => f + " " + count(kind, f)).join(", "));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
