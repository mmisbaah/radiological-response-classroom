// Wires the classroom together: one set of document-level listeners, the
// header controls, the theme, and the router.

import { main } from "./dom.js";
import { route, navigate } from "./router.js";
import { bindTheme, toggleTheme } from "./theme.js";
import { bindLessons } from "./views/lessons.js";
import { bindTabletop } from "./views/tabletop.js";
import { bindReference } from "./views/reference.js";
import { bindAcademy } from "./views/academy.js";
import { bindSimulations } from "./views/simulations.js";
import { bindReview } from "./views/review.js";

let started = false;

function bindShell() {
  document.addEventListener("click", e => {
    // The skip link moves focus without touching the hash (the hash is the route).
    const skip = e.target.closest("a.skip");
    if (skip) {
      e.preventDefault();
      main.focus();
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.route !== undefined || b.dataset.go !== undefined || b.dataset.tool !== undefined) {
      const go = b.dataset.go === "home" ? "" : b.dataset.go;
      navigate(b.dataset.route ?? go ?? "toolkit/" + b.dataset.tool);
      return;
    }
    if (b.hasAttribute("data-menu-toggle")) {
      const header = b.closest("header");
      const open = header.classList.toggle("menu-open");
      b.setAttribute("aria-expanded", String(open));
      if (open) header.querySelector("nav button")?.focus();
      return;
    }
    if (b.hasAttribute("data-theme-toggle")) {
      toggleTheme();
      return;
    }
    // Thaana input: switch the text boxes on this screen to right-to-left Dhivehi.
    if (b.hasAttribute("data-dv-input")) {
      const stage = b.closest(".academy-stage") ?? document.querySelector(".academy-stage");
      if (!stage) return;
      const active = stage.classList.toggle("thaana-input");
      stage.querySelectorAll("textarea").forEach(area => {
        area.dir = active ? "rtl" : area.dataset.nativeDirection ?? "auto";
        if (active) area.lang = "dv";
        else if (!area.dataset.nativeDirection) area.removeAttribute("lang");
      });
      b.setAttribute("aria-pressed", String(active));
    }
  });
  document.addEventListener("keydown", e => {
    const header = document.querySelector("header");
    if (e.key === "Escape" && header?.classList.contains("menu-open")) {
      header.classList.remove("menu-open");
      const toggle = header.querySelector("[data-menu-toggle]");
      toggle?.setAttribute("aria-expanded", "false");
      toggle?.focus();
    }
  });
}

export function start({ initialRoute = true } = {}) {
  if (started) return;
  started = true;
  bindShell();
  bindTheme();
  bindLessons();
  bindTabletop();
  bindReference();
  bindAcademy();
  bindSimulations();
  bindReview();
  window.addEventListener("hashchange", () => route());
  if (initialRoute) route(false);
}
