const PRIORITY_EMOJI = { Low: "🟢", Medium: "🟡", High: "🟠", Critical: "🔴" };
const STATUS_EMOJI = { open: "🆕", in_progress: "🔧", resolved: "✅" };

export function PriorityBadge({ value }) {
  if (!value) return <span className="badge badge-muted">Unset</span>;
  return (
    <span className="badge">
      {PRIORITY_EMOJI[value] || "⚪"} {value}
    </span>
  );
}

export function StatusBadge({ value }) {
  return (
    <span className="badge">
      {STATUS_EMOJI[value] || "⚪"} {value}
    </span>
  );
}
