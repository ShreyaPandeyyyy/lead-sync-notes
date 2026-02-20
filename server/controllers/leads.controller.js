const db = require("../db/database");
const { summarizeNote } = require("../services/ai.service");

// GET /api/leads
const getLeads = (req, res) => {
  db.all("SELECT id, name, note, summary FROM leads", [], (err, rows) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(rows);
  });
};

// POST /api/leads
const createLead = (req, res) => {
  const { name, note } = req.body;

  if (!name) return res.status(400).json({ error: "name is required" });

  db.run(
    "INSERT INTO leads (name, note) VALUES (?, ?)",
    [name, note || ""],
    function (err) {
      if (err) return res.status(500).json({ error: "DB insert failed" });
      res.json({ id: this.lastID, name, note: note || "" });
    }
  );
};

// GET /api/leads/:id/note
const getLeadNote = (req, res) => {
  const { id } = req.params;

  db.get("SELECT note FROM leads WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!row) return res.status(404).json({ error: "Lead not found" });
    res.json({ id: Number(id), note: row.note || "" });
  });
};

// POST /api/leads/:id/note
const updateLeadNote = (req, res) => {
  const { id } = req.params;
  const { note } = req.body;

  if (typeof note !== "string")
    return res.status(400).json({ error: "note must be a string" });

  db.run("UPDATE leads SET note = ? WHERE id = ?", [note, id], function (err) {
    if (err) return res.status(500).json({ error: "DB update failed" });
    if (this.changes === 0) return res.status(404).json({ error: "Lead not found" });
    res.json({ id: Number(id), note });
  });
};

// POST /api/leads/:id/generate-summary
const generateSummary = (req, res) => {
  const { id } = req.params;

  db.get("SELECT note FROM leads WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!row) return res.status(404).json({ error: "Lead not found" });

    const summary = summarizeNote(row.note);

    db.run("UPDATE leads SET summary = ? WHERE id = ?", [summary, id], function (err2) {
      if (err2) return res.status(500).json({ error: "DB update failed" });
      res.json({ id: Number(id), summary });
    });
  });
};

module.exports = {
  getLeads,
  createLead,
  getLeadNote,
  updateLeadNote,
  generateSummary,
};
