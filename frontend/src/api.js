// One file, one job: talk to the backend. Nothing else in the app touches fetch() directly.
const BASE_URL = "http://localhost:8000";

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  // GET /incidents?status=&priority=
  listIncidents: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/incidents${qs ? `?${qs}` : ""}`).then(handle);
  },

  // GET /incidents/{id}
  getIncident: (id) => fetch(`${BASE_URL}/incidents/${id}`).then(handle),

  // POST /incidents  { title, description }
  createIncident: (data) =>
    fetch(`${BASE_URL}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),

  // POST /incidents/{id}/analyze  (no body — backend re-reads the stored description)
  analyzeIncident: (id) =>
    fetch(`${BASE_URL}/incidents/${id}/analyze`, { method: "POST" }).then(handle),

  // POST /incidents/{id}/verify  { accepted, category?, priority? }
  verifyIncident: (id, data) =>
    fetch(`${BASE_URL}/incidents/${id}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),

  // POST /incidents/{id}/resolve  { root_cause, action_taken, result, resolution_note }
  resolveIncident: (id, data) =>
    fetch(`${BASE_URL}/incidents/${id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),

  // GET /stats
  getStats: () => fetch(`${BASE_URL}/stats`).then(handle),

  // POST /import-huggingface  { sample_size }
  importHuggingFace: (sampleSize) =>
    fetch(`${BASE_URL}/import-huggingface`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sample_size: sampleSize }),
    }).then(handle),
};

