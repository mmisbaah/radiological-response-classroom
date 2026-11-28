// Shared DOM helpers. Every string that is not authored markup must pass
// through esc() before it reaches innerHTML.

export const main = document.querySelector("#main");

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = value => String(value ?? "").replace(/[&<>"']/g, c => entities[c]);

// Only http(s) links leave the classroom; anything else becomes inert.
export function safeUrl(url) {
  try {
    const parsed = new URL(String(url), location.href);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

export const navButton = (route, label, active = false) =>
  '<button data-route="' + esc(route) + '"' + (active ? ' aria-current="page"' : "") + ">" + label + "</button>";
export const pageNav = (items, label) =>
  '<nav class="actions page-nav" aria-label="' + esc(label) + '">' + items.join("") + "</nav>";
export const heading = (label, title, description = "") =>
  '<p class="eyebrow">' + label + "</p><h1>" + title + "</h1>" + (description ? "<p>" + description + "</p>" : "");
export const panel = content => '<section class="panel">' + content + "</section>";
export const tag = (name, body) => '<section class="academy-layer"><strong>[' + name + "]</strong><p>" + body + "</p></section>";
export const loadingPanel = message => '<section class="panel"><p class="loading" role="status">' + esc(message) + "</p></section>";

// Replace one container's markup instead of the whole page, then put focus back
// on the control the learner was using (or the nearest equivalent).
export function updateRegion(selector, html, focusSelector) {
  const region = typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!region) return null;
  region.innerHTML = html;
  if (focusSelector) region.querySelector(focusSelector)?.focus();
  return region;
}

export function setStatus(selector, message) {
  const node = document.querySelector(selector);
  if (node) node.textContent = message;
}

export function download(filename, content, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
