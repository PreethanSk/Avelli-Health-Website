CREATE TABLE IF NOT EXISTS waitlist (
  email      TEXT PRIMARY KEY,
  source     TEXT,
  interest   TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
