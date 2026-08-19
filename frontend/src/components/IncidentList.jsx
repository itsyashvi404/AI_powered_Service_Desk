import { useState } from "react";
import NewIncidentForm from "./NewIncidentForm";
import { PriorityBadge, StatusBadge } from "./Badge";

export default function IncidentList({ incidents, loading, onSelect, onCreated }) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="page">
      <div className="page-header">
        <h2>Incidents</h2>
        <button onClick={() => setShowForm(true)}>+ New Incident</button>
      </div>

      {showForm && (
        <NewIncidentForm
          onClose={() => setShowForm(false)}
          onCreated={() => {
            setShowForm(false);
            onCreated();
          }}
        />
      )}

      {loading ? (
        <p>Loading incidents… ⏳</p>
      ) : incidents.length === 0 ? (
        <p className="empty-state">No incidents found. Create one to get started. 📭</p>
      ) : (
        <table className="incident-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((inc) => (
              <tr key={inc.id} onClick={() => onSelect(inc.id)}>
                <td>#{inc.id}</td>
                <td>{inc.title}</td>
                <td>
                  <StatusBadge value={inc.status} />
                </td>
                <td>
                  <PriorityBadge value={inc.priority} />
                </td>
                <td>{inc.category || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
