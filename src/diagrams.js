// Hand-drawn SVG diagrams for the operational sessions. Self-contained markup
// (no script, no inline style), coloured by classes in css/classroom.css so they
// follow the stage, light and dark themes, and print in the PDF handouts.
// Terms follow IAEA EPR-First Responders 2006 and GSR Part 7.

const arrowDefs = id => '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="dg-head"/></marker></defs>';
const t = (x, y, text, cls = "dg-t", anchor = "middle") => '<text x="' + x + '" y="' + y + '" class="' + cls + '" text-anchor="' + anchor + '">' + text + "</text>";
const box = (x, y, w, h, cls = "dg-box") => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" class="' + cls + '"/>';
const line = (x1, y1, x2, y2, marker, cls = "dg-line") => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + cls + '"' + (marker ? ' marker-end="url(#' + marker + ')"' : "") + "/>";
const svg = (id, w, h, label, body) => '<svg class="dg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + arrowDefs(id) + body + "</svg>";

export const DIAGRAMS = {
  cordons: {
    title: "Scene layout and cordons",
    claim: "The inner cordoned area surrounds the hazard and is entered only through a logged access point; command, staging and public services sit outside, upwind of it.",
    svg: () => svg("ar-cord", 820, 450, "Scene layout: inner cordoned area around the source inside an outer cordoned area, with command, staging and public services upwind outside",
      // wind
      line(40, 34, 170, 34, "ar-cord", "dg-line dg-accent") + t(105, 24, "Wind", "dg-s") +
      // services outside, upwind (left)
      [["Incident command post", 70], ["Staging and storage", 160], ["Public information centre", 250], ["Public processing area", 340]].map(([label, y]) =>
        box(20, y, 190, 62) + t(115, y + 37, label, "dg-t dg-small")).join("") +
      // outer cordon
      '<rect x="250" y="56" width="550" height="370" rx="18" class="dg-zone dg-warm"/>' + t(525, 82, "Outer cordoned area · security perimeter", "dg-s") +
      // inner cordon
      '<circle cx="520" cy="250" r="128" class="dg-zone dg-hot"/>' + t(520, 176, "Inner cordoned area", "dg-t") + t(520, 196, "safety perimeter", "dg-s") +
      '<circle cx="520" cy="250" r="16" class="dg-source"/>' + t(520, 290, "Source", "dg-t dg-small") +
      // access control point
      box(354, 226, 56, 48, "dg-box dg-key") + t(382, 256, "ACP", "dg-t dg-small") +
      line(210, 191, 352, 240, "ar-cord") + t(262, 178, "logged entry", "dg-s") +
      // exit corridor
      line(648, 250, 790, 250, "ar-cord", "dg-line dg-dash") + t(718, 238, "exit corridor", "dg-s") +
      // contamination control
      box(440, 384, 160, 34) + t(520, 406, "Exit monitoring", "dg-t dg-small") + line(520, 378, 520, 386, null) +
      // triage
      box(270, 330, 120, 40) + t(330, 355, "Triage", "dg-t dg-small") + line(396, 330, 430, 312, "ar-cord") +
      t(115, 432, "All outside, upwind", "dg-s"))
  },
  notification: {
    title: "Notification and escalation chain",
    claim: "Reports travel up the domestic chain with acknowledgment at each hop; only the national contact point crosses into the international lane (USIE, IEC, RANET).",
    svg: () => svg("ar-note", 840, 420, "Notification chain: field report to dispatch to incident command to the national contact point, then USIE to the IAEA Incident and Emergency Centre and RANET assistance",
      t(20, 22, "DOMESTIC", "dg-lane", "start") +
      [["Field team", "observer", 20], ["Dispatch", "warning point", 230], ["Incident command", "response organizations", 440], ["National contact", "point / authority", 650]].map(([a, b, x]) =>
        box(x, 50, 170, 74, x === 650 ? "dg-box dg-key" : "dg-box") + t(x + 85, 82, a) + t(x + 85, 104, b, "dg-s")).join("") +
      [[190, 230, "report"], [400, 440, "notify"], [610, 650, "escalate"]].map(([x1, x2, label]) =>
        line(x1, 74, x2 - 2, 74, "ar-note") + t((x1 + x2) / 2, 42, label, "dg-s") + line(x2, 106, x1 + 2, 106, "ar-note", "dg-line dg-dash") + t((x1 + x2) / 2, 142, "ack", "dg-s")).join("") +
      t(420, 172, "location · time · evidence · uncertainty; backup channel if no acknowledgment", "dg-s") +
      '<line x1="20" y1="190" x2="820" y2="190" class="dg-line dg-dash dg-faint"/>' +
      t(20, 222, "INTERNATIONAL", "dg-lane", "start") +
      box(650, 250, 170, 74, "dg-box dg-key") + t(735, 282, "National contact") + t(735, 304, "point", "dg-s") +
      box(440, 250, 170, 74) + t(525, 282, "USIE") + t(525, 304, "official exchange", "dg-s") +
      box(230, 250, 170, 74) + t(315, 282, "IAEA IEC") + t(315, 304, "coordinates", "dg-s") +
      box(20, 250, 170, 74) + t(105, 282, "RANET") + t(105, 304, "registered offers", "dg-s") +
      line(735, 126, 735, 248, "ar-note") + t(745, 200, "only this hop", "dg-s", "start") +
      line(650, 287, 612, 287, "ar-note") + line(440, 287, 402, 287, "ar-note") + line(230, 287, 192, 287, "ar-note") +
      '<path d="M105 326 C105 400 735 400 735 328" class="dg-line dg-dash" marker-end="url(#ar-note)"/>' + t(420, 392, "assistance the State requested", "dg-s"))
  },
  command: {
    title: "Unified command and interfaces",
    claim: "Agency leads share one command and one set of objectives; each person reports to one supervisor, and partners connect through agreed interfaces rather than ad hoc calls.",
    svg: () => svg("ar-cmd", 840, 430, "Unified command of police, fire, health and radiation leads over operations, planning, logistics and administration, with interfaces to hospital, regulator and investigators",
      box(170, 20, 500, 92, "dg-box dg-key") + t(420, 48, "Unified command · shared objectives") +
      ["Police", "Fire", "Health", "Radiation"].map((a, i) => box(190 + i * 120, 62, 104, 36, "dg-chip") + t(242 + i * 120, 86, a, "dg-t dg-small")).join("") +
      [["Operations", "tactical work", 20], ["Planning", "picture and plan", 230], ["Logistics", "resources", 440], ["Administration", "records, staff", 650]].map(([a, b, x]) =>
        box(x, 190, 170, 74) + t(x + 85, 222, a) + t(x + 85, 244, b, "dg-s") + line(420, 114, x + 85, 188, "ar-cmd")).join("") +
      t(690, 150, "one supervisor per person", "dg-s") +
      [["Hospital", 20], ["Regulator", 230], ["Investigators", 440], ["Public information", 650]].map(([a, x]) =>
        box(x, 330, 170, 48, "dg-box dg-ghost") + t(x + 85, 360, a, "dg-t dg-small") + line(x + 85, 266, x + 85, 328, null, "dg-line dg-dash")).join("") +
      t(420, 306, "interfaces: what is shared, who decides, when to escalate, confirmed handover", "dg-s") +
      t(420, 412, "Continuing log and planning cycle: objectives → assignments → log → handover", "dg-s"))
  },
  decon: {
    title: "Reception and decontamination flow",
    claim: "People move one way from the potentially contaminated side to the clean side; urgent casualties go straight to medical care with contamination noted, and belongings leave by their own route.",
    svg: () => svg("ar-dec", 860, 400, "Decontamination flow: triage, monitoring, undress and bag, wash, re-monitor, then the clean side; urgent casualties branch to medical care; belongings go to labelled storage",
      '<rect x="10" y="40" width="600" height="250" rx="16" class="dg-zone dg-warm"/>' + t(310, 64, "Potentially contaminated side", "dg-s") +
      '<rect x="622" y="40" width="228" height="250" rx="16" class="dg-zone dg-cool"/>' + t(736, 64, "Clean side", "dg-s") +
      [["Triage", 26, 96], ["Monitor", 140, 96], ["Undress, bag", 250, 122], ["Wash", 386, 88], ["Re-monitor", 488, 108]].map(([a, x, w]) => box(x, 150, w, 60) + t(x + w / 2, 186, a, "dg-t dg-small")).join("") +
      [[122, 140], [236, 250], [372, 386], [474, 488]].map(([a, b]) => line(a, 180, b - 2, 180, "ar-dec")).join("") +
      line(596, 180, 630, 180, "ar-dec") + box(632, 140, 208, 80, "dg-box dg-key") + t(736, 172, "Dress, register") + t(736, 196, "advice, follow-up", "dg-s") +
      '<path d="M542 212 C542 254 430 254 430 214" class="dg-line dg-dash" marker-end="url(#ar-dec)"/>' + t(486, 268, "still contaminated", "dg-s") +
      line(74, 148, 74, 106, "ar-dec", "dg-line dg-accent") + box(26, 72, 330, 32, "dg-box dg-key") + t(191, 93, "Urgent care now, contamination noted", "dg-t dg-small") +
      line(311, 212, 311, 318, "ar-dec") + box(200, 320, 222, 46) + t(311, 348, "Labelled bags → storage", "dg-t dg-small") +
      t(430, 392, "one-way flow; staff and supplies on separate routes", "dg-s"))
  },
  survey: {
    title: "Reading a survey grid",
    claim: "Each cell answers a different question depending on its quantity and method; a blank cell is unmeasured, not zero, and gets an owner and a review time.",
    svg: () => {
      const cells = [
        ["0.2", "d"], ["0.3", "d"], ["", "u"], ["0.2", "d"], ["", "u"],
        ["0.4", "d"], ["4.0", "h"], ["0.6", "d"], ["", "u"], ["0.2", "d"],
        ["0.3", "d"], ["40 cps", "c"], ["0.5", "d"], ["0.3", "d"], ["", "u"],
        ["", "u"], ["0.2", "d"], ["0.2", "d"], ["", "u"], ["0.1", "d"]
      ];
      const grid = cells.map(([v, k], i) => {
        const x = 20 + (i % 5) * 74, y = 50 + Math.floor(i / 5) * 64;
        const cls = { d: "dg-cell", h: "dg-cell dg-hotcell", c: "dg-cell dg-countcell", u: "dg-cell dg-blank" }[k];
        return '<rect x="' + x + '" y="' + y + '" width="68" height="58" rx="6" class="' + cls + '"/>' + t(x + 34, y + 35, k === "u" ? "?" : v, k === "u" ? "dg-s" : "dg-t dg-small");
      }).join("");
      const steps = [["Unit, time, instrument recorded?", "no → ask for the field record"], ["Same quantity and method?", "no → keep the results apart"], ["Blank cell?", "yes → unmeasured: owner + review time"], ["Still current after a change?", "no → measure again"]];
      return svg("ar-grid", 860, 400, "Survey grid with dose-rate cells, one count-rate cell and blank unmeasured cells, beside four decision questions",
        t(20, 34, "Dose rate µSv/h (fictional)", "dg-s", "start") + grid +
        '<rect x="20" y="320" width="18" height="16" rx="3" class="dg-cell dg-countcell"/>' + t(44, 333, "count rate: contamination probe", "dg-s", "start") +
        '<rect x="20" y="344" width="18" height="16" rx="3" class="dg-cell dg-blank"/>' + t(44, 357, "unmeasured", "dg-s", "start") +
        steps.map(([q, a], i) => box(430, 40 + i * 84, 410, 64) + t(450, 66 + i * 84, (i + 1) + ". " + q, "dg-t dg-small", "start") + t(450, 88 + i * 84, a, "dg-s", "start") +
          (i < 3 ? line(635, 104 + i * 84, 635, 122 + i * 84, "ar-grid") : "")).join(""));
    }
  }
};

export const diagramNames = Object.keys(DIAGRAMS);

export function diagramFigure(name, caption = "") {
  const d = DIAGRAMS[name];
  if (!d) return "";
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  return '<figure class="dg-figure">' + d.svg() + (caption ? "<figcaption>" + esc(caption) + "</figcaption>" : "") + "</figure>";
}
