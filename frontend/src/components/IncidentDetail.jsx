import { useEffect, useState } from "react";
import { api } from "../api";
import { PriorityBadge, StatusBadge } from "./Badge";
import AIPanel from "./AIPanel";
import ResolutionForm from "./ResolutionForm";

export default function IncidentDetail({ incidentId, onBack }) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = () =>
    api
      .getIncident(incidentId)
      .then(setIncident)
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incidentId]);

  if (loading || !incident) return <p>Loading incident… ⏳</p>;

  return (
    <div className="page">
      <button onClick={onBack}>← Back to list</button>

      <h2>
        #{incident.id} {incident.title}
      </h2>
      <div className="badges">
        <StatusBadge value={incident.status} />
        <PriorityBadge value={incident.priority} />
        <span className="badge">{incident.category || "Uncategorized"}</span>
      </div>

      <p className="description">{incident.description}</p>

      <AIPanel incident={incident} onUpdated={refresh} />

      {incident.status !== "resolved" && (
        <ResolutionForm incidentId={incident.id} onResolved={refresh} />
      )}

      {incident.status === "resolved" && (
        <div className="resolution-summary">
          <h3>✅ Resolution</h3>
          <p>
            <b>Root cause:</b> {incident.root_cause}
          </p>
          <p>
            <b>Action taken:</b> {incident.action_taken}
          </p>
          <p>
            <b>Result:</b> {incident.result}
          </p>
          {incident.resolution_note && <p>{incident.resolution_note}</p>}
        </div>
      )}
    </div>
  );
}
