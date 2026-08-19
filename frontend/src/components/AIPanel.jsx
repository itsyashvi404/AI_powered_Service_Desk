import { useState } from "react";
import { api } from "../api";

export default function AIPanel({ incident, onUpdated }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const runAnalysis = async () => {
    setAnalyzing(true);
    setError("");
    try {
      await api.analyzeIncident(incident.id);
      onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const respond = async (accepted) => {
    try {
      await api.verifyIncident(incident.id, {
        accepted,
        category: incident.ai_category,
        priority: incident.ai_priority,
      });
      onUpdated();
    } catch (err) {
      setError(err.message);
    }
  };

  // Nothing analyzed yet
  if (!incident.ai_summary && !analyzing) {
    return (
      <div className="ai-panel">
        <button onClick={runAnalysis}>🤖 Analyze with AI</button>
        {error && <p className="error">⚠️ {error}</p>}
      </div>
    );
  }

  if (analyzing) return <p className="ai-panel">🤖 Analyzing incident…</p>;

  if (incident.ai_available === false) {
    return (
      <div className="ai-panel warning">
        <p>⚠️ AI analysis is temporarily unavailable. You can continue investigating manually.</p>
        <button onClick={runAnalysis}>🔁 Retry</button>
      </div>
    );
  }

  return (
    <div className="ai-panel">
      <h3>🤖 AI Analysis</h3>
      <p>{incident.ai_summary}</p>

      <div className="ai-suggestion">
        <span>
          <strong>AI Suggested</strong> — Category: <b>{incident.ai_category}</b>, Priority:{" "}
          <b>{incident.ai_priority}</b>
        </span>
        {incident.verified_by_engineer ? (
          <span className="verified">✔️ Verified by engineer</span>
        ) : (
          <div className="actions">
            <button onClick={() => respond(true)}>✅ Accept</button>
            <button onClick={() => respond(false)}>❌ Reject</button>
          </div>
        )}
      </div>

      {incident.ai_causes?.length > 0 && (
        <div>
          <h4>Possible Causes</h4>
          <ul>
            {incident.ai_causes.map((c, i) => (
              <li key={i}>
                {c.cause} — confidence: {c.confidence}
              </li>
            ))}
          </ul>
        </div>
      )}

      {incident.ai_similar_tickets?.length > 0 ? (
        <div>
          <h4>Similar Historical Tickets</h4>
          <ul>
            {incident.ai_similar_tickets.map((t, i) => (
              <li key={i}>
                #{t.id} ({t.category}) — {Math.round(t.similarity * 100)}% similar: {t.snippet}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="empty-state">No relevant historical incidents found.</p>
      )}

      <div>
        <h4>Recommended Next Step</h4>
        <p>{incident.ai_recommended_action}</p>
      </div>

      {error && <p className="error">⚠️ {error}</p>}
      <button onClick={runAnalysis}>🔁 Re-run Analysis</button>
    </div>
  );
}
