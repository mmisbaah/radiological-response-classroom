// Account storage in D1.

export const USERNAME = /^[a-z0-9][a-z0-9._-]{2,31}$/;
export const ROLES = ["learner", "admin"];

export const normalizeUsername = value => String(value ?? "").trim().toLowerCase();
export const cleanDisplayName = value => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 80);

const passwordRecord = row => ({ hash: row.password_hash, salt: row.password_salt, iterations: row.password_iterations });
export { passwordRecord };

export const countUsers = async db => (await db.prepare("SELECT COUNT(*) AS n FROM users").first()).n;
export const countActiveAdmins = async db =>
  (await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND disabled = 0").first()).n;

export const findByUsername = (db, username) =>
  db.prepare("SELECT * FROM users WHERE username = ?").bind(normalizeUsername(username)).first();
export const findById = (db, id) => db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();

export async function listUsers(db) {
  const { results } = await db.prepare(
    "SELECT id, username, display_name, role, must_change_password, disabled, created_at, last_login_at FROM users ORDER BY role DESC, username"
  ).all();
  return results;
}

export async function createUser(db, { username, displayName, role, password, mustChange = true }) {
  const result = await db.prepare(
    "INSERT INTO users (username, display_name, role, password_hash, password_salt, password_iterations, must_change_password) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(normalizeUsername(username), cleanDisplayName(displayName), role, password.hash, password.salt, password.iterations, mustChange ? 1 : 0).run();
  return result.meta?.last_row_id;
}

// Every security-relevant change bumps session_version, which ends the
// person's existing sessions.
export const setPassword = (db, id, password, mustChange) => db.prepare(
  "UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?, must_change_password = ?, session_version = session_version + 1 WHERE id = ?"
).bind(password.hash, password.salt, password.iterations, mustChange ? 1 : 0, id).run();

export const setDisabled = (db, id, disabled) =>
  db.prepare("UPDATE users SET disabled = ?, session_version = session_version + 1 WHERE id = ?").bind(disabled ? 1 : 0, id).run();

export const setRole = (db, id, role) =>
  db.prepare("UPDATE users SET role = ?, session_version = session_version + 1 WHERE id = ?").bind(role, id).run();

export const endSessions = (db, id) =>
  db.prepare("UPDATE users SET session_version = session_version + 1 WHERE id = ?").bind(id).run();

export const deleteUser = (db, id) => db.prepare("DELETE FROM users WHERE id = ?").bind(id).run();

export const touchLogin = (db, id) =>
  db.prepare("UPDATE users SET last_login_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?").bind(id).run();
