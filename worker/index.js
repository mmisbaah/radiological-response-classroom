// Cloudflare Worker for epr-classroom.mellowpilot.com.
//
// Every request comes here first. Only the sign-in pages and their stylesheet
// and icon are public; every classroom file needs a valid signed session
// cookie, and page loads also confirm the account is still active in D1.
// The classroom files are embedded in the script (see scripts/stage.mjs).

import {
  newPasswordRecord, verifyPassword, burnPasswordCheck, passwordProblem, randomPassword, timingSafeEqual,
  signSession, verifySession, readCookie, sessionCookie, clearedCookie
} from "./auth.js";
import {
  USERNAME, ROLES, normalizeUsername, cleanDisplayName, passwordRecord, countUsers, countActiveAdmins,
  findByUsername, findById, listUsers, createUser, setPassword, setDisabled, setRole, deleteUser, touchLogin, endSessions,
  readProgress, writeProgress, progressForDashboard
} from "./users.js";
import { mergeAcademy, SYNC_LIMIT } from "../src/progress-sync.js";
import { learnerSummary, classSummary, csvOf } from "./dashboard.js";
import { embeddedAssets } from "./assets.js";
import { esc, AUTH_CSS, LOGOUT_JS, loginPage, setupPage, accountPage, adminPage, messagePage, signedOutPage, instructorPage, ROLE_LABEL } from "./pages.js";

const PUBLIC_ASSETS = new Set(["/img/icon.svg", "/img/icon-192.png"]);
const PUBLIC_PREFIXES = ["/fonts/"];
const MAX_FORM_BYTES = 16 * 1024;
const assetsFor = env => env.ASSETS ?? embeddedAssets;

// ---------- Responses ----------

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin"
};
const AUTH_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";

function withHeaders(response, extra = {}) {
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries({ ...BASE_HEADERS, ...extra })) out.headers.set(name, value);
  return out;
}

const html = (body, status = 200, headers = {}) => new Response(body, {
  status,
  headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": AUTH_CSP, ...headers }
});
const redirect = (location, headers = {}) => new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store", ...headers } });
const text = (body, status, headers = {}) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...headers } });

// Only same-site relative paths, never back into the sign-in flow.
export function safeNext(value) {
  const next = String(value ?? "");
  // Browsers strip tabs and newlines from URLs and treat "\\" like "/", so "/\t/evil.example" would become "//evil.example".
  if (!next.startsWith("/") || next.length > 500 || /[\u0000-\u0020\u007f\\]/.test(next) || next.startsWith("//")) return "/";
  if (/^\/(login|logout|setup)(\/|\?|$)/.test(next)) return "/";
  return next;
}

const isNavigation = request =>
  request.headers.get("Sec-Fetch-Mode") === "navigate" ||
  (request.method === "GET" && (request.headers.get("Accept") ?? "").includes("text/html"));

// Forms must come from this site.
function sameOrigin(request, url) {
  const origin = request.headers.get("Origin");
  if (origin) return origin === url.origin;
  return request.headers.get("Sec-Fetch-Site") === "same-origin";
}

// Reads at most MAX_FORM_BYTES whether or not the client declared a length
// (chunked and some HTTP/2-3 bodies arrive without Content-Length).
async function cappedBody(request, limit = MAX_FORM_BYTES) {
  if (Number(request.headers.get("Content-Length") ?? 0) > limit) throw Object.assign(Error("Form too large"), { status: 413 });
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); throw Object.assign(Error("Form too large"), { status: 413 }); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { bytes.set(c, at); at += c.byteLength; }
  return new TextDecoder().decode(bytes);
}

async function readForm(request) {
  const body = await cappedBody(request);
  const type = request.headers.get("Content-Type") ?? "";
  const form = type.startsWith("multipart/form-data")
    ? await new Response(body, { headers: { "Content-Type": type } }).formData()
    : new URLSearchParams(body);
  const get = name => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  return { get };
}

const clientIp = request => request.headers.get("CF-Connecting-IP") ?? "unknown";

async function rateLimited(env, key, limiter = env.LOGIN_LIMITER) {
  if (!limiter?.limit) return false;
  const { success } = await limiter.limit({ key });
  return !success;
}

// ---------- Sessions ----------

async function sessionFrom(request, env) {
  return verifySession(env.SESSION_SECRET, readCookie(request));
}

// The full check: signature, then the account must exist, be enabled and
// still be on the same session version (a reset or role change ends sessions).
async function currentUser(request, env) {
  const session = await sessionFrom(request, env);
  if (!session) return null;
  const user = await findById(env.DB, session.userId);
  if (!user || user.disabled || user.session_version !== session.version) return null;
  accountCache.set(user.id, { version: user.session_version, ready: !user.must_change_password, at: Date.now() });
  return user;
}

// Files (scripts, data, images) also need a live account, not just a signed
// cookie, so a disabled account or a reset password stops file access too.
// A short per-isolate cache keeps this to one D1 read per account every 30 s.
const ACCOUNT_TTL = 30_000;
const accountCache = new Map();
export const forgetAccounts = () => accountCache.clear();
async function activeSession(request, env) {
  const session = await sessionFrom(request, env);
  if (!session) return null;
  const hit = accountCache.get(session.userId);
  // A temporary-password session may only reach the account page until a new password is chosen.
  // Older cookie than the cached version: refused. Newer one (a fresh sign-in after a reset elsewhere): re-check D1.
  if (hit && Date.now() - hit.at < ACCOUNT_TTL && session.version <= hit.version) return hit.version === session.version && hit.ready ? session : null;
  const user = await findById(env.DB, session.userId);
  if (!user || user.disabled) { accountCache.delete(session.userId); return null; }
  accountCache.set(user.id, { version: user.session_version, ready: !user.must_change_password, at: Date.now() });
  return user.session_version === session.version && !user.must_change_password ? session : null;
}

async function startSession(env, user, location) {
  const token = await signSession(env.SESSION_SECRET, { userId: user.id, version: user.session_version, role: user.role });
  return redirect(location, { "Set-Cookie": sessionCookie(token) });
}

// ---------- The classroom page ----------

// The app's index.html has two small inline scripts (theme before paint, and
// the file:// notice). Allow exactly those by hash.
const scriptHashes = new Map();
async function inlineScriptHashes(page) {
  if (scriptHashes.has(page)) return scriptHashes.get(page);
  const hashes = [];
  for (const [, body] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
    hashes.push("'sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) + "'");
  }
  scriptHashes.set(page, hashes);
  return hashes;
}

async function appCsp(page) {
  return "default-src 'self'; script-src 'self' " + (await inlineScriptHashes(page)).join(" ") + " https://static.cloudflareinsights.com; " +
    "style-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://cloudflareinsights.com; worker-src 'self'; manifest-src 'self'; " +
    "object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
}

// Fill the account slot at the foot of the navigation rail.
const ACCOUNT_SLOT = '<div id="account-slot"></div>';
export function accountLinks(user) {
  return '<div id="account-slot"><div class="role">' + (user.role === "learner" ? "Signed in" : esc(ROLE_LABEL[user.role] ?? "Signed in")) + "</div>" +
    '<div class="who">' + esc(user.display_name || user.username) + "</div>" +
    '<div class="acct-links"><a href="/account">Account</a>' + (user.role === "admin" || user.role === "instructor" ? '<a href="/instructor">Dashboard</a>' : "") + (user.role === "admin" ? '<a href="/admin">Admin</a>' : "") +
    '<form method="post" action="/logout"><button type="submit">Sign out</button></form></div>' +
    '<p id="sync-status" class="sync-status" role="status" aria-live="polite"></p></div>';
}

async function serveApp(request, env, user) {
  const response = await assetsFor(env).fetch(request);
  const type = response.headers.get("Content-Type") ?? "";
  if (!response.ok || !type.includes("text/html")) {
    return withHeaders(response, { "Cache-Control": "private, no-cache" });
  }
  const page = await response.text();
  const body = user ? page.replace(ACCOUNT_SLOT, accountLinks(user)) : page;
  const out = new Response(body, response);
  out.headers.delete("Content-Length");
  return withHeaders(out, { "Cache-Control": "private, no-cache", "Content-Security-Policy": await appCsp(page) });
}

// ---------- Handlers ----------

async function login(request, env, url) {
  if (request.method === "GET") {
    if (await currentUser(request, env)) return redirect(safeNext(url.searchParams.get("next")));
    if ((await countUsers(env.DB)) === 0) {
      return html(messagePage("Classroom not set up yet", "An administrator needs to finish setup using the one-time setup link.", { link: "" }));
    }
    return html(loginPage({ next: safeNext(url.searchParams.get("next")), info: url.searchParams.has("signed_out") ? "You have signed out." : "" }));
  }
  if (request.method !== "POST") return text("Method not allowed", 405, { Allow: "GET, POST" });
  if (!sameOrigin(request, url)) return text("Forbidden", 403);
  const form = await readForm(request);
  const username = normalizeUsername(form.get("username")).slice(0, 32);
  const password = form.get("password").slice(0, 200);
  const next = safeNext(form.get("next"));
  // Per address and username, plus a looser per-address cap (a classroom shares one address) against password spraying.
  if (await rateLimited(env, "login:" + clientIp(request) + ":" + username) || await rateLimited(env, "ip:" + clientIp(request), env.LOGIN_IP_LIMITER)) {
    return html(loginPage({ error: "Too many sign-in attempts. Wait a minute and try again.", next, username }), 429, { "Retry-After": "60" });
  }
  const user = username ? await findByUsername(env.DB, username) : null;
  const valid = user ? await verifyPassword(password, passwordRecord(user)) : await burnPasswordCheck(password);
  if (!user || !valid || user.disabled) {
    return html(loginPage({ error: "That username and password don't match an active account.", next, username }), 401);
  }
  await touchLogin(env.DB, user.id);
  return startSession(env, user, user.must_change_password ? "/account" : next);
}

async function setup(request, env, url) {
  if ((await countUsers(env.DB)) > 0) {
    return html(messagePage("Setup already complete", "The administrator account exists. Sign in to continue.", { link: '<a href="/login">Sign in</a>' }), 410);
  }
  const token = request.method === "POST" ? null : url.searchParams.get("token");
  if (request.method === "GET") {
    if (!env.SETUP_TOKEN || !token || !timingSafeEqual(token, env.SETUP_TOKEN)) return html(messagePage("Link not valid", "This setup link is not valid.", { link: "" }), 404);
    return html(setupPage({ token }));
  }
  if (request.method !== "POST") return text("Method not allowed", 405);
  if (!sameOrigin(request, url)) return text("Forbidden", 403);
  const form = await readForm(request);
  const formToken = form.get("token");
  if (!env.SETUP_TOKEN || !timingSafeEqual(formToken, env.SETUP_TOKEN)) return html(messagePage("Link not valid", "This setup link is not valid.", { link: "" }), 404);
  const username = normalizeUsername(form.get("username"));
  const password = form.get("password");
  const again = (error, status = 400) => html(setupPage({ error, token: formToken, username }), status);
  if (!USERNAME.test(username)) return again("Use 3–32 lowercase letters, digits, dot, dash or underscore for the username.");
  if (password !== form.get("confirm")) return again("The two passwords don't match.");
  const problem = passwordProblem(password, { username });
  if (problem) return again(problem);
  await createUser(env.DB, { username, displayName: form.get("display_name"), role: "admin", password: await newPasswordRecord(password), mustChange: false });
  const user = await findByUsername(env.DB, username);
  await touchLogin(env.DB, user.id);
  return startSession(env, user, "/");
}

async function account(request, env, url, user) {
  if (request.method === "GET") return html(accountPage({ user, info: url.searchParams.has("saved") ? "Password saved." : "" }));
  if (request.method !== "POST") return text("Method not allowed", 405);
  if (!sameOrigin(request, url)) return text("Forbidden", 403);
  if (await rateLimited(env, "account:" + user.id)) return html(accountPage({ user, error: "Too many attempts. Wait a minute and try again." }), 429);
  const form = await readForm(request);
  if (form.get("action") === "signout-all") {
    await endSessions(env.DB, user.id);
    accountCache.delete(user.id);
    return html(signedOutPage(), 200, { "Set-Cookie": clearedCookie() });
  }
  const fail = error => html(accountPage({ user, error }), 400);
  if (!(await verifyPassword(form.get("current"), passwordRecord(user)))) return fail("The current password is not correct.");
  const password = form.get("password");
  if (password !== form.get("confirm")) return fail("The two new passwords don't match.");
  const problem = passwordProblem(password, { username: user.username });
  if (problem) return fail(problem);
  if (await verifyPassword(password, passwordRecord(user))) return fail("Choose a password different from the current one.");
  const wasForced = user.must_change_password === 1;
  await setPassword(env.DB, user.id, await newPasswordRecord(password), false);
  const updated = await findById(env.DB, user.id);
  return startSession(env, updated, wasForced ? "/" : "/account?saved=1");
}

async function admin(request, env, url, user) {
  if (user.role !== "admin") return html(messagePage("Administrators only", "Your account can't manage other accounts.", { user }), 403);
  const render = async (extra = {}, status = 200) => html(adminPage({ user, users: await listUsers(env.DB), ...extra }), status);
  if (request.method === "GET") return render();
  if (request.method !== "POST") return text("Method not allowed", 405);
  if (!sameOrigin(request, url)) return text("Forbidden", 403);
  const form = await readForm(request);
  const action = form.get("action");

  if (action === "create") {
    const username = normalizeUsername(form.get("username"));
    const role = ROLES.includes(form.get("role")) ? form.get("role") : "learner";
    if (!USERNAME.test(username)) return render({ error: "Use 3–32 lowercase letters, digits, dot, dash or underscore for the username." }, 400);
    if (await findByUsername(env.DB, username)) return render({ error: "The username " + username + " is already taken." }, 409);
    const password = randomPassword();
    await createUser(env.DB, { username, displayName: cleanDisplayName(form.get("display_name")), role, password: await newPasswordRecord(password), mustChange: true });
    return render({ info: "Created " + username + ".", secret: { username, password } });
  }

  const target = await findById(env.DB, Number(form.get("id")));
  if (!target) return render({ error: "That account no longer exists." }, 404);
  accountCache.delete(target.id);
  const isSelf = target.id === user.id;
  const lastAdmin = target.role === "admin" && !target.disabled && (await countActiveAdmins(env.DB)) <= 1;

  switch (action) {
    case "reset": {
      const password = randomPassword();
      await setPassword(env.DB, target.id, await newPasswordRecord(password), true);
      if (isSelf) {
        const updated = await findById(env.DB, user.id);
        const response = await render({ info: "Your password was reset.", secret: { username: target.username, password } });
        const token = await signSession(env.SESSION_SECRET, { userId: updated.id, version: updated.session_version, role: updated.role });
        response.headers.append("Set-Cookie", sessionCookie(token));
        return response;
      }
      return render({ info: "Reset the password for " + target.username + ". Their other sessions have ended.", secret: { username: target.username, password } });
    }
    case "disable":
      if (isSelf || lastAdmin) return render({ error: "You can't disable your own account or the last administrator." }, 400);
      await setDisabled(env.DB, target.id, true);
      return render({ info: "Disabled " + target.username + ". They have been signed out." });
    case "enable":
      await setDisabled(env.DB, target.id, false);
      return render({ info: "Enabled " + target.username + "." });
    case "role": {
      const role = ROLES.includes(form.get("role")) ? form.get("role") : null;
      if (!role) return render({ error: "Choose a role." }, 400);
      if (role === target.role) return render({ info: target.username + " is already " + ROLE_LABEL[role].toLowerCase() + "." });
      if (isSelf || (lastAdmin && role !== "admin")) return render({ error: "You can't change your own role or demote the last administrator." }, 400);
      await setRole(env.DB, target.id, role);
      return render({ info: target.username + " is now " + (role === "admin" ? "an administrator" : role === "instructor" ? "an instructor" : "a learner") + "." });
    }
    case "delete":
      if (form.get("confirm") !== "yes") return render({ error: "Tick confirm to delete an account." }, 400);
      if (isSelf || lastAdmin) return render({ error: "You can't delete your own account or the last administrator." }, 400);
      await deleteUser(env.DB, target.id);
      return render({ info: "Deleted " + target.username + "." });
    default:
      return render({ error: "Unknown action." }, 400);
  }
}

// ---------- Synced progress ----------

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

async function progressApi(request, env, url, user) {
  if (request.method === "GET") {
    const row = await readProgress(env.DB, user.id);
    return json({ userId: user.id, rev: row?.rev ?? 0, savedAt: row?.saved_at ?? 0, data: row ? JSON.parse(row.data) : null });
  }
  if (request.method !== "PUT" && request.method !== "POST") return text("Method not allowed", 405, { Allow: "GET, PUT, POST" });
  if (!sameOrigin(request, url)) return text("Forbidden", 403);
  if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return text("Send JSON.", 415);
  let incoming;
  try { incoming = JSON.parse(await cappedBody(request, SYNC_LIMIT)); } catch (error) {
    if (error.status === 413) throw error;
    return text("Invalid JSON.", 400);
  }
  if (!incoming || typeof incoming !== "object" || typeof incoming.data !== "object" || incoming.data === null) return text("Expected { data }.", 400);
  // Merge with what the account already holds; retry if another device wrote in between.
  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await readProgress(env.DB, user.id);
    let merged;
    try {
      merged = mergeAcademy(row ? JSON.parse(row.data) : {}, incoming.data);
    } catch {
      return text("Progress data is not valid.", 400);
    }
    merged.sync.owner = user.id;
    const { prefs, ...stored } = merged;
    const data = JSON.stringify(stored);
    if (data.length > SYNC_LIMIT) return text("Too much progress data.", 413);
    if (await writeProgress(env.DB, user.id, data, merged.sync.savedAt, row ? row.rev : null)) {
      return json({ userId: user.id, rev: (row?.rev ?? 0) + 1, savedAt: merged.sync.savedAt, data: stored });
    }
  }
  return text("Busy; try again.", 409);
}

async function instructor(request, env, user, csv = false) {
  if (user.role !== "admin" && user.role !== "instructor") return html(messagePage("Instructors only", "Ask an administrator to give your account the instructor role.", { user }), 403);
  if (request.method !== "GET") return text("Method not allowed", 405);
  const learners = (await progressForDashboard(env.DB)).map(row => learnerSummary(row, row.data));
  if (csv) return new Response(csvOf(learners), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="epr-classroom-progress.csv"', "Cache-Control": "no-store" } });
  const summary = classSummary(learners);
  return html(instructorPage({ user, summary, learners, sessions: summary.sessions }));
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/auth/style.css") return new Response(AUTH_CSS, { headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
  if (path === "/auth/logout.js") return new Response(LOGOUT_JS, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
  if (path === "/robots.txt") return text("User-agent: *\nDisallow: /\n", 200, { "Cache-Control": "public, max-age=86400" });
  if ((PUBLIC_ASSETS.has(path) || PUBLIC_PREFIXES.some(p => path.startsWith(p))) && request.method === "GET") return assetsFor(env).fetch(request);

  if (path === "/login") return login(request, env, url);
  if (path === "/setup") return setup(request, env, url);
  if (path === "/logout") {
    if (request.method !== "POST") return redirect("/");
    if (!sameOrigin(request, url)) return text("Forbidden", 403);
    return html(signedOutPage(), 200, { "Set-Cookie": clearedCookie() });
  }

  if (path === "/api/progress") {
    const user = await currentUser(request, env);
    if (!user || user.must_change_password) return text("Sign in required.", 401);
    return progressApi(request, env, url, user);
  }

  if (path === "/account" || path === "/admin" || path === "/instructor" || path === "/instructor.csv") {
    const user = await currentUser(request, env);
    if (!user) return redirect("/login?next=" + encodeURIComponent(path), { "Set-Cookie": clearedCookie() });
    if (path !== "/account" && user.must_change_password) return redirect("/account");
    if (path === "/account") return account(request, env, url, user);
    if (path === "/admin") return admin(request, env, url, user);
    return instructor(request, env, user, path === "/instructor.csv");
  }

  if (request.method !== "GET" && request.method !== "HEAD") return text("Method not allowed", 405, { Allow: "GET, HEAD" });

  // Classroom page loads: full account check.
  if (isNavigation(request)) {
    const user = await currentUser(request, env);
    if (!user) {
      const headers = readCookie(request) ? { "Set-Cookie": clearedCookie() } : {};
      return redirect("/login?next=" + encodeURIComponent(safeNext(path + url.search)), headers);
    }
    if (user.must_change_password) return redirect("/account");
    return serveApp(request, env, user);
  }

  // Scripts, styles, data and images: a valid signed session is enough.
  if (!(await activeSession(request, env))) return text("Sign in required.", 401);
  return serveApp(request, env, null);
}

export default {
  async fetch(request, env) {
    try {
      return withHeaders(await handle(request, env));
    } catch (error) {
      if (error.status === 413) return withHeaders(text("Request too large.", 413));
      console.error(error);
      return withHeaders(text("Something went wrong. Try again.", 500));
    }
  }
};
