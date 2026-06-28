const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "ebbb.sqlite"));

db.exec(`
  CREATE TABLE IF NOT EXISTS fasit (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

function getFasit() {
  const row = db.prepare("SELECT data FROM fasit WHERE id = 1").get();
  return row ? JSON.parse(row.data) : null;
}

function setFasit(data) {
  const now = new Date().toISOString();
  data.updatedAt = now;
  db.prepare(`
    INSERT INTO fasit (id, data, updated_at) VALUES (1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
  `).run(JSON.stringify(data), now);
  return data;
}

module.exports = { getFasit, setFasit };
