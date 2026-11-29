// Server-rendered pages for signing in and managing accounts. Everything
// interpolated goes through esc(); the pages need no inline script.

export const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const AUTH_CSS = `@font-face{font-family:"IBM Plex Sans";font-style:normal;font-weight:400 700;font-display:swap;src:url(/fonts/ibm-plex-sans.woff2) format("woff2")}
@font-face{font-family:"Barlow Condensed";font-style:normal;font-weight:700;font-display:swap;src:url(/fonts/barlow-condensed-700.woff2) format("woff2")}
@font-face{font-family:"IBM Plex Mono";font-style:normal;font-weight:500;font-display:swap;src:url(/fonts/ibm-plex-mono-500.woff2) format("woff2")}
:root{color-scheme:light;--paper:#E4E9F0;--surface:#fff;--sunk:#E4E9F0;--ink:#12213B;--ink-2:#4B5870;--line:#CDD5E0;--rail:#13223F;--brass:#7A560E;--btn:#12213B;--btn-ink:#fff;--error-bg:#FBE6E3;--error:#B42318;--ok-bg:#E1F2E8;--ok:#166A40;font:15px/1.55 "IBM Plex Sans",-apple-system,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--paper:#0C1422;--surface:#132036;--sunk:#0F1A2D;--ink:#E5EAF2;--ink-2:#A3AFC2;--line:#24334D;--rail:#08101D;--brass:#D9A645;--btn:#D9A645;--btn-ink:#1A1405;--error-bg:#3A1714;--error:#F08A80;--ok-bg:#12301F;--ok:#4CC38A}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink)}
.center{min-height:100vh;display:grid;place-items:center;padding:24px 16px}
.brand-row{display:flex;align-items:center;gap:12px;margin-bottom:18px}.brand-row img{width:44px;height:44px;border-radius:10px}
.brand-row .k{display:block;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--brass)}.brand-row b{display:block;font-size:1.15rem;line-height:1.2}
header{background:var(--rail);color:#fff}header .bar{display:flex;align-items:center;gap:.6rem;justify-content:space-between;width:min(1000px,calc(100% - 2rem));margin:auto;padding:.8rem 0}
header a{color:#fff;text-decoration:none;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:1.25rem;letter-spacing:.03em;display:flex;align-items:center;gap:.55rem}header img{width:30px;height:30px;border-radius:7px}
header nav{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}header nav a,header nav button{font:600 .88rem "IBM Plex Sans",sans-serif;letter-spacing:0;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:.4rem .75rem;cursor:pointer;min-height:40px}
main.page{width:min(1000px,calc(100% - 2rem));margin:1.5rem auto 3rem}.narrow{width:100%;max-width:26rem;margin-inline:auto}
.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:clamp(1.2rem,3vw,1.6rem);margin-bottom:1rem;box-shadow:0 10px 30px rgba(18,33,59,.08)}
h1{font-size:1.25rem;line-height:1.2;margin:0 0 .5rem}main.page>h1{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-size:2.2rem;letter-spacing:.02em;margin:.2rem 0 1rem}h2{font-size:1.1rem;margin:0 0 .75rem}p{margin:.4rem 0 1rem}.muted{color:var(--ink-2)}
label{display:block;font-weight:600;font-size:.9rem;margin:.9rem 0 .3rem}input,select{font:inherit;width:100%;padding:.6rem .7rem;border:1px solid var(--line);border-radius:10px;background:var(--sunk);color:var(--ink);min-height:46px}
button{font:inherit;font-weight:600;border-radius:10px;padding:.6rem 1rem;border:1px solid var(--btn);background:var(--btn);color:var(--btn-ink);cursor:pointer;min-height:44px}
button.secondary{background:var(--surface);color:var(--ink);border-color:var(--line)}button.danger{background:var(--surface);color:var(--error);border-color:var(--error)}
:is(a,button,input,select):focus-visible{outline:3px solid var(--brass);outline-offset:2px}a{color:var(--brass);font-weight:600}
.stack>button{width:100%;margin-top:1.2rem}.notice{padding:.75rem 1rem;border-radius:10px;margin:0 0 1rem}.error{background:var(--error-bg);color:var(--error)}.ok{background:var(--ok-bg);color:var(--ok)}
.secret{font:500 1.25rem/1.4 "IBM Plex Mono",ui-monospace,Consolas,monospace;background:var(--sunk);padding:.7rem .9rem;border-radius:10px;letter-spacing:.06em;word-break:break-all;user-select:all}
.hint{font-size:.86rem;color:var(--ink-2);margin:.3rem 0 0}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:0 1rem;align-items:end}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.6rem .5rem;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2)}
.actions{display:flex;flex-wrap:wrap;gap:.35rem}.actions form{margin:0}.actions button{min-height:36px;padding:.3rem .65rem;font-size:.86rem}
@media (max-width:560px){header .bar{flex-wrap:wrap}header nav{width:100%}}
.pill{display:inline-block;font-size:.74rem;font-weight:700;border:1px solid currentColor;border-radius:1rem;padding:0 .5rem;margin-left:.3rem}.confirm{display:flex;align-items:center;gap:.35rem;font-weight:400;font-size:.85rem;margin:0}.confirm input{width:auto;min-height:0}
@media (max-width:700px){table,thead,tbody,tr,th,td{display:block}thead{display:none}tr{border:1px solid var(--line);border-radius:12px;padding:.5rem;margin-bottom:.75rem}td{border:0;padding:.3rem .25rem}}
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

const BRAND = '<div class="brand-row"><img src="/img/icon.svg" alt=""><div><span class="k">EPR classroom</span><b>Radiological Response Classroom</b></div></div>';

// Signed-out pages are a centred card with the course name, like the other
// training hubs' sign-in; signed-in pages get the navy bar with account links.
function layout(title, body, { user = null } = {}) {
  const head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + ' · Radiological Response Classroom</title><meta name="robots" content="noindex">' +
    '<link rel="icon" href="/img/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/auth/style.css"></head><body>';
  if (!user) {
    return head + '<main id="main" class="center">' + body.replace('<section class="card">', '<section class="card">' + BRAND) + "</main></body></html>";
  }
  const nav = '<nav aria-label="Account"><a href="/">Classroom</a>' + (user.role === "admin" ? '<a href="/admin">Admin</a>' : "") +
    '<a href="/account">Account</a><form method="post" action="/logout"><button type="submit">Sign out</button></form></nav>';
  return head + '<header><div class="bar"><a href="/"><img src="/img/icon.svg" alt="">Radiological Response</a>' + nav + "</div></header>" +
    '<main id="main" class="page">' + body + "</main></body></html>";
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
    (forced ? "" : '<section class="card"><h2>Signed in somewhere else?</h2><p class="muted">Sign out on every device, for example after using a shared or lost computer.</p>' +
      '<form method="post" action="/account"><input type="hidden" name="action" value="signout-all"><button type="submit" class="secondary">Sign out everywhere</button></form></section>' +
      '<p><a href="/">Back to the classroom</a></p>') + "</div>", { user: forced ? null : user });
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
