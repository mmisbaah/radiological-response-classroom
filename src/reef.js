// Dr Reef: the classroom's slide guide, in the same spirit as Captain Coral in
// the Instructor Guide. A fictional radiation-protection specialist who
// explains every slide in plain words. Not a real person, and not an IAEA
// employee or endorsement.

// Own escaping (no DOM import), so scripts and exports can use this module too.
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const GUIDE_NAME = "Dr Reef";

export const REEF_SVG = `<svg class="reef-avatar" viewBox="0 0 64 64" aria-hidden="true">
  <path d="M12 64 Q12 47 32 45 Q52 47 52 64 Z" fill="#F4F7FA"/>
  <path d="M26 46 L32 58 L38 46 Q32 49 26 46 Z" fill="#1F7A72"/>
  <path d="M25 46 L30 64 M39 46 L34 64" stroke="#C9D3DE" stroke-width="1.2"/>
  <rect x="38" y="52" width="7" height="8" rx="1.5" fill="#E0AE4C"/>
  <circle cx="41.5" cy="56" r="1.6" fill="#13223F"/>
  <ellipse cx="32" cy="31" rx="16" ry="16.5" fill="#C98D62"/>
  <circle cx="16" cy="32" r="3.8" fill="#B87D55"/><circle cx="48" cy="32" r="3.8" fill="#B87D55"/>
  <path d="M15.5 29 Q15 13 32 12 Q49 13 48.5 29 Q44 20 32 20 Q21 20 15.5 29 Z" fill="#2A1B12"/>
  <circle cx="32" cy="10.5" r="5.5" fill="#2A1B12"/>
  <circle cx="25" cy="32" r="5.2" fill="none" stroke="#13223F" stroke-width="1.7"/>
  <circle cx="39" cy="32" r="5.2" fill="none" stroke="#13223F" stroke-width="1.7"/>
  <path d="M30.2 32 H33.8" stroke="#13223F" stroke-width="1.7"/>
  <circle cx="25" cy="32.5" r="1.9" fill="#1D1505"/><circle cx="39" cy="32.5" r="1.9" fill="#1D1505"/>
  <circle cx="25.7" cy="31.8" r=".6" fill="#fff"/><circle cx="39.7" cy="31.8" r=".6" fill="#fff"/>
  <circle cx="20" cy="39" r="2.4" fill="#E88C7A" opacity=".5"/><circle cx="44" cy="39" r="2.4" fill="#E88C7A" opacity=".5"/>
  <path d="M26.5 40.5 Q32 45.5 37.5 40.5" stroke="#5A2A1A" stroke-width="2" fill="none" stroke-linecap="round"/>
  <g class="reef-meter">
    <path d="M10 64 L8 50" stroke="#F4F7FA" stroke-width="7" stroke-linecap="round"/>
    <rect x="2" y="40" width="12" height="10" rx="2" fill="#13223F"/>
    <rect x="4" y="42" width="8" height="4" rx="1" fill="#7FD8C6"/>
    <path d="M14 43 L19 41" stroke="#13223F" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;

// The guide's panel inside the slide: avatar and label on one line, then the
// explanation, then an optional "Remember" line.
export function reefPanel(label, text, remember = "", animate = true) {
  return '<aside class="reef' + (animate ? " a-rise d2" : "") + '" aria-label="' + esc(GUIDE_NAME) + '"><div class="reef-h">' + REEF_SVG + "<span>" + esc(label) + "</span></div>" +
    '<p class="reef-text">' + esc(text) + "</p>" +
    (remember ? '<p class="reef-r"><b>Remember</b> ' + esc(remember) + "</p>" : "") + "</aside>";
}
