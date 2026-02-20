const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// absolute path to DB file
const dbPath = path.join(__dirname, "../data.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("DB connection error:", err);
  } else {
    console.log("SQLite DB connected");
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      note TEXT
    )
  `);
  db.run(`ALTER TABLE leads ADD COLUMN summary TEXT`, (err) => {
  // ignore error if column already exists
});
});

module.exports = db;
