// Phone-sized browser tests: real touch input, the offline service worker,
// lazy loading, theme, migration and the review screen.
const { test, expect } = require("@playwright/test");
const fs = require("node:fs");

const phone = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };
test.use(phone);

// Fail any test that logs a console error or throws.
const consoleErrors = new Map();
test.beforeEach(async ({ page }, info) => {
  const errors = [];
  consoleErrors.set(info.testId, errors);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
});
test.afterEach(async ({}, info) => {
  expect(consoleErrors.get(info.testId), "console errors").toEqual([]);
});

// Answer the Foundations readiness check in the page's own store so Workshop sessions open.
const passReadiness = page => page.evaluate(async () => {
  const base = location.href;
  const [{ academy, save }, { readinessItems }] = await Promise.all([import(new URL("src/store.js", base).href), import(new URL("data/simulations.js", base).href)]);
  readinessItems.forEach((q, i) => (academy.outputs["readiness-" + i] = String(q[2])));
  save();
});

const noHorizontalOverflow = async page =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

test("first load: modules only, no source register, course shell with bottom tabs and drawer", async ({ page }) => {
  const requests = [];
  page.on("request", request => requests.push(new URL(request.url()).pathname));
  await page.goto("./");
  await expect(page.locator(".hero h1")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start from zero" })).toBeVisible();
  expect(requests.some(p => p.endsWith("/src/main.js"))).toBe(true);
  expect(requests.some(p => p.includes("source-register"))).toBe(false);
  expect(requests.some(p => p.endsWith("/fonts/barlow-condensed-700.woff2"))).toBe(true);

  const topbar = await page.locator(".topbar").boundingBox();
  expect(topbar.height).toBeLessThan(80);
  await expect(page.locator(".tabs")).toBeVisible();
  await expect(page.locator("#rail")).not.toBeInViewport();
  await page.locator(".tabs").getByRole("button", { name: "Sessions" }).tap();
  await expect(page.getByRole("heading", { name: "Sessions", level: 1 })).toBeVisible();
  await expect(page.locator('.tabs [data-go="sessions"]')).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "More" }).tap();
  await expect(page.locator("#rail")).toBeInViewport();
  await page.locator("#nav").getByRole("button", { name: "Reference" }).tap();
  await expect(page.getByRole("heading", { name: "IAEA guidance" })).toBeVisible();
  await expect(page.locator("#rail")).not.toBeInViewport();
  expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)).toBe("none");

  for (const route of ["", "#sessions", "#plan", "#academy/atoms/1", "#academy/slides/4/3", "#practice/0/2", "#toolkit/criteria/0", "#academy/game/site", "#review/d1-goals"]) {
    await page.goto("./" + route);
    await page.waitForSelector("#main > *");
    await noHorizontalOverflow(page);
  }

  await page.goto("./#academy/search");
  await expect(page.locator("#academy-results")).toBeVisible();
  expect(requests.some(p => p.endsWith("/data/source-register.js"))).toBe(true);
});

test("touch placement, Thaana, search and portable MERIDIA", async ({ page, browser }) => {
  await page.goto("./#academy/monitoring/0");
  await expect(page.getByRole("heading", { name: "Readiness check" })).toBeVisible();
  await page.getByText("Open Reference Index", { exact: true }).tap();
  await page.locator("#academy-query").fill("5.69");
  await expect(page.locator("mark").first()).toHaveText("5.69");
  await expect(page.getByText("IAEA Official Reference", { exact: true }).first()).toBeVisible();

  await page.goto("./#academy/game/site");
  await page.locator('[data-site-pick="0"]').tap();
  await page.locator('[data-site-drop="West yard"]').tap();
  await expect(page.locator('[data-site-place="0"]')).toHaveValue("West yard");

  await page.goto("./#academy/game/press");
  const dv = page.locator('[data-academy-output="press-dhivehi"]');
  await dv.fill("ދިވެހި");
  await expect(dv).toHaveAttribute("dir", "rtl");
  await page.getByRole("button", { name: "Thaana input" }).tap();
  await expect(page.locator('[data-academy-output="press-initial"]')).toHaveAttribute("dir", "rtl");

  await page.goto("./#academy/game/meridia");
  await page.locator("#solo-role").selectOption("Medical / Reception Lead");
  for (let i = 0; i < 5; i++) await page.locator('[data-academy-output="meridia-0-reason-' + i + '"]').fill("ދިވެހި · Evidence and uncertainty " + i);
  await page.getByText("Commit decision", { exact: true }).tap();
  await page.getByText("Receive next inject", { exact: true }).tap();
  await expect(page.getByText("Carry-over issue", { exact: true })).toBeVisible();

  await page.goto("./#academy/progress");
  for (const format of ["JSON", "Markdown"]) {
    const download = page.waitForEvent("download");
    await page.getByText("Export " + format, { exact: true }).tap();
    const file = await (await download).path();
    const other = await browser.newContext(phone);
    try {
      const restored = await other.newPage();
      await restored.goto("./#academy/progress");
      await restored.locator("#academy-import").setInputFiles({
        name: format === "JSON" ? "progress.json" : "progress.md", mimeType: "text/plain", buffer: fs.readFileSync(file)
      });
      await expect(restored.locator("#academy-status")).toHaveText("Progress imported.");
      await restored.goto("./#academy/game/meridia");
      await expect(restored.locator("#solo-role")).toHaveValue("Medical / Reception Lead");
      await expect(restored.getByText("Carry-over issue", { exact: true })).toBeVisible();
      await restored.getByText("Decision log", { exact: true }).tap();
      await expect(restored.getByText(/ދިވެހި · Evidence and uncertainty 0/)).toBeVisible();
      expect(await restored.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    } finally {
      await other.close();
    }
  }
});

test("session presentations fit a phone, swipe, and Dr Reef explains quick checks", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".hero h1")).toBeVisible();
  await passReadiness(page);
  // One slide of every kind, across phases, without sideways scrolling.
  for (const [id, n] of [["atoms", 0], ["goals", 2], ["framework", 12], ["interfaces", 3], ["monitoring", 14], ["meridia", 8], ["units", 25], ["island-brief", 7]]) {
    await page.goto("./#academy/" + id + "/slides/" + n);
    await expect(page.locator("[data-session-deck] .sl")).toBeVisible();
    await expect(page.locator("#deck-reef .reef-text")).not.toBeEmpty();
    await noHorizontalOverflow(page);
  }
  await page.goto("./#academy/roles/1");
  await page.locator(".mission-stage-tabs").getByRole("button", { name: "Slides" }).tap();
  await expect(page).toHaveURL(/#academy\/roles\/slides\/\d+$/);

  await page.goto("./#academy/roles/slides/0");
  const frame = page.locator("#deck-slide");
  const box = await frame.boundingBox();
  await page.evaluate(([x, y, w]) => {
    const el = document.querySelector("#deck-slide .sl-body");
    const touch = (type, cx) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchend" ? [] : [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: el, clientX: cx, clientY: y })] }));
    touch("touchstart", x + w - 30);
    touch("touchend", x + 30);
  }, [box.x, box.y + box.height / 2, box.width]);
  await expect(page).toHaveURL(/#academy\/roles\/slides\/1$/);

  const quick = await page.evaluate(async () => {
    const { loadDeck } = await import(new URL("src/session-decks.js", location.href).href);
    const slides = await loadDeck("roles");
    const n = slides.findIndex(s => s.k === "quick");
    return { n, a: slides[n].a, hint: slides[n].hint, why: slides[n].why };
  });
  await page.goto("./#academy/roles/slides/" + quick.n);
  await expect(page.locator("#deck-reef .reef-text")).toHaveText(quick.hint);
  await page.locator('[data-deck-answer="' + quick.a + '"]').tap();
  await expect(page.locator("#deck-reef .reef-text")).toHaveText(quick.why);
  await expect(page.locator(".sl-fb.ok")).toBeVisible();
  await noHorizontalOverflow(page);
});

test("service worker caches the classroom so it works offline", async ({ page, context }) => {
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Wait until the precache and the background copy of the source register exist.
  await expect.poll(async () => page.evaluate(async () => {
    const names = await caches.keys();
    for (const name of names) {
      const cache = await caches.open(name);
      if (await cache.match(new URL("data/source-register.js", location.href).href) && await cache.match(new URL("data/session-decks/meridia.js", location.href).href)) return true;
    }
    return false;
  }), { timeout: 30000 }).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".hero h1")).toBeVisible();
  await page.goto("./#academy/slides/2/5");
  await expect(page.locator('[data-session-deck="lesson-2"] .sl-sheet')).toBeVisible();
  await page.goto("./#academy/units/slides/4");
  await expect(page.locator("[data-session-deck] .reef-text")).toBeVisible();
  await page.goto("./#academy/search");
  await page.locator("#academy-query").fill("OIL");
  await expect(page.locator(".result-badge").first()).toBeVisible();
  await page.goto("./#academy/lesson/1/0");
  await expect(page.locator(".panel").first()).toBeVisible();
  await context.setOffline(false);
});

test("dark mode follows the system and the toggle persists", async ({ browser }) => {
  const context = await browser.newContext({ ...phone, colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("./");
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  // Navy dark theme, as in the other training hubs.
  expect(await background()).toBe("rgb(12, 20, 34)");
  expect(await page.evaluate(() => document.documentElement.classList.contains("neu"))).toBe(false);
  await page.locator(".topbar").getByRole("button", { name: "Light theme" }).tap();
  // Neumorphic light theme.
  expect(await background()).toBe("rgb(228, 233, 240)");
  expect(await page.evaluate(() => document.documentElement.classList.contains("neu"))).toBe(true);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("light");
  expect(await background()).toBe("rgb(228, 233, 240)");
  await context.close();
});

test("data saved by the earlier build is migrated on first load", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("radiological-classroom-v1", JSON.stringify({ board: { "0-facts": "Old board note" }, done: { 0: true }, positions: { 3: "bad" } }));
  });
  // A full reload, so the store reads the legacy key as it would on first load.
  await page.evaluate(() => history.replaceState(null, "", "#practice/0/1"));
  await page.reload();
  await expect(page.locator('[data-note="0-facts"]')).toHaveValue("Old board note");
  const stored = await page.evaluate(() => ({
    legacy: localStorage.getItem("radiological-classroom-v1"),
    current: JSON.parse(localStorage.getItem("radiological-academy-v1"))
  }));
  expect(stored.legacy).toBeNull();
  expect(stored.current.classroom.done).toEqual({ 0: true });
  expect(stored.current.classroom.positions).toEqual({});
});

test("SME sign-off records a decision and exports the updated register", async ({ page }) => {
  await page.goto("./#review/d1-goals");
  await expect(page.getByRole("heading", { name: "SME sign-off" })).toBeVisible();
  await page.locator("#review-name").fill("Test Reviewer");
  const first = page.locator(".review-item").first();
  await first.locator('[data-review-flag="explanationVerified"]').check();
  await expect(page.locator("#review-summary")).toContainText("1decisions not yet exported");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download updated register (JSON)" }).tap();
  const register = JSON.parse(fs.readFileSync(await (await download).path(), "utf8"));
  const reviewed = register.decks.flatMap(d => d.slides).filter(s => s.reviewedBy === "Test Reviewer");
  expect(reviewed.length).toBe(1);
  expect(reviewed[0].explanationVerified).toBe(true);
  await noHorizontalOverflow(page);
});
