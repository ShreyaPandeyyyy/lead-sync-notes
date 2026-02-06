import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_BASE || "https://lead-sync-notes.onrender.com";

function NotesModal({ open, lead, onClose, onSaved }) {
  const [noteText, setNoteText] = useState("");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !lead) return;

    setStatus("Loading...");
    fetch(`${API}/api/leads/${lead.id}/note`)
      .then((r) => r.json())
      .then((data) => {
        setNoteText(data.noteText || "");
        setSummary(data.summary || "");
        setStatus("");
      })
      .catch(() => setStatus("Failed to load notes"));
  }, [open, lead]);

  if (!open) return null;

  async function saveNotes() {
    if (!noteText.trim()) {
      setStatus("Please write some notes first.");
      return;
    }
    setBusy(true);
    setStatus("Saving...");
    try {
      const r = await fetch(`${API}/api/leads/${lead.id}/note`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteText }),
      });
      const data = await r.json();
      if (!r.ok) {
        setStatus(data?.error || "Save failed");
      } else {
        setStatus("Saved ✅");
        onSaved();
      }
    } catch {
      setStatus("Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function generateSummary() {
    setBusy(true);
    setStatus("Generating summary...");
    try {
      const r = await fetch(`${API}/api/leads/${lead.id}/generate-summary`, {
        method: "POST",
      });
      const data = await r.json();
      if (!r.ok) {
        setStatus(data?.error || "Summary failed");
      } else {
        setSummary(data.summary || "");
        setStatus("Summary saved ✅");
        onSaved();
      }
    } catch {
      setStatus("Summary failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <div>
            <h2>Add Notes</h2>
            <p className="sub">
              {lead.name} • {lead.email}
            </p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <label className="label">Notes</label>
        <textarea
          className="textarea"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Write notes here..."
        />

        <div className="row">
          <button className="btn" onClick={saveNotes} disabled={busy}>
            Save Notes
          </button>
          <button className="btn secondary" onClick={generateSummary} disabled={busy}>
            Generate Summary using AI
          </button>
        </div>

        <div className="status">{status}</div>

        <div className="summaryBox">
          <div className="label">Saved Summary (max 20 words)</div>
          <div className="summaryText">{summary || "No summary yet."}</div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  async function loadLeads() {
    setLoading(true);
    const r = await fetch(`${API}/api/leads`);
    const data = await r.json();
    setLeads(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    loadLeads();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Lead Sync + Notes</h1>
          <p className="sub">Fetch leads • Add notes • Generate AI summary (≤ 20 words)</p>
        </div>
        <button className="btn ghost" onClick={loadLeads}>
          Refresh
        </button>
      </header>

      <div className="card">
        {loading ? (
          <div>Loading leads...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Summary</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.email}</td>
                  <td>{l.phone}</td>
                  <td className="summaryCell">{l.summary || <span className="muted">—</span>}</td>
                  <td>
                    <button
                      className="btn small"
                      onClick={() => {
                        setSelectedLead(l);
                        setModalOpen(true);
                      }}
                    >
                      Add Notes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <NotesModal
        open={modalOpen}
        lead={selectedLead}
        onClose={() => setModalOpen(false)}
        onSaved={loadLeads}
      />
    </div>
  );
}
