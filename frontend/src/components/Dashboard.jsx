import { useEffect, useState } from "react";
import { api } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = () => {
    setLoading(true);
    api
      .getStats()
      .then((data) => {
        setStats(data);
        setError("");
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load statistics.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="page dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard metrics… 📊</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="page">
        <div className="error-card">
          <h3>⚠️ Error Loading Dashboard</h3>
          <p>{error || "No data available."}</p>
          <button onClick={loadStats}>Retry</button>
        </div>
      </div>
    );
  }

  const {
    total_incidents,
    status_counts,
    priority_counts,
    category_counts,
    historical_tickets_count,
  } = stats;

  // Calculate percentages
  const openCount = status_counts.open || 0;
  const inProgressCount = status_counts.in_progress || 0;
  const resolvedCount = status_counts.resolved || 0;

  const openPct = total_incidents ? Math.round((openCount / total_incidents) * 100) : 0;
  const progressPct = total_incidents ? Math.round((inProgressCount / total_incidents) * 100) : 0;
  const resolvedPct = total_incidents ? Math.round((resolvedCount / total_incidents) * 100) : 0;

  // Colors mapping for charts
  const statusColors = {
    open: "hsla(217, 89%, 60%, 1)", // Blue
    in_progress: "hsla(38, 92%, 50%, 1)", // Orange
    resolved: "hsla(142, 69%, 45%, 1)", // Green
  };

  const priorityColors = {
    Low: "#94a3b8",
    Medium: "#3b82f6",
    High: "#f97316",
    Critical: "#ef4444",
    Unassigned: "#e2e8f0",
  };

  // Find max count for scaling priorities
  const priorities = ["Low", "Medium", "High", "Critical"];
  const maxPriorityCount = Math.max(...priorities.map((p) => priority_counts[p] || 0), 1);

  // Find max count for categories
  const categories = Object.keys(category_counts).filter((cat) => cat !== "Unassigned");
  // Sort categories by volume
  categories.sort((a, b) => category_counts[b] - category_counts[a]);
  const maxCategoryCount = Math.max(...categories.map((c) => category_counts[c] || 0), 1);

  return (
    <div className="page dashboard-page">
      <div className="dashboard-header animate-fade-in">
        <h2>📊 System Dashboard</h2>
        <button className="btn-secondary" onClick={loadStats}>
          🔄 Refresh Metrics
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        <div className="kpi-card total animate-slide-up" style={{ "--delay": 1 }}>
          <div className="kpi-icon">📋</div>
          <div className="kpi-info">
            <span className="kpi-label">Total Incidents</span>
            <span className="kpi-val">{total_incidents}</span>
          </div>
        </div>

        <div className="kpi-card open animate-slide-up" style={{ "--delay": 2 }}>
          <div className="kpi-icon">🔴</div>
          <div className="kpi-info">
            <span className="kpi-label">Open / Unresolved</span>
            <span className="kpi-val">{openCount + inProgressCount}</span>
          </div>
        </div>

        <div className="kpi-card resolved animate-slide-up" style={{ "--delay": 3 }}>
          <div className="kpi-icon">🟢</div>
          <div className="kpi-info">
            <span className="kpi-label">Resolved Tickets</span>
            <span className="kpi-val">{resolvedCount}</span>
          </div>
        </div>

        <div className="kpi-card cached animate-slide-up" style={{ "--delay": 4 }}>
          <div className="kpi-icon">🧠</div>
          <div className="kpi-info">
            <span className="kpi-label">AI RAG Tickets</span>
            <span className="kpi-val">{historical_tickets_count}</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Status Distribution (Donut style / circular meter) */}
        <div className="chart-card glass-panel animate-slide-up" style={{ "--delay": 5 }}>
          <h3>📌 Status Overview</h3>
          {total_incidents === 0 ? (
            <p className="empty-chart">No incidents recorded yet.</p>
          ) : (
            <div className="donut-chart-container">
              <div className="donut-visualization">
                <svg viewBox="0 0 100 100" className="donut-svg">
                  {/* Outer circle track */}
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--border)" strokeWidth="6" />
                  
                  {/* Resolved segment (Green) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke={statusColors.resolved}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - resolvedPct / 100)}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: "stroke-dashoffset 1s ease" }}
                  />
                </svg>
                <div className="donut-center">
                  <span className="donut-pct">{resolvedPct}%</span>
                  <span className="donut-lbl">Resolved</span>
                </div>
              </div>
              <div className="chart-legend">
                <div className="legend-item">
                  <span className="dot" style={{ background: statusColors.open }}></span>
                  <span className="lbl">Open: <b>{openCount}</b> ({openPct}%)</span>
                </div>
                <div className="legend-item">
                  <span className="dot" style={{ background: statusColors.in_progress }}></span>
                  <span className="lbl">In Progress: <b>{inProgressCount}</b> ({progressPct}%)</span>
                </div>
                <div className="legend-item">
                  <span className="dot" style={{ background: statusColors.resolved }}></span>
                  <span className="lbl">Resolved: <b>{resolvedCount}</b> ({resolvedPct}%)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Priority Breakdown (Bar chart) */}
        <div className="chart-card glass-panel animate-slide-up" style={{ "--delay": 6 }}>
          <h3>🔥 Incident Priorities</h3>
          {total_incidents === 0 ? (
            <p className="empty-chart">No incidents recorded yet.</p>
          ) : (
            <div className="bar-chart-container">
              {priorities.map((priority) => {
                const count = priority_counts[priority] || 0;
                const heightPct = (count / maxPriorityCount) * 100;
                return (
                  <div key={priority} className="bar-column">
                    <div className="bar-wrapper">
                      <div className="bar-value">{count}</div>
                      <div
                        className="bar-fill"
                        style={{
                          height: `${heightPct || 4}%`,
                          backgroundColor: priorityColors[priority],
                        }}
                      ></div>
                    </div>
                    <span className="bar-label">{priority}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown (Horizontal Bars) */}
      <div className="chart-card category-breakdown glass-panel animate-slide-up" style={{ "--delay": 7 }}>
        <h3>🏷️ Incidents by Category</h3>
        {categories.length === 0 ? (
          <p className="empty-chart">No categorized incidents or grounding data loaded yet.</p>
        ) : (
          <div className="horizontal-bars">
            {categories.slice(0, 5).map((category) => {
              const count = category_counts[category] || 0;
              const widthPct = (count / maxCategoryCount) * 100;
              return (
                <div key={category} className="horizontal-bar-row">
                  <div className="row-label">{category}</div>
                  <div className="row-track-wrapper">
                    <div className="row-track">
                      <div
                        className="row-fill"
                        style={{
                          width: `${widthPct || 2}%`,
                          background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
                        }}
                      ></div>
                    </div>
                    <span className="row-value">{count}</span>
                  </div>
                </div>
              );
            })}
            {categories.length > 5 && (
              <p className="more-categories-label">
                + {categories.length - 5} other categories categorized in the system.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
