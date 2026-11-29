// Turns the SME review sheet (exported from Google Sheets or Excel as CSV) into
// review decisions that scripts/review.mjs applies.
//
// Only rows whose "SME Status" starts with Approve or Revise count; blank rows
// are left as they are. Approve marks a session slide as approved, or a
// workshop page as verified on all three counts with its visual reviewed.
// Revise records the note and leaves (or puts back) the item unverified.

import { COLUMNS } from "./sme-audit.mjs";

// RFC 4180 CSV, including quoted fields with commas, quotes and line breaks.
export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  const src = String(text).replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(cell => cell.trim() !== ""));
}

export function sheetToReviews(text, { by = "", at = new Date().toISOString() } = {}) {
  const [header, ...rows] = parseCsv(text);
  if (!header) throw Error("The sheet is empty.");
  const col = name => {
    const index = header.findIndex(h => h.trim().toLowerCase() === name.toLowerCase());
    if (index < 0) throw Error('The sheet has no "' + name + '" column. Keep the header row from the review pack.');
    return index;
  };
  const idCol = col(COLUMNS[0]), statusCol = col(COLUMNS[4]), notesCol = col(COLUMNS[5]);
  const reviews = {};
  const problems = [];
  for (const [n, row] of rows.entries()) {
    const key = (row[idCol] ?? "").trim();
    const status = (row[statusCol] ?? "").trim().toLowerCase();
    const note = (row[notesCol] ?? "").trim().slice(0, 4000);
    if (!status) continue;
    const approve = status.startsWith("approve");
    if (!approve && !status.startsWith("revise")) { problems.push("Row " + (n + 2) + " (" + key + '): status must be Approve or Revise, not "' + row[statusCol] + '".'); continue; }
    if (!/^[a-z0-9-]+$/.test(key)) { problems.push("Row " + (n + 2) + ": not a valid ID: " + key); continue; }
    const meta = { ...(note ? { note } : {}), ...(by ? { by } : {}), at };
    reviews[key] = key.startsWith("deck-")
      ? { approved: approve, ...meta }
      : { explanationVerified: approve, visualOrWorkedExampleVerified: approve, practiceTaskVerified: approve, visualReviewed: approve, ...meta };
  }
  if (problems.length) throw Error(problems.slice(0, 15).join("\n"));
  return reviews;
}
