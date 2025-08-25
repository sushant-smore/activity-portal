// frontend/src/api.js
const BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

// ---- Token helpers ----
export const setToken = (t) => localStorage.setItem("token", t);
export const getToken = () => localStorage.getItem("token");
export const clearToken = () => localStorage.removeItem("token");

export const signOut = () => {
  clearToken();
  localStorage.removeItem("user_id");
  window.location.href = "/login";
};

// Generic fetch wrapper that attaches token
async function fetchJSON(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (!(opts.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "request_failed");
  return data;
}

// ---- Auth ----
export async function login(email, password) {
  const data = await fetchJSON("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  if (data.user?.id) localStorage.setItem("user_id", data.user.id);
  return data.user;
}

// ---- Dashboard APIs ----
export const api = {
  summary: (from, to) => fetchJSON(`/api/stats/summary?from=${from}&to=${to}`),
  oem:     (from, to) => fetchJSON(`/api/stats/oem?from=${from}&to=${to}`),
  bm:      (from, to) => fetchJSON(`/api/stats/business-manager?from=${from}&to=${to}`),
  month:   (from, to) => fetchJSON(`/api/stats/month?from=${from}&to=${to}`),
};

// ---- Records ----
export const getActivities   = (o={}) => fetchJSON(`/api/activities?from=${o.from}&to=${o.to}&page=${o.page??1}&limit=${o.limit??25}&q=${encodeURIComponent(o.q||"")}`);
export const getProjects     = (o={}) => fetchJSON(`/api/projects?page=${o.page??1}&limit=${o.limit??25}&q=${encodeURIComponent(o.q||"")}`);
export const getCertificates = (o={}) => fetchJSON(`/api/certificates?page=${o.page??1}&limit=${o.limit??25}&q=${encodeURIComponent(o.q||"")}`);

// ---- Meta + Forms ----
export const getMeta         = () => fetchJSON("/api/meta");
export const createActivity  = (payload) => fetchJSON("/api/activities",{ method:"POST", body: JSON.stringify(payload) });

export const createCertificate = async (formData) => {
  const headers = {};
  const t = getToken(); if (t) headers.Authorization = `Bearer ${t}`;
  const r = await fetch(`${BASE}/api/certificates`, { method:"POST", headers, body: formData });
  const data = await r.json().catch(()=> ({}));
  if (!r.ok) throw new Error(data.error || "Failed to create certificate");
  return data;
};
