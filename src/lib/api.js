// API client: base URL from runtime config.js, then VITE_API_BASE_URL, then localhost.
const ENV_BASE = (import.meta.env && import.meta.env.VITE_API_BASE_URL) || "";

export function apiBase() {
  const rt = (typeof window !== "undefined" && window.FSF_CONFIG && window.FSF_CONFIG.apiBase) || "";
  return (rt || ENV_BASE || "http://localhost:8000").replace(/\/+$/, "");
}

let token = null;
let role = "viewer";
let user = "anonymous";
try {
  token = sessionStorage.getItem("fsf_token");
  role = sessionStorage.getItem("fsf_role") || "viewer";
  user = sessionStorage.getItem("fsf_user") || "anonymous";
} catch (_) { /* storage unavailable: in-memory only */ }

export const auth = {
  get token() { return token; }, get role() { return role; }, get user() { return user; },
  set(t, r, u) {
    token = t; role = r; user = u;
    try { sessionStorage.setItem("fsf_token", t); sessionStorage.setItem("fsf_role", r); sessionStorage.setItem("fsf_user", u); } catch (_) {}
  },
  clear() { token = null; role = "viewer"; user = "anonymous"; try { sessionStorage.clear(); } catch (_) {} },
};

export class ApiError extends Error {
  constructor(status, code, message, details, requestId) {
    super(message); this.status = status; this.code = code; this.details = details; this.requestId = requestId;
  }
}

export async function api(path, { method = "GET", body, timeoutMs = 90000, raw = false, form } = {}) {
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), timeoutMs);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  let res;
  try {
    res = await fetch(apiBase() + path, { method, headers, body: payload, signal: ctl.signal });
  } catch (e) {
    clearTimeout(tm);
    throw new ApiError(0, e.name === "AbortError" ? "TIMEOUT" : "NETWORK", e.name === "AbortError" ? "request timed out" : "backend unreachable");
  }
  clearTimeout(tm);
  if (raw && res.ok) return res;
  let data = null;
  const txt = await res.text();
  try { data = txt ? JSON.parse(txt) : null; } catch (_) { data = { text: txt }; }
  if (!res.ok) {
    const e = (data && data.error) || {};
    throw new ApiError(res.status, e.code || "HTTP_" + res.status, e.message || res.statusText, e.details, e.request_id);
  }
  return data;
}

export async function login(username, password) {
  const r = await api("/api/v1/auth/login", { method: "POST", body: { username, password } });
  auth.set(r.access_token, r.role, r.user);
  return r;
}

export const ROLE_RANK = { viewer: 1, operator: 2, engineer: 3, admin: 4 };
export const can = (need) => (ROLE_RANK[auth.role] || 0) >= ROLE_RANK[need];
