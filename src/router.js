// Hash router. Every screen is reached through location.hash so the app works
// under a GitHub Pages project subpath and offline.

import { main, panel, heading, loadingPanel } from "./dom.js";
import { loadRegister, registerIfLoaded } from "./register.js";
import { homeView, sessionsView, coursePlanView } from "./views/home.js";
import { courseView, lessonView, presentationView, leavePresentation } from "./views/lessons.js";
import { practiceView, instructorView, tabletopTick } from "./views/tabletop.js";
import { toolReference, referenceQuiz, glossaryView, referencesView } from "./views/reference.js";
import { academyRoute } from "./views/academy.js";
import { reviewView } from "./views/review.js";
import { presentationsView, leaveSessionDeck } from "./views/slides.js";
import { lessons } from "../data/lessons.js";

// ---------- Timers that belong to one view ----------
// A clock only runs while the screen that shows it is open; every route change
// clears them all.

const timers = new Map();

export function viewInterval(key, fn, ms) {
  clearViewTimer(key);
  timers.set(key, setInterval(fn, ms));
}
export function clearViewTimer(key) {
  if (timers.has(key)) clearInterval(timers.get(key));
  timers.delete(key);
}
export function clearViewTimers() {
  for (const key of [...timers.keys()]) clearViewTimer(key);
}
export const activeTimers = () => [...timers.keys()];

// ---------- Routes retired in the unified app ----------
// Old bookmarks and saved links keep working by redirecting to the academy
// namespace.

export function legacyRedirect(path) {
  const [place, a, b] = path.split("/");
  switch (place) {
    case "mission-board":
    case "home":
      return "";
    case "course":
      return "academy/lessons/" + (a ?? "0");
    case "lesson":
      return "academy/lesson/" + (a ?? "0") + "/" + (b ?? "0");
    case "presentation":
      return "academy/slides/" + (a ?? "0") + (b === undefined ? "" : "/" + b);
    default:
      return null;
  }
}

// Which navigation item (rail and bottom tabs) a route belongs to.
export function sectionFor(place, value, sub) {
  if (!place) return "home";
  if (["sessions", "plan", "practice", "presentations"].includes(place)) return place;
  if (["toolkit", "terms", "refs", "reference"].includes(place)) return "reference";
  if (place === "review") return "academy/audit";
  if (place === "academy") {
    if (["lessons", "lesson", "slides"].includes(value) || sub === "slides") return "presentations";
    if (["search", "progress", "audit"].includes(value)) return "academy/" + value;
    return "sessions";
  }
  return "home";
}

// Screens that need the lazily loaded source register call this. It renders a
// short loading state the first time, then the real view, unless the learner
// has already moved on.
export function withRegister(render, message = "Loading the source register…") {
  const loaded = registerIfLoaded();
  if (loaded) return render(loaded);
  const requested = location.hash;
  main.innerHTML = loadingPanel(message);
  return loadRegister().then(
    register => { if (location.hash === requested) return render(register); },
    () => {
      if (location.hash === requested) {
        main.innerHTML = panel(heading("Source register", "Not available right now",
          "The source register could not be loaded. Connect once so the classroom can store it for offline use, then try again."));
      }
    }
  );
}

export function route(focus = true) {
  clearViewTimers();
  let path = location.hash.slice(1);
  const redirected = legacyRedirect(path);
  if (redirected !== null) {
    path = redirected;
    history.replaceState(null, "", redirected ? "#" + redirected : location.pathname + location.search);
  }
  // An in-page anchor (e.g. #sessions#day2) is not part of the route.
  path = path.split("#")[0];
  const [place, value, sub, extra] = path.split("/");
  const section = sectionFor(place, value, sub);
  document.querySelectorAll("[data-go]").forEach(button => {
    if (button.dataset.go === section) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.body.classList.remove("drawer-open");
  document.querySelector("[data-drawer-toggle]")?.setAttribute("aria-expanded", "false");
  if (!(place === "academy" && value === "slides")) leavePresentation();
  if (!(place === "academy" && sub === "slides")) leaveSessionDeck();

  let result;
  switch (place) {
    case "practice":
      if (value === "instructor") instructorView();
      else practiceView(value, sub);
      tabletopTick();
      viewInterval("tabletop", tabletopTick, 1000);
      break;
    case "toolkit":
      if (value === "check") referenceQuiz();
      else toolReference(value, sub);
      break;
    case "sessions":
      sessionsView();
      break;
    case "presentations":
      presentationsView(lessons.length);
      break;
    case "plan":
      coursePlanView();
      break;
    case "reference":
      toolReference();
      break;
    case "terms":
      glossaryView();
      break;
    case "refs":
      referencesView();
      break;
    case "review":
      result = reviewView(value, sub);
      break;
    case "academy":
      if (value === "lessons") courseView(sub);
      else if (value === "lesson") lessonView(sub, extra);
      else if (value === "slides") presentationView(sub, extra);
      else result = academyRoute(value, sub, extra);
      break;
    default:
      homeView();
  }
  if (focus) {
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  return result;
}

export function navigate(path) {
  if (location.hash === "#" + path) return route();
  location.hash = "#" + path;
  return undefined;
}
