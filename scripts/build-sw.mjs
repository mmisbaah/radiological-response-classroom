#!/usr/bin/env node
// Writes the cache list and content-hash version into sw.js.
//
// PRECACHE: everything the first page load needs (HTML, CSS, every ES module
// under src/, eager data modules, images, manifest).
// ON_DEMAND: large files fetched only when a screen needs them.
//
// Usage: node scripts/build-sw.mjs [--check]

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIXED_ON_DEMAND = ["data/source-register.js", "data/source-coverage-register.json"];
const isDeck = f => f.startsWith("data/session-decks/");

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap(name => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? walk(path) : [path.split(sep).join("/")];
  });
}

export function precacheList() {
  const files = [
    "index.html",
    "manifest.webmanifest",
    ...walk("css"),
    ...walk("fonts").filter(f => f.endsWith(".woff2")),
    ...walk("src"),
    ...walk("data").filter(f => f.endsWith(".js") && !FIXED_ON_DEMAND.includes(f) && !isDeck(f)),
    ...walk("img")
  ];
  return ["./", ...files.sort()];
}

// Large files fetched only when a screen needs them: the source registers and
// each session's presentation. The service worker copies the .js ones in the
// background after installing, so they work offline too.
export const ON_DEMAND = [...FIXED_ON_DEMAND, ...walk("data").filter(isDeck).sort()];

export function buildServiceWorker() {
  const precache = precacheList();
  const hash = createHash("sha256");
  for (const file of [...precache.filter(f => f !== "./"), ...ON_DEMAND]) {
    hash.update(file);
    hash.update(readFileSync(join(root, file)));
  }
  const version = hash.digest("hex").slice(0, 12);
  const block = "// BUILD:START\n" +
    "const VERSION = " + JSON.stringify(version) + ";\n" +
    "const PRECACHE = [\n" + precache.map(f => "  " + JSON.stringify(f)).join(",\n") + "\n];\n" +
    "const ON_DEMAND = " + JSON.stringify(ON_DEMAND) + ";\n" +
    "// BUILD:END";
  const current = readFileSync(join(root, "sw.js"), "utf8");
  const next = current.replace(/\/\/ BUILD:START[\s\S]*?\/\/ BUILD:END/, block);
  return { current, next, version, count: precache.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const { current, next, version, count } = buildServiceWorker();
  if (current === next) {
    console.log("sw.js is up to date (version " + version + ", " + count + " precached files).");
  } else if (check) {
    console.error("sw.js is out of date. Run npm run build and commit the result.");
    process.exit(1);
  } else {
    writeFileSync(join(root, "sw.js"), next);
    console.log("Updated sw.js (version " + version + ", " + count + " precached files).");
  }
}
