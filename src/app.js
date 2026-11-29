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
import { bindSlides } from "./views/slides.js";
import { findModule } from "./views/curriculum.js";

let started = false;

function bindShell() {
  document.addEventListener("click", e => {
    if (e.target.closest("[data-drawer-close]")) {
      document.body.classList.remove("drawer-open");
      document.querySelector("[data-drawer-toggle]")?.setAttribute("aria-expanded", "false");
      return;
    }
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
    // Phones: "More" opens the navigation rail as a drawer.
    if (b.hasAttribute("data-drawer-toggle")) {
      const open = document.body.classList.toggle("drawer-open");
      b.setAttribute("aria-expanded", String(open));
      if (open) document.querySelector("#nav button")?.focus();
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
    if (e.key === "Escape" && document.body.classList.contains("drawer-open")) {
      document.body.classList.remove("drawer-open");
      const toggle = document.querySelector("[data-drawer-toggle]");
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
  bindSlides(findModule);
  window.addEventListener("hashchange", () => route());
  if (initialRoute) route(false);
}
