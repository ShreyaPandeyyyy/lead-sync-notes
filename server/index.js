// server/index.js
const Database = require("better-sqlite3");
const express = require("express");
const cors = require("cors");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= DATABASE =================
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
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 20).join(" ");
}

// ================= HEALTH CHECK =================
app.get("/healthz", (req, res) => {
  res.status(200).send("OK");
});

// ================= API 1: GET LEADS =================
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

    // include noteText + summary so UI search/table works
    const finalLeads = leads.map((l) => ({
      ...l,
      note: map.get(l.id)?.noteText || "",
      summary: map.get(l.id)?.summary || "",
    }));

    res.json(finalLeads);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch leads" });
  }
});

// ================= API 2: GET NOTE =================
app.get("/api/leads/:id/note", (req, res) => {
  const leadId = Number(req.params.id);

  const row = db.prepare("SELECT * FROM notes WHERE leadId = ?").get(leadId);

  // UI expects: { note: "..." } (and optionally summary)
  res.json({ note: row?.noteText || "", summary: row?.summary || "" });
});

// ================= API 3: SAVE NOTE =================
app.post("/api/leads/:id/note", (req, res) => {
  try {
    const leadId = Number(req.params.id);

    // ✅ Frontend sends { note: noteText }
    const note = String(req.body?.note ?? "").trim();

    if (!note) {
      return res.status(400).json({ error: "Note cannot be empty" });
    }

    db.prepare(`
      INSERT INTO notes (leadId, noteText, summary, updatedAt)
      VALUES (?, ?, '', ?)
      ON CONFLICT(leadId) DO UPDATE SET
        noteText = excluded.noteText,
        updatedAt = excluded.updatedAt
    `).run(leadId, note, nowISO());

    // UI comment said: Backend returns { id, note }
    res.json({ id: leadId, note });
  } catch (err) {
    res.status(500).json({ error: "Failed to save note" });
  }
});

// ================= API 4: GENERATE SUMMARY =================
app.post("/api/leads/:id/generate-summary", (req, res) => {
  try {
    const leadId = Number(req.params.id);

    const row = db.prepare("SELECT noteText FROM notes WHERE leadId = ?").get(leadId);

    if (!row || !row.noteText) {
      return res.status(400).json({ error: "No notes found" });
    }

    const summary = fallbackSummary(row.noteText);

    db.prepare(`
      UPDATE notes
      SET summary = ?, updatedAt = ?
      WHERE leadId = ?
    `).run(summary, nowISO(), leadId);

    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate summary" });
  }
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});