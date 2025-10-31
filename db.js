const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./tasks.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS Tasks (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    dueDate TEXT,
    priority TEXT,
    status TEXT
  )`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_status ON Tasks(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_priority ON Tasks(priority)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_dueDate ON Tasks(dueDate)`);
});

module.exports = db;
