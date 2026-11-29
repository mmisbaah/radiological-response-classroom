// Light and dark themes. "system" follows prefers-color-scheme; choosing a
// theme stores it with the rest of the classroom preferences.

import { academy, save } from "./store.js";

const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;

export const effectiveTheme = () =>
  academy.prefs.theme === "system" ? (media?.matches ? "dark" : "light") : academy.prefs.theme;

export function applyTheme() {
  const root = document.documentElement;
  const dark = effectiveTheme() === "dark";
  // Light is the neumorphic theme shared with the other training hubs; dark is navy.
  root.dataset.theme = dark ? "dark" : "light";
  root.classList.toggle("neu", !dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#08101D" : "#E4E9F0");
  for (const button of document.querySelectorAll("[data-theme-toggle]")) {
    button.setAttribute("aria-pressed", String(dark));
    button.textContent = dark ? "Light theme" : "Dark theme";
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
