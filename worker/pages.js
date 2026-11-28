// Server-rendered pages for signing in and managing accounts. Everything
// interpolated goes through esc(); the pages need no inline script.

export const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const AUTH_CSS = `:root{color-scheme:light;--bg:#eef3f4;--surface:#fff;--ink:#142b37;--muted:#435d68;--line:#cbdadd;--line-strong:#9aafb5;--accent:#12675e;--accent-ink:#fff;--header:#102b38;--focus:#de8a26;--error-bg:#fdecea;--error:#8a2a12;--ok-bg:#e2f2ee;--ok:#075e49;--code:#f2f7f7;font:100%/1.55 "Segoe UI",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#0c1a21;--surface:#12242d;--ink:#e2eef0;--muted:#a6bec6;--line:#2b4653;--line-strong:#4f6e7b;--accent:#34a894;--accent-ink:#04201c;--header:#07131a;--focus:#f2aa52;--error-bg:#3b1a12;--error:#ffb39c;--ok-bg:#143430;--ok:#80e2bb;--code:#0f2129}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink)}
header{background:var(--header);color:#fff}header .bar{display:flex;align-items:center;gap:.6rem;justify-content:space-between;width:min(1000px,calc(100% - 2rem));margin:auto;padding:.8rem 0}
header a{color:#fff;text-decoration:none;font-weight:750;display:flex;align-items:center;gap:.55rem}header img{width:30px;height:30px}
header nav{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}header nav a,header nav button{font:inherit;font-weight:650;font-size:.92rem;color:#fff;background:#193e4c;border:1px solid #466575;border-radius:.6rem;padding:.4rem .7rem;cursor:pointer;min-height:40px}
main{width:min(1000px,calc(100% - 2rem));margin:1.5rem auto 3rem}.narrow{max-width:27rem;margin-inline:auto}
.card{background:var(--surface);border:1px solid var(--line);border-radius:1rem;padding:clamp(1.1rem,3vw,1.8rem);margin-bottom:1rem}
h1{font-size:1.6rem;line-height:1.15;margin:0 0 .5rem;letter-spacing:-.02em}h2{font-size:1.2rem;margin:0 0 .75rem}p{margin:.4rem 0 1rem}.muted{color:var(--muted)}
label{display:block;font-weight:650;margin:.85rem 0 .3rem}input,select{font:inherit;width:100%;padding:.6rem .65rem;border:1px solid var(--line-strong);border-radius:.55rem;background:var(--surface);color:var(--ink);min-height:44px}
button{font:inherit;font-weight:700;border-radius:.6rem;padding:.6rem 1rem;border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);cursor:pointer;min-height:44px}
button.secondary{background:var(--surface);color:var(--ink);border-color:var(--line)}button.danger{background:var(--surface);color:var(--error);border-color:var(--error)}
:is(a,button,input,select):focus-visible{outline:3px solid var(--focus);outline-offset:2px}a{color:var(--accent)}
.stack>button{width:100%;margin-top:1.1rem}.notice{padding:.75rem 1rem;border-radius:.6rem;margin:0 0 1rem}.error{background:var(--error-bg);color:var(--error)}.ok{background:var(--ok-bg);color:var(--ok)}
.secret{font:600 1.25rem/1.4 ui-monospace,Consolas,monospace;background:var(--code);padding:.7rem .9rem;border-radius:.5rem;letter-spacing:.06em;word-break:break-all;user-select:all}
.hint{font-size:.88rem;color:var(--muted);margin:.3rem 0 0}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:0 1rem;align-items:end}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.6rem .5rem;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:.85rem;color:var(--muted)}
.actions{display:flex;flex-wrap:wrap;gap:.35rem}.actions form{margin:0}.actions button{min-height:36px;padding:.3rem .65rem;font-size:.88rem}
@media (max-width:560px){header .bar{flex-wrap:wrap}header nav{width:100%}}
.pill{display:inline-block;font-size:.78rem;font-weight:700;border:1px solid currentColor;border-radius:1rem;padding:0 .5rem;margin-left:.3rem}.confirm{display:flex;align-items:center;gap:.35rem;font-weight:400;font-size:.85rem;margin:0}.confirm input{width:auto;min-height:0}
@media (max-width:700px){table,thead,tbody,tr,th,td{display:block}thead{display:none}tr{border:1px solid var(--line);border-radius:.75rem;padding:.5rem;margin-bottom:.75rem}td{border:0;padding:.3rem .25rem}}
`;

// Clears the offline copy of the classroom on sign-out so the next person on
// a shared computer cannot open it without signing in. Progress in
// localStorage is kept; it belongs to the device, not the account.
export const LOGOUT_JS = `(async () => {
  try {
    if ("caches" in self) for (const key of await caches.keys()) if (key.startsWith("rrc-")) await caches.delete(key);
    if (navigator.serviceWorker) for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
  } catch (error) {}
  location.replace("/login?signed_out=1");
})();`;

function layout(title, body, { user = null } = {}) {
  const nav = user
    ? '<nav aria-label="Account"><a href="/">Classroom</a>' + (user.role === "admin" ? '<a href="/admin">Admin</a>' : "") +
      '<a href="/account">Account</a><form method="post" action="/logout"><button type="submit">Sign out</button></form></nav>'
    : "";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + ' · Radiological Response Classroom</title><meta name="robots" content="noindex">' +
    '<link rel="icon" href="/img/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/auth/style.css"></head><body>' +
    '<header><div class="bar"><a href="/"><img src="/img/icon.svg" alt="">Radiological Response Classroom</a>' + nav + "</div></header>" +
    '<main id="main">' + body + "</main></body></html>";
}

const notice = (message, kind = "error") => (message ? '<p class="notice ' + kind + '" role="' + (kind === "error" ? "alert" : "status") + '">' + esc(message) + "</p>" : "");

export function loginPage({ error = "", info = "", next = "/", username = "" } = {}) {
  return layout("Sign in", '<div class="narrow"><section class="card"><h1>Sign in</h1>' +
    '<p class="muted">The classroom is for registered workshop participants. Ask your workshop administrator for an account.</p>' +
    notice(error) + notice(info, "ok") +
    '<form method="post" action="/login" class="stack"><input type="hidden" name="next" value="' + esc(next) + '">' +
    '<label for="username">Username</label><input id="username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="32" value="' + esc(username) + '"' + (username ? "" : " autofocus") + ">" +
    '<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="200"' + (username ? " autofocus" : "") + ">" +
    '<button type="submit">Sign in</button></form></section>' +
    '<p class="muted">Forgotten your password? Your administrator can reset it.</p></div>');
}

export function setupPage({ error = "", token = "", username = "" } = {}) {
  return layout("Set up", '<div class="narrow"><section class="card"><h1>Create the administrator account</h1>' +
    '<p class="muted">This one-time page creates the first account. It stops working once an account exists.</p>' + notice(error) +
    '<form method="post" action="/setup" class="stack"><input type="hidden" name="token" value="' + esc(token) + '">' +
    '<label for="username">Username</label><input id="username" name="username" autocomplete="username" autocapitalize="none" required maxlength="32" pattern="[a-z0-9][a-z0-9._\\-]{2,31}" value="' + esc(username) + '">' +
    '<p class="hint">3–32 characters: lowercase letters, digits, dot, dash or underscore.</p>' +
    '<label for="display_name">Your name</label><input id="display_name" name="display_name" maxlength="80" autocomplete="name">' +
    '<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="200">' +
    '<label for="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" autocomplete="new-password" required minlength="10" maxlength="200">' +
    '<button type="submit">Create account and sign in</button></form></section></div>');
}

export function accountPage({ user, error = "", info = "" }) {
  const forced = user.must_change_password === 1;
  return layout("Account", '<div class="narrow"><section class="card"><h1>' + (forced ? "Choose your password" : "Your account") + "</h1>" +
    "<p>Signed in as <strong>" + esc(user.username) + "</strong>" + (user.display_name ? " (" + esc(user.display_name) + ")" : "") + ".</p>" +
    (forced ? '<p class="muted">You signed in with a temporary password. Choose your own to continue to the classroom.</p>' : "") +
    notice(error) + notice(info, "ok") +
    '<form method="post" action="/account" class="stack"><input type="hidden" name="username" value="' + esc(user.username) + '" autocomplete="username">' +
    '<label for="current">' + (forced ? "Temporary password" : "Current password") + '</label><input id="current" name="current" type="password" autocomplete="current-password" required maxlength="200">' +
    '<label for="password">New password</label><input id="password" name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="200">' +
    '<p class="hint">At least 10 characters. A short sentence is easy to remember and hard to guess.</p>' +
    '<label for="confirm">Confirm new password</label><input id="confirm" name="confirm" type="password" autocomplete="new-password" required minlength="10" maxlength="200">' +
    '<button type="submit">Save password</button></form></section>' +
    (forced ? "" : '<p><a href="/">Back to the classroom</a></p>') + "</div>", { user: forced ? null : user });
}

const when = iso => (iso ? esc(iso.slice(0, 16).replace("T", " ")) + " UTC" : "Never");

export function adminPage({ user, users, error = "", info = "", secret = null }) {
  const row = u => {
    const self = u.id === user.id;
    const action = (name, label, cls = "secondary", extra = "") =>
      '<form method="post" action="/admin"><input type="hidden" name="id" value="' + u.id + '"><input type="hidden" name="action" value="' + name + '">' +
      extra + '<button type="submit" class="' + cls + '">' + label + "</button></form>";
    return "<tr><td><strong>" + esc(u.username) + "</strong>" + (self ? '<span class="pill">You</span>' : "") +
      (u.disabled ? '<span class="pill">Disabled</span>' : "") + (u.must_change_password ? '<span class="pill">Temporary password</span>' : "") +
      "<br><span class=\"muted\">" + esc(u.display_name) + "</span></td>" +
      "<td>" + (u.role === "admin" ? "Administrator" : "Learner") + "</td><td>" + when(u.last_login_at) + "</td>" +
      '<td><div class="actions">' + action("reset", "Reset password") +
      (self ? "" : (u.disabled ? action("enable", "Enable") : action("disable", "Disable")) +
        action("role", u.role === "admin" ? "Make learner" : "Make admin") +
        action("delete", "Delete", "danger", '<label class="confirm"><input type="checkbox" name="confirm" value="yes" required> confirm</label>')) +
      "</div></td></tr>";
  };
  const secretBox = secret
    ? '<section class="card" aria-live="polite"><h2>Temporary password for ' + esc(secret.username) + "</h2>" +
      '<p class="secret">' + esc(secret.password) + "</p>" +
      '<p class="muted">Give this to ' + esc(secret.username) + " privately. It is shown only once. They will choose their own password when they first sign in.</p></section>"
    : "";
  return layout("Admin", "<h1>Accounts</h1>" + notice(error) + notice(info, "ok") + secretBox +
    '<section class="card"><h2>Add a person</h2><form method="post" action="/admin"><input type="hidden" name="action" value="create"><div class="row">' +
    '<div><label for="new-username">Username</label><input id="new-username" name="username" required maxlength="32" autocapitalize="none" pattern="[a-z0-9][a-z0-9._\\-]{2,31}"></div>' +
    '<div><label for="new-name">Name</label><input id="new-name" name="display_name" maxlength="80"></div>' +
    '<div><label for="new-role">Role</label><select id="new-role" name="role"><option value="learner">Learner</option><option value="admin">Administrator</option></select></div>' +
    '<div><button type="submit">Create account</button></div></div>' +
    '<p class="hint">Usernames: 3–32 lowercase letters, digits, dot, dash or underscore. A temporary password is generated for you to pass on.</p></form></section>' +
    '<section class="card"><h2>' + users.length + " account" + (users.length === 1 ? "" : "s") + "</h2>" +
    "<table><thead><tr><th>Person</th><th>Role</th><th>Last sign-in</th><th>Actions</th></tr></thead><tbody>" + users.map(row).join("") + "</tbody></table></section>",
  { user });
}

export function messagePage(title, message, { user = null, link = '<a href="/">Go to the classroom</a>' } = {}) {
  return layout(title, '<div class="narrow"><section class="card"><h1>' + esc(title) + "</h1><p>" + esc(message) + "</p><p>" + link + "</p></section></div>", { user });
}

export function signedOutPage() {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Signing out</title>' +
    '<link rel="stylesheet" href="/auth/style.css"><script src="/auth/logout.js" defer></script></head><body><main><p>Signing out…</p>' +
    '<noscript><p><a href="/login">Continue to sign in</a></p></noscript></main></body></html>';
}
