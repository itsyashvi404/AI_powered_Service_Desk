import { useEffect, useState } from "react";
import { api } from "../api";

export default function DataManager() {
  const [ticketCount, setTicketCount] = useState(null);
  const [loadingCount, setLoadingCount] = useState(true);
  const [sampleSize, setSampleSize] = useState(400);
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const fetchCurrentCount = () => {
    setLoadingCount(true);
    api
      .getStats()
      .then((data) => {
        setTicketCount(data.historical_tickets_count);
      })
      .catch((err) => {
        console.error(err);
        setError("Could not retrieve current data status.");
      })
      .finally(() => setLoadingCount(false));
  };

  useEffect(() => {
    fetchCurrentCount();
  }, []);

  const handleImport = async () => {
    setImporting(true);
    setStatusMsg("Connecting to Hugging Face and fetching mindweave/help-desk-tickets dataset...");
    setError("");
    try {
      const res = await api.importHuggingFace(sampleSize);
      setTicketCount(res.count);
      setStatusMsg(`Successfully imported ${res.count} historical tickets and rebuilt the TF-IDF vectorizer index! 🎉`);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to import dataset. Check server logs.");
      setStatusMsg("");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="page data-manager-page animate-fade-in">
      <h2>⚙️ Grounding Data Manager</h2>

      <div className="glass-panel info-section">
        <h3>How AI Grounding Works</h3>
        <p>
          To ensure the AI's suggestions are grounded in real company history and not halluncinated,
          we use a **Retrieval-Augmented Generation (RAG-lite)** workflow:
        </p>
        <ol>
          <li>
            <strong>Dataset Search:</strong> When an incident is analyzed, we run a TF-IDF cosine-similarity
            match against a local cache of historical support tickets.
          </li>
          <li>
            <strong>Context Injection:</strong> The top 3 closest matches (similarity score and resolution steps)
            are injected directly into the LLM system prompt as real-world evidence.
          </li>
          <li>
            <strong>Verification:</strong> The LLM produces a structured triage (category, priority, causes) based
            on that evidence, which is then presented to the engineer for review.
          </li>
        </ol>
      </div>

      <div className="glass-panel import-controls">
        <h3>Hugging Face Dataset Sync</h3>
        <p className="subtitle">
          Synchronize or re-sample the historical grounding corpus from the official Hugging Face dataset:
          <code>mindweave/help-desk-tickets</code>.
        </p>

        <div className="status-display">
          <span>Current Cached Tickets:</span>
          {loadingCount ? (
            <span className="count-badge loading">Loading... ⏳</span>
          ) : (
            <span className="count-badge">{ticketCount ?? "0"} rows</span>
          )}
        </div>

        <div className="import-form">
          <div className="input-group">
            <label htmlFor="sampleSizeSelect">Sample Size:</label>
            <select
              id="sampleSizeSelect"
              value={sampleSize}
              onChange={(e) => setSampleSize(Number(e.target.value))}
              disabled={importing}
            >
              <option value={100}>100 tickets (Fastest)</option>
              <option value={200}>200 tickets</option>
              <option value={400}>400 tickets (Standard Default)</option>
              <option value={800}>800 tickets (Higher Coverage)</option>
              <option value={1000}>1000 tickets (Full Train Subset)</option>
            </select>
          </div>

          <button
            onClick={handleImport}
            disabled={importing}
            className={`btn-primary ${importing ? "loading" : ""}`}
          >
            {importing ? "Syncing with HF..." : "🔄 Import & Re-index"}
          </button>
        </div>

        {importing && (
          <div className="progress-indicator">
            <div className="spinner"></div>
            <p className="status-text">{statusMsg}</p>
          </div>
        )}

        {statusMsg && !importing && (
          <div className="alert success">
            <p>{statusMsg}</p>
          </div>
        )}

        {error && (
          <div className="alert danger">
            <p>⚠️ {error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
