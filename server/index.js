import express from "express";
import cors from "cors";
import Database from "better-sqlite3";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database("data.db");

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    leadId INTEGER PRIMARY KEY,
    noteText TEXT NOT NULL,
    summary TEXT,
    updatedAt TEXT NOT NULL
  );
`);

function nowISO() {
  return new Date().toISOString();
}

// Fallback summary (max 20 words)
function fallbackSummary(text) {
  const words = text.trim().split(/\s+/);
  return words.slice(0, 20).join(" ");
}

// ===== API 1: Get Leads from Fake API =====
app.get("/api/leads", async (req, res) => {
  try {
    const r = await fetch("https://jsonplaceholder.typicode.com/users");
    const users = await r.json();

    const leads = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
    }));

    const saved = db.prepare("SELECT * FROM notes").all();
    const map = new Map(saved.map((x) => [x.leadId, x]));

    const finalLeads = leads.map((l) => ({
      ...l,
      summary: map.get(l.id)?.summary || "",
    }));

    res.json(finalLeads);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch leads" });
  }
});

// ===== API 2: Get note of one lead =====
app.get("/api/leads/:id/note", (req, res) => {
  const leadId = Number(req.params.id);
  const row = db
    .prepare("SELECT * FROM notes WHERE leadId = ?")
    .get(leadId);

  res.json(row || { noteText: "", summary: "" });
});

// ===== API 3: Save notes =====
app.post("/api/leads/:id/note", (req, res) => {
  const leadId = Number(req.params.id);
  const { noteText } = req.body;

  db.prepare(`
    INSERT INTO notes (leadId, noteText, summary, updatedAt)
    VALUES (?, ?, '', ?)
    ON CONFLICT(leadId) DO UPDATE SET
      noteText = excluded.noteText,
      updatedAt = excluded.updatedAt
  `).run(leadId, noteText, nowISO());

  res.json({ success: true });
});

// ===== API 4: Generate summary (≤20 words) =====
app.post("/api/leads/:id/generate-summary", (req, res) => {
  const leadId = Number(req.params.id);

  const row = db
    .prepare("SELECT noteText FROM notes WHERE leadId = ?")
    .get(leadId);

  if (!row) {
    return res.status(400).json({ error: "No notes found" });
  }

  const summary = fallbackSummary(row.noteText);

  db.prepare(`
    UPDATE notes
    SET summary = ?, updatedAt = ?
    WHERE leadId = ?
  `).run(summary, nowISO(), leadId);

  res.json({ summary });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
