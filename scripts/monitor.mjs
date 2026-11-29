#!/usr/bin/env node
// Weekly health check, run by .github/workflows/monitor.yml (and by hand with
// `npm run monitor`). It checks that:
//   1. the live classroom answers and its sign-in page works;
//   2. the retired GitHub Pages copy returns 404;
//   3. every IAEA reference link in the course still resolves.
// It writes a Markdown report (to --report <file> and the job summary) and
// exits 1 when any check fails. A site that refuses automated requests
// (403/429) is reported as "unverified" rather than failed: www.iaea.org
// does this to scripts, and a human can still open the page.

import { readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SITE = process.env.MONITOR_SITE || "https://epr-classroom.mellowpilot.com";
const PAGES = process.env.MONITOR_PAGES || "https://mmisbaah.github.io/radiological-response-classroom/";
const TIMEOUT = 20000;
const UA = "epr-classroom-link-monitor (+https://github.com/mmisbaah/radiological-response-classroom)";

const args = process.argv.slice(2);
const reportPath = args.includes("--report") ? args[args.indexOf("--report") + 1] : null;

async function request(url, { method = "GET", redirect = "follow" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetch(url, { method, redirect, signal: controller.signal, headers: { "user-agent": UA, range: method === "GET" ? "bytes=0-2047" : "" } });
    const body = method === "GET" ? await response.text().catch(() => "") : "";
    return { status: response.status, body, location: response.headers.get("location") };
  } catch (error) {
    return { status: 0, body: "", error: error.name === "AbortError" ? "timed out after " + TIMEOUT / 1000 + " s" : (error.cause?.code || error.message) };
  } finally {
    clearTimeout(timer);
  }
}

// Every IAEA link in the course content, with the files that cite it.
export function iaeaLinks() {
  const found = new Map();
  const walk = dir => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(js|html|json)$/.test(name)) {
        for (const [url] of readFileSync(path, "utf8").matchAll(/https?:\/\/[a-z0-9.-]*iaea\.org[^\s"'`<>)\]\\]*/gi)) {
          if (!found.has(url)) found.set(url, new Set());
          found.get(url).add(relative(root, path));
        }
      }
    }
  };
  for (const dir of ["data", "src"]) walk(join(root, dir));
  for (const file of ["index.html"]) {
    for (const [url] of readFileSync(join(root, file), "utf8").matchAll(/https?:\/\/[a-z0-9.-]*iaea\.org[^\s"'`<>)\]\\]*/gi)) {
      if (!found.has(url)) found.set(url, new Set());
      found.get(url).add(file);
    }
  }
  return [...found].map(([url, files]) => ({ url, files: [...files].sort() })).sort((a, b) => a.url.localeCompare(b.url));
}

const pass = (name, detail) => ({ state: "pass", name, detail });
const fail = (name, detail) => ({ state: "fail", name, detail });
const warn = (name, detail) => ({ state: "unverified", name, detail });
const describe = r => r.status ? "HTTP " + r.status : "no response (" + r.error + ")";

async function siteChecks() {
  const results = [];
  const login = await request(SITE + "/login");
  results.push(login.status === 200 && /sign in/i.test(login.body)
    ? pass("Sign-in page", SITE + "/login answers 200")
    : fail("Sign-in page", SITE + "/login: " + describe(login) + (login.status === 200 ? ", but the page has no sign-in form" : "")));

  const home = await request(SITE + "/", { redirect: "manual" });
  results.push([200, 302, 303, 401].includes(home.status)
    ? pass("Classroom gate", SITE + "/ answers " + home.status + " (signed-out visitors are asked to sign in)")
    : fail("Classroom gate", SITE + "/: " + describe(home)));

  const pages = await request(PAGES, { redirect: "manual" });
  results.push(pages.status === 404
    ? pass("Old GitHub Pages copy", PAGES + " returns 404")
    : fail("Old GitHub Pages copy", PAGES + " should return 404 but gave " + describe(pages) + ". Turn it off under Settings → Pages → Source → None."));
  return results;
}

async function linkCheck({ url, files }) {
  let response = await request(url, { method: "HEAD" });
  if (response.status === 405 || response.status === 501 || response.status === 0 || response.status >= 400) {
    const retry = await request(url);
    if (retry.status) response = retry;
  }
  const where = " (cited in " + files.join(", ") + ")";
  if (response.status >= 200 && response.status < 400) return pass(url, "HTTP " + response.status);
  if (response.status === 403 || response.status === 429) return warn(url, describe(response) + ": the site refuses automated checks; open it by hand to confirm" + where);
  return fail(url, describe(response) + where);
}

async function main() {
  const links = iaeaLinks();
  const site = await siteChecks();
  const linkResults = [];
  for (let i = 0; i < links.length; i += 4) linkResults.push(...await Promise.all(links.slice(i, i + 4).map(linkCheck)));

  const all = [...site, ...linkResults];
  const failed = all.filter(r => r.state === "fail");
  const unverified = all.filter(r => r.state === "unverified");
  const icon = { pass: "✅", fail: "❌", unverified: "⚠️" };
  const row = r => `| ${icon[r.state]} | ${r.name.replace(/\|/g, "%7C")} | ${r.detail.replace(/\|/g, "\\|")} |`;
  const lines = [
    "## EPR Classroom weekly monitor",
    "",
    `Run at ${new Date().toISOString()}: **${failed.length} failed**, ${unverified.length} unverified, ${all.length - failed.length - unverified.length} passed.`,
    "",
    "### Live site",
    "",
    "| | Check | Result |",
    "|---|---|---|",
    ...site.map(row),
    "",
    `### IAEA reference links (${links.length})`,
    "",
    "| | Link | Result |",
    "|---|---|---|",
    ...linkResults.map(row),
    ""
  ];
  const report = lines.join("\n");
  console.log(report);
  if (reportPath) writeFileSync(reportPath, report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
  process.exitCode = failed.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
