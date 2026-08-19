import { useState } from "react";
import { api } from "../api";

export default function NewIncidentForm({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.createIncident({ title: title.trim(), description: description.trim() });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="modal" onSubmit={submit}>
      <h3>🆕 New Incident</h3>
      {error && <p className="error">⚠️ {error}</p>}
      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder='Describe the issue, e.g. "My VPN stopped connecting after the Windows update this morning..."'
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="actions">
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" disabled={submitting}>
          {submitting ? "Creating…" : "Create"}
        </button>
      </div>
    </form>
  );
}
