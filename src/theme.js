// Light and dark themes. "system" follows prefers-color-scheme; choosing a
// theme stores it with the rest of the classroom preferences.

import { academy, save } from "./store.js";

const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export const effectiveTheme = () =>
  academy.prefs.theme === "system" ? (media?.matches ? "dark" : "light") : academy.prefs.theme;

export function applyTheme() {
  const root = document.documentElement;
  if (academy.prefs.theme === "system") delete root.dataset.theme;
  else root.dataset.theme = academy.prefs.theme;
  const dark = effectiveTheme() === "dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#07131a" : "#102b38");
  const button = document.querySelector("[data-theme-toggle]");
  if (button) {
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    const label = button.querySelector(".theme-label");
    if (label) label.textContent = dark ? "Light mode" : "Dark mode";
    const icon = button.querySelector(".theme-icon");
    if (icon) icon.textContent = dark ? "☀" : "☾";
  }
}

export function toggleTheme() {
  academy.prefs.theme = effectiveTheme() === "dark" ? "light" : "dark";
  save();
  applyTheme();
}

export function bindTheme() {
  media?.addEventListener?.("change", () => { if (academy.prefs.theme === "system") applyTheme(); });
  applyTheme();
}
