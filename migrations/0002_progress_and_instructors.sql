-- Adds the instructor role and per-learner progress synced across devices.
--
-- SQLite cannot change a CHECK constraint in place, so the users table is
-- rebuilt with the new role allowed. Ids, hashes and session versions are
-- copied unchanged, so nobody is signed out.
PRAGMA defer_foreign_keys = true;

CREATE TABLE users_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'instructor', 'admin')),
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_iterations INTEGER NOT NULL,
  must_change_password INTEGER NOT NULL DEFAULT 1,
  session_version INTEGER NOT NULL DEFAULT 1,
  disabled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  last_login_at TEXT
);
INSERT INTO users_new (id, username, display_name, role, password_hash, password_salt, password_iterations,
  must_change_password, session_version, disabled, created_at, last_login_at)
SELECT id, username, display_name, role, password_hash, password_salt, password_iterations,
  must_change_password, session_version, disabled, created_at, last_login_at FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;

-- One row per learner: their merged progress as validated JSON (the same
-- shape the browser stores), a revision counter and when it last changed.
CREATE TABLE IF NOT EXISTS progress (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  rev INTEGER NOT NULL DEFAULT 0,
  saved_at INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
