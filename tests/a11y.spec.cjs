// Accessibility gate: axe-core scans the main screens in light and dark themes,
// on desktop and phone widths. Serious and critical violations fail the build;
// moderate and minor ones are printed so they can be fixed over time.
const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");

const ROUTES = [
  ["home", ""],
  ["sessions", "#sessions"],
  ["presentations", "#presentations"],
  ["course plan", "#plan"],
  ["session slides (cover)", "#academy/atoms/slides/0"],
  ["session slides (quick check)", "#academy/monitoring/slides/10"],
  ["session slides (diagram)", "#academy/monitoring/slides/23"],
  ["lesson deck", "#academy/slides/2/5"],
  ["session page", "#academy/monitoring/0"],
  ["practice", "#practice/0/2"],
  ["toolkit", "#toolkit/criteria/0"],
  ["reference", "#reference"],
  ["glossary", "#terms"],
  ["review", "#review/d1-goals"]
];

// Text each deck route must show, so a wrong id can't pass by scanning the home page.
const expectText = {
  "session slides (cover)": "Atoms and radioactive material",
  "session slides (quick check)": "Which team would collect samples",
  "session slides (diagram)": "Reading the survey grid",
  "session page": "Emergency monitoring"
};

const GATE = new Set(["serious", "critical"]);

// Open Workshop sessions without clicking through the readiness check.
const passReadiness = page => page.evaluate(async () => {
  const base = location.href;
  const [{ academy, save }, { readinessItems }] = await Promise.all([import(new URL("src/store.js", base).href), import(new URL("data/simulations.js", base).href)]);
  readinessItems.forEach((q, i) => (academy.outputs["readiness-" + i] = String(q[2])));
  save();
});

const describe = v => v.id + " (" + v.impact + "): " + v.help + "\n    " +
  v.nodes.slice(0, 4).map(n => n.target.join(" ") + (n.failureSummary ? " — " + n.failureSummary.split("\n").slice(1).join(" ").trim() : "")).join("\n    ");

for (const scheme of ["light", "dark"]) {
  for (const [width, height, label] of [[1280, 800, "desktop"], [375, 812, "phone"]]) {
    test(`axe: ${scheme} theme, ${label}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("./");
      await page.waitForSelector("#main > *");
      await passReadiness(page);
      const failures = [];
      for (const [name, hash] of ROUTES) {
        await page.goto("./" + hash);
        await page.waitForSelector("#main > *");
        await page.waitForTimeout(150);
        // Guard against a route silently falling back to another screen.
        if (expectText[name]) await expect(page.locator("#main"), name).toContainText(expectText[name]);
        const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        for (const v of result.violations) {
          const line = `[${scheme}/${label}] ${name}: ${describe(v)}`;
          if (GATE.has(v.impact)) failures.push(line);
          else console.log("note " + line);
        }
      }
      expect(failures, failures.join("\n\n")).toEqual([]);
    });
  }
}
