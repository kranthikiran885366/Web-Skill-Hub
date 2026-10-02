const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "jobportal:token";

async function request(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API_URL}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Request failed");
  return payload;
}

export function getCurrentUser() { return request("/auth/me").then(({ user }) => user).catch(() => null); }
export async function signup(values) { const result = await request("/auth/signup", { method: "POST", body: JSON.stringify(values) }); sessionStorage.setItem(TOKEN_KEY, result.token); return result.user; }
export async function login(values) { const result = await request("/auth/login", { method: "POST", body: JSON.stringify(values) }); sessionStorage.setItem(TOKEN_KEY, result.token); return result.user; }
export function logout() { sessionStorage.removeItem(TOKEN_KEY); return request("/auth/logout", { method: "POST" }).catch(() => undefined); }
export async function startGoogleLogin() { const { url } = await request("/auth/google"); window.location.assign(url); }
export async function updateProfile(updates) { return request("/profile", { method: "PATCH", body: JSON.stringify(updates) }).then(({ user }) => user); }
