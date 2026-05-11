const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "rules.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL,
    match_type TEXT NOT NULL CHECK (match_type IN ('contains', 'startsWith', 'exact')),
    action_type TEXT NOT NULL CHECK (action_type IN ('highlight', 'tooltip')),
    highlight_color TEXT,
    tooltip_label TEXT
  );
`);

function fromSqlRow(row) {
  return {
    id: row.id,
    keyword: row.keyword,
    matchType: row.match_type,
    actionType: row.action_type,
    highlightColor: row.highlight_color,
    tooltipLabel: row.tooltip_label,
  };
}

function fetchRules() {
  const rows = db.prepare("SELECT * FROM rules ORDER BY id ASC").all();
  return rows.map(fromSqlRow);
}

function saveRule(payload) {
  const stmt = db.prepare(`
    INSERT INTO rules (keyword, match_type, action_type, highlight_color, tooltip_label)
    VALUES (@keyword, @match_type, @action_type, @highlight_color, @tooltip_label)
  `);
  const info = stmt.run({
    keyword: payload.keyword,
    match_type: payload.matchType,
    action_type: payload.actionType,
    highlight_color: payload.highlightColor ?? null,
    tooltip_label: payload.tooltipLabel ?? null,
  });
  const row = db
    .prepare("SELECT * FROM rules WHERE id = ?")
    .get(info.lastInsertRowid);
  return fromSqlRow(row);
}

module.exports = { db, fetchRules, saveRule };
