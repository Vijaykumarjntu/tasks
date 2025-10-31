const express = require('express');
const cors = require("cors");
const sqlite3 = require('sqlite3').verbose();
const db = require('./db');

const app = express();
const port = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use(express.static('public'));  


// Create Task
app.post('/tasks', (req, res) => {
  const { title, description, priority, dueDate, status } = req.body;

  const query = `INSERT INTO Tasks (title, description, dueDate, priority, status)
                 VALUES (?, ?, ?, ?, ?)`;

  db.run(query, [title, description, dueDate, priority, status], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: 'Task created successfully' });
  });
});

// Get all tasks
app.get('/tasks', (req, res) => {
    const { status, priority } = req.query;
    let query = "SELECT * FROM Tasks WHERE 1=1";
    const params = [];
    if (status) { query += " AND status = ?"; params.push(status); }
    if (priority) { query += " AND priority = ?"; params.push(priority); }
    db.all(query, params, (err, rows) => {
        if (err) {
        return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});



// Update task

app.patch('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { status, priority } = req.body;
  const updates = [];
  const params = [];
  if (status) { updates.push("status = ?"); params.push(status); }
  if (priority) { updates.push("priority = ?"); params.push(priority); }
  if (!updates.length) return res.status(400).json({ error: "Nothing to update" });
  params.push(id);
  db.run(`UPDATE Tasks SET ${updates.join(', ')} WHERE Id = ?`, params, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes, message: "Task updated successfully" });
  });
});

// Delete task
app.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM Tasks WHERE Id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes, message: 'Task deleted successfully' });
  });
});


app.get('/insights', (req, res) => {
  db.all(`
    SELECT priority, COUNT(*) as count FROM Tasks GROUP BY priority
  `, [], (err, byPriority) => {
    if (err) return res.status(500).json({ error: err.message });
    db.get(`SELECT COUNT(*) as dueSoon FROM Tasks WHERE dueDate <= date('now', '+3 days')`, [], (err2, dueSoon) => {
      res.json({ byPriority, dueSoon: dueSoon.dueSoon });
    });
  });
});

app.listen(port, () => console.log(`Server running on port ${port}`));

module.exports = app;
