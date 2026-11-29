// Tests for the sign-in Worker, run in Node against the real Worker code.
// D1 is stood in for by node:sqlite with the real migration; ASSETS serves the
// staged dist/ folder.

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
// Embed the current classroom files first; the Worker imports them.
execFileSync(process.execPath, [join(root, "scripts/stage.mjs")], { stdio: "ignore" });
const { default: worker, safeNext, accountLinks, forgetAccounts } = await import("../worker/index.js");
const auth = await import("../worker/auth.js");

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log("  ✓ " + name);
  } catch (error) {
    console.error("  ✗ " + name + "\n" + (error.stack ?? error));
    process.exitCode = 1;
  }
}

// ---------- Stand-ins for the Cloudflare bindings ----------

class Statement {
  constructor(db, sql, args = []) { Object.assign(this, { db, sql, args }); }
  bind(...args) { return new Statement(this.db, this.sql, args); }
  async first() { return this.db.prepare(this.sql).get(...this.args) ?? null; }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args) }; }
  async run() {
    const result = this.db.prepare(this.sql).run(...this.args);
    return { meta: { last_row_id: Number(result.lastInsertRowid), changes: result.changes } };
  }
}
function d1() {
  const db = new DatabaseSync(":memory:");
  for (const file of readdirSync(join(root, "migrations")).filter(f => f.endsWith(".sql")).sort()) db.exec(readFileSync(join(root, "migrations", file), "utf8"));
  return { prepare: sql => new Statement(db, sql), raw: db };
}

function limiter(limit) {
  const counts = new Map();
  return { async limit({ key }) { counts.set(key, (counts.get(key) ?? 0) + 1); return { success: counts.get(key) <= limit }; } };
}

const ORIGIN = "https://epr-classroom.mellowpilot.com";
const SETUP_TOKEN = "setup-" + auth.randomToken(24);
const env = { DB: d1(), SESSION_SECRET: auth.randomToken(32), SETUP_TOKEN, LOGIN_LIMITER: limiter(10), LOGIN_IP_LIMITER: limiter(60) };

async function call(path, { method = "GET", cookie, form, headers = {}, navigate = method === "GET", body: rawBody } = {}) {
  const h = new Headers(headers);
  if (cookie) h.set("Cookie", auth.COOKIE + "=" + cookie);
  if (navigate) { h.set("Sec-Fetch-Mode", "navigate"); h.set("Accept", "text/html"); }
  if (form) {
    if (!h.has("Origin") && !headers.noOrigin) h.set("Origin", ORIGIN);
    h.set("Content-Type", "application/x-www-form-urlencoded");
    if (!headers.noLength) h.set("Content-Length", String(new TextEncoder().encode(new URLSearchParams(form).toString()).length));
  }
  h.delete("noLength");
  h.delete("noOrigin");
  const response = await worker.fetch(new Request(ORIGIN + path, { method, headers: h, body: form ? new URLSearchParams(form).toString() : rawBody }), env);
  const body = response.status === 204 || response.status === 303 ? "" : await response.text();
  const set = response.headers.get("Set-Cookie") ?? "";
  const token = set.match(new RegExp(auth.COOKIE + "=([^;]*)"))?.[1];
  return { status: response.status, headers: response.headers, body, token };
}
const post = (path, form, cookie, headers) => call(path, { method: "POST", form, cookie, headers, navigate: false });

(async () => {
  console.log("Password hashing and sessions");

  await test("passwords hash with a salt and verify only when correct", async () => {
    const record = await auth.newPasswordRecord("correct horse battery");
    assert.equal(record.iterations, auth.ITERATIONS);
    assert.ok(await auth.verifyPassword("correct horse battery", record));
    assert.ok(!(await auth.verifyPassword("correct horse batterY", record)));
    const again = await auth.newPasswordRecord("correct horse battery");
    assert.notEqual(record.hash, again.hash, "different salt, different hash");
    assert.equal(await auth.burnPasswordCheck("anything"), false);
  });

  await test("session tokens reject tampering and expiry", async () => {
    const token = await auth.signSession(env.SESSION_SECRET, { userId: 7, version: 2, role: "learner" });
    assert.deepEqual((await auth.verifySession(env.SESSION_SECRET, token)).userId, 7);
    const [payload, signature] = token.split(".");
    const forged = auth.b64u(new TextEncoder().encode(JSON.stringify({ u: 1, v: 1, r: "admin", e: Date.now() + 1e9 })));
    assert.equal(await auth.verifySession(env.SESSION_SECRET, forged + "." + signature), null);
    assert.equal(await auth.verifySession("another-secret-another-secret-123", token), null);
    assert.equal(await auth.verifySession(env.SESSION_SECRET, token, Date.now() + 31 * 864e5), null);
    assert.equal(await auth.verifySession(env.SESSION_SECRET, payload), null);
  });

  await test("temporary passwords are long and avoid look-alike characters", () => {
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const pw = auth.randomPassword();
      assert.equal(pw.length, 14);
      assert.ok(!/[01OIl]/.test(pw));
      seen.add(pw);
    }
    assert.equal(seen.size, 200);
  });

  await test("password rules and redirect targets", () => {
    assert.ok(auth.passwordProblem("short"));
    assert.ok(auth.passwordProblem("aaaaaaaaaaaa"));
    assert.ok(auth.passwordProblem("my name is learner1", { username: "learner1" }));
    assert.equal(auth.passwordProblem("a perfectly fine sentence"), null);
    assert.equal(safeNext("/#academy/atoms/1"), "/#academy/atoms/1");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "/logout", "/login?next=/x", "javascript:alert(1)", "/\t/evil.example", "/\n/evil.example", "/\r\n/evil.example", "/ /evil.example", "/x\\evil"]) assert.equal(safeNext(bad), "/", JSON.stringify(bad));
  });

  console.log("First-run setup");

  await test("before setup, sign-in explains that setup is pending and the classroom is closed", async () => {
    assert.match((await call("/login")).body, /not set up yet/);
    const home = await call("/");
    assert.equal(home.status, 303);
    assert.match(home.headers.get("Location"), /^\/login\?next=/);
  });

  await test("the setup link needs the secret token", async () => {
    assert.equal((await call("/setup")).status, 404);
    assert.equal((await call("/setup?token=wrong")).status, 404);
    assert.equal((await call("/setup?token=" + SETUP_TOKEN)).status, 200);
    assert.equal((await post("/setup", { token: "wrong", username: "boss", password: "a long admin password", confirm: "a long admin password" })).status, 404);
  });

  let adminToken;
  await test("setup creates the administrator, signs them in and then closes", async () => {
    const weak = await post("/setup", { token: SETUP_TOKEN, username: "boss", password: "short", confirm: "short" });
    assert.equal(weak.status, 400);
    const done = await post("/setup", { token: SETUP_TOKEN, username: "Boss", display_name: "Workshop Lead", password: "a long admin password", confirm: "a long admin password" });
    assert.equal(done.status, 303);
    assert.ok(done.token);
    adminToken = done.token;
    assert.match(done.headers.get("Set-Cookie"), /HttpOnly; SameSite=Lax/);
    assert.match(done.headers.get("Set-Cookie"), /Secure/);
    assert.equal((await call("/setup?token=" + SETUP_TOKEN)).status, 410);
    const row = env.DB.raw.prepare("SELECT username, role, password_hash FROM users").get();
    assert.equal(row.username, "boss");
    assert.equal(row.role, "admin");
    assert.ok(!row.password_hash.includes("a long admin password"));
  });

  console.log("Gate");

  await test("without a session only the sign-in pages, stylesheet and icon are reachable", async () => {
    assert.equal((await call("/auth/style.css", { navigate: false })).status, 200);
    assert.equal((await call("/img/icon.svg", { navigate: false })).status, 200);
    assert.equal((await call("/fonts/ibm-plex-sans.woff2", { navigate: false })).status, 200);
    assert.equal((await call("/src/main.js", { navigate: false })).status, 401);
    assert.equal((await call("/data/source-register.js", { navigate: false })).status, 401);
    assert.equal((await call("/sw.js", { navigate: false })).status, 401);
    const page = await call("/index.html");
    assert.equal(page.status, 303);
    assert.equal(page.headers.get("Location"), "/login?next=%2Findex.html");
    assert.match((await call("/login")).body, /<form method="post" action="\/login"/);
  });

  await test("a forged or garbage cookie does not open the classroom", async () => {
    assert.equal((await call("/src/main.js", { navigate: false, cookie: "garbage.value" })).status, 401);
    const home = await call("/", { cookie: "garbage.value" });
    assert.equal(home.status, 303);
    assert.match(home.headers.get("Set-Cookie"), /Max-Age=0/);
  });

  await test("signed in, the classroom loads with account links and a strict policy", async () => {
    const home = await call("/", { cookie: adminToken });
    assert.equal(home.status, 200);
    assert.match(home.body, /<script type="module" src="src\/main.js">/);
    assert.ok(home.body.includes(accountLinks({ username: "boss", display_name: "Workshop Lead", role: "admin" })), "account block fills the rail slot");
    assert.match(home.body, /<div class="who">Workshop Lead<\/div>/);
    assert.ok(!home.body.includes('<div id="account-slot"></div>'), "empty slot replaced");
    const csp = home.headers.get("Content-Security-Policy");
    assert.equal((csp.match(/'sha256-/g) ?? []).length, 2, "both inline scripts allowed by hash");
    assert.ok(!csp.includes("unsafe-inline"));
    assert.match(home.headers.get("Cache-Control"), /private/);
    assert.equal(home.headers.get("X-Frame-Options"), "DENY");
    const script = await call("/src/main.js", { cookie: adminToken, navigate: false });
    assert.equal(script.status, 200);
    assert.match(script.headers.get("Cache-Control"), /private/);
  });

  console.log("Sign-in");

  await test("wrong passwords and unknown usernames get the same answer", async () => {
    const wrong = await post("/login", { username: "boss", password: "not the password" });
    const unknown = await post("/login", { username: "nobody", password: "not the password" });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    const message = /don&#39;t match an active account|don't match an active account/;
    assert.match(wrong.body, message);
    assert.match(unknown.body, message);
    assert.equal(wrong.token, undefined);
  });

  await test("forms from another site are refused", async () => {
    assert.equal((await post("/login", { username: "boss", password: "a long admin password" }, null, { Origin: "https://evil.example" })).status, 403);
    assert.equal((await post("/admin", { action: "create", username: "sneaky" }, adminToken, { Origin: "https://evil.example" })).status, 403);
  });

  await test("a correct sign-in sets a session and returns to the requested page", async () => {
    const ok = await post("/login", { username: "BOSS", password: "a long admin password", next: "/#academy/atoms/1" });
    assert.equal(ok.status, 303);
    assert.equal(ok.headers.get("Location"), "/#academy/atoms/1");
    assert.ok(ok.token);
    const open = await post("/login", { username: "boss", password: "a long admin password", next: "https://evil.example" });
    assert.equal(open.headers.get("Location"), "/");
  });

  await test("repeated attempts are rate limited", async () => {
    let last;
    for (let i = 0; i < 12; i++) last = await post("/login", { username: "target", password: "guess " + i }, null, { "CF-Connecting-IP": "203.0.113.9" });
    assert.equal(last.status, 429);
    assert.equal(last.headers.get("Retry-After"), "60");
  });

  console.log("Accounts");

  let tempPassword;
  await test("an administrator adds a learner and gets a one-time temporary password", async () => {
    const created = await post("/admin", { action: "create", username: "learner1", display_name: "<script>alert(1)</script>", role: "learner" }, adminToken);
    assert.equal(created.status, 200);
    tempPassword = created.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    assert.equal(tempPassword.length, 14);
    assert.ok(!created.body.includes("<script>alert(1)</script>"), "names are escaped");
    assert.equal((await post("/admin", { action: "create", username: "learner1" }, adminToken)).status, 409);
    assert.equal((await post("/admin", { action: "create", username: "No Spaces!" }, adminToken)).status, 400);
  });

  let learnerToken;
  await test("a new learner must choose their own password before using the classroom", async () => {
    const first = await post("/login", { username: "learner1", password: tempPassword });
    assert.equal(first.headers.get("Location"), "/account");
    const blocked = await call("/", { cookie: first.token });
    assert.equal(blocked.headers.get("Location"), "/account");
    assert.equal((await call("/src/main.js", { cookie: first.token, navigate: false })).status, 401, "no classroom files before choosing a password");
    const mismatch = await post("/account", { current: tempPassword, password: "my own good password", confirm: "different" }, first.token);
    assert.equal(mismatch.status, 400);
    const saved = await post("/account", { current: tempPassword, password: "my own good password", confirm: "my own good password" }, first.token);
    assert.equal(saved.status, 303);
    assert.equal(saved.headers.get("Location"), "/");
    learnerToken = saved.token;
    assert.equal((await call("/", { cookie: learnerToken })).status, 200);
    assert.equal((await call("/", { cookie: first.token })).status, 303, "the old session ended when the password changed");
  });

  await test("learners can't open the admin screen", async () => {
    const page = await call("/admin", { cookie: learnerToken });
    assert.equal(page.status, 403);
    assert.equal((await post("/admin", { action: "create", username: "intruder" }, learnerToken)).status, 403);
    assert.ok(!(await call("/", { cookie: learnerToken })).body.includes('href="/admin"'));
  });

  await test("resetting a password or disabling an account ends that person's sessions", async () => {
    const id = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'learner1'").get().id;
    const reset = await post("/admin", { action: "reset", id }, adminToken);
    assert.match(reset.body, /class="secret"/);
    assert.equal((await call("/", { cookie: learnerToken })).status, 303);
    const newTemp = reset.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    const back = await post("/login", { username: "learner1", password: newTemp });
    assert.equal(back.headers.get("Location"), "/account");
    await post("/admin", { action: "disable", id }, adminToken);
    assert.equal((await post("/login", { username: "learner1", password: newTemp })).status, 401);
    await post("/admin", { action: "enable", id }, adminToken);
    assert.equal((await post("/login", { username: "learner1", password: newTemp })).status, 303);
  });

  await test("a disabled account or reset password also loses access to classroom files", async () => {
    const id = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'learner1'").get().id;
    env.DB.raw.prepare("UPDATE users SET must_change_password = 0 WHERE id = ?").run(id);
    const reset = await post("/admin", { action: "reset", id }, adminToken);
    const temp = reset.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    env.DB.raw.prepare("UPDATE users SET must_change_password = 0 WHERE id = ?").run(id);
    const login = await post("/login", { username: "learner1", password: temp });
    assert.equal((await call("/src/main.js", { cookie: login.token, navigate: false })).status, 200);
    await post("/admin", { action: "disable", id }, adminToken);
    assert.equal((await call("/src/main.js", { cookie: login.token, navigate: false })).status, 401, "disabled: files refused");
    await post("/admin", { action: "enable", id }, adminToken);
    forgetAccounts();
    assert.equal((await call("/src/main.js", { cookie: login.token, navigate: false })).status, 401, "enabling does not revive the old session");
  });

  await test("sign out everywhere ends every session for that account", async () => {
    const id = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'learner1'").get().id;
    const reset = await post("/admin", { action: "reset", id }, adminToken);
    const temp = reset.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    env.DB.raw.prepare("UPDATE users SET must_change_password = 0 WHERE id = ?").run(id);
    const a = await post("/login", { username: "learner1", password: temp });
    const b = await post("/login", { username: "learner1", password: temp });
    assert.match((await call("/account", { cookie: a.token })).body, /Sign out everywhere/);
    const out = await post("/account", { action: "signout-all" }, a.token);
    assert.equal(out.status, 200);
    assert.match(out.headers.get("Set-Cookie"), /Max-Age=0/);
    assert.equal((await call("/", { cookie: b.token })).status, 303, "the other device is signed out");
    assert.equal((await call("/src/main.js", { cookie: b.token, navigate: false })).status, 401);
  });

  await test("form bodies are capped with or without a declared length, and one address can't spray many usernames", async () => {
    assert.equal((await post("/login", { username: "boss", password: "not the password" }, null, { noLength: "1" })).status, 401, "a form without Content-Length is still read");
    assert.equal((await post("/login", { username: "boss", password: "x".repeat(20000) }, null, { noLength: "1" })).status, 413, "but its size is capped");
    let last;
    for (let i = 0; i < 62; i++) last = await post("/login", { username: "user" + i, password: "guess" }, null, { "CF-Connecting-IP": "198.51.100.7" });
    assert.equal(last.status, 429);
  });

  await test("the last administrator can't be removed or demoted, and deletes need confirming", async () => {
    const adminId = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'boss'").get().id;
    for (const action of ["delete", "disable", "role"]) {
      const res = await post("/admin", { action, id: adminId, confirm: "yes" }, adminToken);
      assert.equal(res.status, 400, action);
    }
    const id = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'learner1'").get().id;
    assert.equal((await post("/admin", { action: "delete", id }, adminToken)).status, 400);
    assert.equal((await post("/admin", { action: "delete", id, confirm: "yes" }, adminToken)).status, 200);
    assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM users").get().n, 1);
  });

  console.log("Progress sync and instructor dashboard");

  async function makeUser(username, role = "learner") {
    const created = await post("/admin", { action: "create", username, display_name: username.toUpperCase(), role }, adminToken);
    const temp = created.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    const first = await post("/login", { username, password: temp }, null, { "CF-Connecting-IP": "192.0.2." + Math.floor(Math.random() * 200) });
    const saved = await post("/account", { current: temp, password: "a good long password", confirm: "a good long password" }, first.token);
    return saved.token;
  }
  const api = (method, cookie, body, headers = {}) => call("/api/progress", {
    method, cookie, navigate: false,
    headers: { ...(body ? { "Content-Type": "application/json", Origin: ORIGIN } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined
  });

  let alice, bob, teacher;
  await test("a learner's progress is saved to their account and merged across devices", async () => {
    alice = await makeUser("alice");
    const empty = JSON.parse((await api("GET", alice)).body);
    assert.equal(empty.data, null);
    assert.ok(Number.isInteger(empty.userId));
    const laptop = { progress: { atoms: 4, decay: 1 }, outputs: { "deck-atoms-what-is-a-nucleus": "0", note1: "old" }, scores: { atoms: 7 }, sync: { savedAt: 1000 } };
    const first = await api("PUT", alice, { data: laptop });
    assert.equal(first.status, 200);
    const phone = { progress: { decay: 3, units: 2 }, outputs: { note1: "newer", "readiness-0": "1" }, sync: { savedAt: 2000 } };
    const merged = JSON.parse((await api("PUT", alice, { data: phone })).body).data;
    assert.deepEqual(merged.progress, { atoms: 4, decay: 3, units: 2 }, "furthest stage wins");
    assert.equal(merged.outputs.note1, "newer", "the more recent copy wins a conflict");
    assert.equal(merged.outputs["deck-atoms-what-is-a-nucleus"], "0", "keys only one copy has are kept");
    assert.equal(merged.scores.atoms, 7);
    assert.equal(merged.sync.owner, empty.userId);
    const back = JSON.parse((await api("GET", alice)).body);
    assert.equal(back.rev, 2);
    assert.deepEqual(back.data.progress, merged.progress);
  });

  await test("sync refuses other sites, non-JSON, bad data, oversize bodies and temporary passwords", async () => {
    assert.equal((await api("PUT", alice, { data: {} }, { Origin: "https://evil.example" })).status, 403);
    assert.equal((await call("/api/progress", { method: "PUT", cookie: alice, navigate: false, headers: { Origin: ORIGIN, "Content-Type": "text/plain" }, body: "{}" })).status, 415);
    assert.equal((await api("PUT", alice, { nope: 1 })).status, 400);
    assert.equal((await api("PUT", alice, { data: { notes: { x: "y".repeat(600 * 1024) } } })).status, 413);
    assert.equal((await api("GET", null)).status, 401);
    const created = await post("/admin", { action: "create", username: "tempuser", role: "learner" }, adminToken);
    const temp = created.body.match(/<p class="secret">([^<]+)<\/p>/)[1];
    const tempLogin = await post("/login", { username: "tempuser", password: temp });
    assert.equal((await api("GET", tempLogin.token)).status, 401);
  });

  await test("each learner only ever sees their own progress", async () => {
    bob = await makeUser("bob");
    const mine = JSON.parse((await api("GET", bob)).body);
    assert.equal(mine.data, null, "Bob does not get Alice's data");
    await api("PUT", bob, { data: { progress: { atoms: 2 }, outputs: { "deck-atoms-what-is-a-nucleus": "2" }, sync: { savedAt: 5 } } });
    assert.equal(JSON.parse((await api("GET", alice)).body).data.progress.atoms, 4);
  });

  await test("instructors see the class dashboard and CSV; learners can't", async () => {
    assert.equal((await call("/instructor", { cookie: alice })).status, 403);
    assert.equal((await call("/instructor.csv", { cookie: alice })).status, 403);
    teacher = await makeUser("teacher", "instructor");
    const page = await call("/instructor", { cookie: teacher });
    assert.equal(page.status, 200);
    assert.match(page.body, /Instructor dashboard/);
    assert.match(page.body, /ALICE/);
    assert.match(page.body, /Session completion by learner/);
    assert.match(page.body, /Most-missed quick checks/);
    assert.ok(!page.body.includes("<script"), "server-rendered, no script");
    assert.match(page.headers.get("Content-Security-Policy"), /script-src 'self'/);
    const csv = await call("/instructor.csv", { cookie: teacher, navigate: false });
    assert.match(csv.headers.get("Content-Disposition"), /attachment/);
    assert.match(csv.body.split("\r\n")[0], /^Username,Name,Role,Sessions completed/);
    assert.ok(csv.body.includes("alice,ALICE,learner,1,"), "Alice completed one session");
    assert.match((await call("/", { cookie: teacher })).body, /href="\/instructor"/);
  });

  await test("administrators set any of the three roles from the accounts page", async () => {
    const id = env.DB.raw.prepare("SELECT id FROM users WHERE username = 'bob'").get().id;
    const res = await post("/admin", { action: "role", id, role: "instructor" }, adminToken);
    assert.match(res.body, /bob is now an instructor/);
    assert.equal(env.DB.raw.prepare("SELECT role FROM users WHERE id = ?").get(id).role, "instructor");
    assert.equal((await post("/admin", { action: "role", id, role: "overlord" }, adminToken)).status, 400);
    assert.match((await call("/admin", { cookie: adminToken })).body, /<option value="instructor" selected>/);
  });

  await test("the migration keeps existing accounts and session versions", async () => {
    const db = new DatabaseSync(":memory:");
    db.exec(readFileSync(join(root, "migrations/0001_users.sql"), "utf8"));
    db.prepare("INSERT INTO users (username, role, password_hash, password_salt, password_iterations, session_version) VALUES ('old', 'admin', 'h', 's', 1, 7)").run();
    db.exec(readFileSync(join(root, "migrations/0002_progress_and_instructors.sql"), "utf8"));
    const row = db.prepare("SELECT id, role, session_version FROM users WHERE username = 'old'").get();
    assert.deepEqual({ ...row }, { id: 1, role: "admin", session_version: 7 });
    db.prepare("INSERT INTO users (username, role, password_hash, password_salt, password_iterations) VALUES ('t', 'instructor', 'h', 's', 1)").run();
    db.prepare("INSERT INTO progress (user_id, data) VALUES (1, '{}')").run();
  });

  await test("signing out clears the cookie and the offline copy", async () => {
    const out = await post("/logout", {}, adminToken);
    assert.equal(out.status, 200);
    assert.match(out.headers.get("Set-Cookie"), /Max-Age=0/);
    assert.match(out.body, /\/auth\/logout\.js/);
    const script = await call("/auth/logout.js", { navigate: false });
    assert.match(script.body, /caches\.delete/);
    assert.match(script.body, /unregister/);
    assert.equal((await call("/logout")).status, 303, "GET does not sign out");
  });

  await test("classroom files are served with ETags and revalidate", async () => {
    const login = await post("/login", { username: "boss", password: "a long admin password" });
    const first = await call("/css/classroom.css", { cookie: login.token, navigate: false });
    assert.equal(first.status, 200);
    const etag = first.headers.get("ETag");
    assert.ok(etag);
    const again = await call("/css/classroom.css", { cookie: login.token, navigate: false, headers: { "If-None-Match": etag } });
    assert.equal(again.status, 304);
    assert.equal((await call("/img/lesson-2-photo.jpg", { cookie: login.token, navigate: false })).headers.get("Content-Type"), "image/jpeg");
    assert.equal((await call("/nope.js", { cookie: login.token, navigate: false })).status, 404);
  });

  await test("the Worker module only exports functions and the default handler (Workers rejects other exports)", async () => {
    const exports = await import("../worker/index.js");
    for (const [name, value] of Object.entries(exports)) assert.ok(name === "default" || typeof value === "function", name + " is not a function");
  });

  await test("every response carries the security headers", async () => {
    for (const path of ["/login", "/", "/auth/style.css", "/src/main.js"]) {
      const res = await call(path, { navigate: path !== "/src/main.js" && path !== "/auth/style.css" });
      assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff", path);
      assert.ok(res.headers.get("Strict-Transport-Security"), path);
    }
    assert.match((await call("/robots.txt", { navigate: false })).body, /Disallow: \//);
  });

  console.log("\n" + passed + " worker checks passed" + (process.exitCode ? ", some failed." : "."));
})();
