import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_BASE || "https://lead-sync-notes.onrender.com";

/* ✅ Toast component (top-right popup) */
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`toast ${toast.type || "info"}`}>
      <div className="toastTitle">{toast.title}</div>
      {toast.message && <div className="toastMsg">{toast.message}</div>}
    </div>
  );
}

function NotesModal({ open, lead, onClose, onSaved, notify }) {
  const [noteText, setNoteText] = useState("");
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || !lead) return;

    setStatus("Loading...");
    setBusy(true);

    fetch(`${API}/api/leads/${lead.id}/note`)
      .then((r) => r.json())
      .then((data) => {
        // Backend returns: { id, note }
        setNoteText(data?.note ?? "");
        setStatus("");
      })
      .catch(() => {
        setStatus("Failed to load notes");
        notify?.({
          type: "error",
          title: "Load failed",
          message: "Could not fetch notes for this lead.",
        });
      })
      .finally(() => setBusy(false));
  }, [open, lead, notify]);

  useEffect(() => {
    if (!open || !lead) return;
    setSummary(lead?.summary ?? "");
  }, [open, lead]);

  if (!open) return null;

  async function saveNotes() {
    if (!noteText.trim()) {
      setStatus("Please write some notes first.");
      notify?.({
        type: "info",
        title: "Write a note first",
        message: "Notes cannot be empty.",
      });
      return;
    }

    setBusy(true);
    setStatus("Saving...");

    try {
      const r = await fetch(`${API}/api/leads/${lead.id}/note`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteText }),
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        const msg = data?.error || "Save failed";
        setStatus(msg);
        notify?.({ type: "error", title: "Save failed", message: msg });
      } else {
        setStatus("Saved ✅");
        notify?.({
          type: "success",
          title: "Notes saved",
          message: "Your notes were stored successfully.",
        });
        onSaved?.();
      }
    } catch {
      setStatus("Save failed");
      notify?.({
        type: "error",
        title: "Save failed",
        message: "Please try again.",
      });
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

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        const msg = data?.error || "Summary failed";
        setStatus(msg);
        notify?.({ type: "error", title: "Summary failed", message: msg });
      } else {
        setSummary(data?.summary || "");
        setStatus("Summary saved ✅");
        notify?.({
          type: "success",
          title: "Summary generated",
          message: "AI summary saved to this lead.",
        });
        onSaved?.();
      }
    } catch {
      setStatus("Summary failed");
      notify?.({
        type: "error",
        title: "Summary failed",
        message: "Please try again.",
      });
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
            <p className="sub">{lead?.name}</p>
          </div>
          <button className="btn ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <label className="label">📝 Notes</label>
        <textarea
          className="textarea"
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Write notes here..."
        />

        <div className="row">
          <button className="btn" onClick={saveNotes} disabled={busy}>
            💾 Save Notes
          </button>
          <button className="btn secondary" onClick={generateSummary} disabled={busy}>
            ✨ Generate Summary with AI
          </button>
        </div>

        {status && <div className="status">{status}</div>}

        <div className="summaryBox">
          <div className="label">📋 Saved Summary (max 20 words)</div>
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

  const [search, setSearch] = useState("");

  const [toast, setToast] = useState(null);
  function notify(t) {
    setToast(t);
  }

  async function loadLeads() {
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/leads`);
      const data = await r.json();
      setLeads(Array.isArray(data) ? data : []);
    } catch {
      setLeads([]);
      notify({
        type: "error",
        title: "Load failed",
        message: "Could not fetch leads.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;

    return leads.filter((l) => {
      const name = (l.name ?? "").toLowerCase();
      const email = (l.email ?? "").toLowerCase();
      const phone = (l.phone ?? "").toLowerCase();
      const note = (l.note ?? "").toLowerCase();
      const summary = (l.summary ?? "").toLowerCase();

      return (
        name.includes(q) ||
        email.includes(q) ||
        phone.includes(q) ||
        note.includes(q) ||
        summary.includes(q)
      );
    });
  }, [leads, search]);

  const showEmpty = !loading && filteredLeads.length === 0;

  return (
    <div className="page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <header className="header">
        <div>
          <h1>🚀 Lead Sync + Notes</h1>
          <p className="sub">Fetch leads • Add notes • Generate AI summary (≤ 20 words)</p>

          <input
            className="searchInput"
            placeholder="Search by name / email / phone / note / summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="btn ghost" onClick={loadLeads}>
          🔄 Refresh
        </button>
      </header>

      <div className="card">
        {loading ? (
          <div className="skeletonTable">
            <div className="skeletonRow" />
            <div className="skeletonRow" />
            <div className="skeletonRow" />
          </div>
        ) : showEmpty ? (
          <div className="emptyState">
            <div className="emptyIcon">📭</div>
            <div>{search ? "No leads found" : "No leads yet"}</div>
            <span className="muted">
              {search ? "Try a different keyword." : "Try refreshing."}
            </span>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Note</th>
                <th>Summary</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredLeads.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.email || <span className="muted">—</span>}</td>
                  <td>{l.phone || <span className="muted">—</span>}</td>
                  <td className="summaryCell">{l.note || <span className="muted">—</span>}</td>
                  <td className="summaryCell">{l.summary || <span className="muted">—</span>}</td>
                  <td>
                    <button
                      className="btn small"
                      onClick={() => {
                        setSelectedLead(l);
                        setModalOpen(true);
                      }}
                    >
                      📝 Add Notes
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
        notify={notify}
      />
    </div>
  );
}