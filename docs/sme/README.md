# SME review pack

The review pack lists everything in the classroom that still needs a subject-matter expert's sign-off:

- **286 draft session slides.** These are new teaching content, shown in the app as "Draft · pending SME review".
- **651 workshop source pages** from the source coverage register.

Each row shows the current slide text and Dr Reef's script, the audit flag, and the closest passages from official IAEA texts.

- Google Sheet: "EPR Classroom · SME Review Pack (IAEA audit)" in the course owner's Drive.
- The same rows: [`sme-review-pack.csv`](sme-review-pack.csv) and [`sme-review-pack.json`](sme-review-pack.json).
- Counts and every finding: [`audit-summary.md`](audit-summary.md).
- Findings written by hand: [`audit-findings.json`](audit-findings.json).

## How the audit works

`node scripts/sme-audit.mjs` runs five checks on each row.

1. **Requirement numbers.** It checks every "Requirement N" against the requirement list in GSR Part 7.
2. **Cited paragraphs, documents and figures.** It notes any cited paragraph, named IAEA document, figure or date, so the reviewer checks each one.
3. **Related passages.** It searches the IAEA texts for the closest passages, using BM25 ranking over numbered paragraphs and page blocks. A passage is quoted only if it shares at least 6 key terms with the slide and scores at least 18.
4. **Hand findings.** It applies the findings in `audit-findings.json`. These take precedence over the automatic flags.
5. **Flag.** It gives the row one of these flags:

| Flag | Meaning |
|---|---|
| REVISE | Conflicts with or misstates the IAEA text and is not yet fixed. |
| REVISED | Conflicted and has been corrected. The reviewer confirms the new wording. |
| VERIFIED | A person checked the claim against the cited IAEA text. The reviewer still signs off. |
| RELATED IAEA PASSAGE | A passage on the same subject is quoted for comparison. This does not show the slide is right. |
| CHECK | No closely related passage in the audited texts. Check against the workshop deck page. |

The audit does not replace the expert. It points them to the right paragraph and highlights what to look at first.

## IAEA texts used

The extracted text is kept out of the repository (`.iaea-corpus/` is in `.gitignore`), so only short quoted snippets appear in the pack. To rebuild the texts:

```bash
mkdir -p .iaea-corpus && cd .iaea-corpus
curl -sLo gsr7.pdf https://www-pub.iaea.org/MTCD/Publications/PDF/P_1708_web.pdf
curl -sLo gsg2.pdf https://www-pub.iaea.org/MTCD/Publications/PDF/Pub1467_Web.pdf
curl -sLo firstresp.pdf https://www-pub.iaea.org/MTCD/Publications/PDF/epr_firstresponder_web.pdf
curl -sLo glossary.pdf https://www-pub.iaea.org/MTCD/Publications/PDF/PUB1830_web.pdf
for f in *.pdf; do pdftotext -layout "$f" "${f%.pdf}.txt"; done
```

| File | Document |
|---|---|
| `gsr7.txt` | IAEA GSR Part 7 (2015), *Preparedness and Response for a Nuclear or Radiological Emergency* |
| `gsg2.txt` | IAEA GSG-2 (2011), *Criteria for Use in Preparedness and Response for a Nuclear or Radiological Emergency* |
| `firstresp.txt` | EPR-First Responders 2006, *Manual for First Responders to a Radiological Emergency* |
| `glossary.txt` | IAEA Safety Glossary (2018 edition) |

Some sources could not be read when the pack was built, and the rows that depend on them are marked CHECK:

- the IAEA website (www.iaea.org refused the requests);
- the Nuclear Security Series guides;
- RS-G-1.9;
- EPR-IEComm;
- EPR-RANET.

The workshop's own PDF decks are not in the repository, so the 651 source pages can only be checked against those decks.

## Bringing the decisions back

1. **Reviewer:** in the Review tab, choose **Approve** or **Revise** in column E and write notes in column F.
2. **Reviewer:** download the Review tab as CSV (File, then Download, then Comma-separated values).
3. **Maintainer:** run `node scripts/review.mjs sheet <file.csv> --by "Reviewer name"`.
   - **Approved session slides** are recorded in `data/session-deck-reviews.json`, so their Draft badge disappears.
   - **Approved workshop pages** are marked verified in `data/source-coverage-register.json`, with their visual reviewed.
   - **Revise rows** keep the item unverified and store the note.
   - **Outputs:** the browser register, `docs/source-coverage-register.md` and `sw.js` are regenerated.
4. **Maintainer:** review the diff, commit, and deploy.

Blank rows are ignored, so the sheet can come back in several batches.
