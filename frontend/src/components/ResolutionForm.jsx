import { useState } from "react";
import { api } from "../api";

const RESULT_OPTIONS = ["Resolved", "Partially Resolved", "Not Resolved", "Needs Further Investigation"];

export default function ResolutionForm({ incidentId, onResolved }) {
  const [form, setForm] = useState({
    root_cause: "",
    action_taken: "",
    result: "Resolved",
    resolution_note: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.root_cause.trim() || !form.action_taken.trim()) {
      setError("Root cause and action taken are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.resolveIncident(incidentId, form);
      onResolved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="resolution-form" onSubmit={submit}>
      <h3>📝 Record Resolution</h3>
      {error && <p className="error">⚠️ {error}</p>}
      <input placeholder="Root cause" value={form.root_cause} onChange={update("root_cause")} />
      <input placeholder="Action taken" value={form.action_taken} onChange={update("action_taken")} />
      <select value={form.result} onChange={update("result")}>
        {RESULT_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <textarea
        placeholder="Resolution note (optional)"
        rows={3}
        value={form.resolution_note}
        onChange={update("resolution_note")}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "Saving…" : "✅ Mark as Resolved"}
      </button>
    </form>
  );
}
