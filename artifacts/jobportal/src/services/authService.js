export { safeRedirectPath } from "./oauthCallback.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "jobportal:token";

export function setAuthToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new CustomEvent("jobportal:auth"));
}

async function request(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || "Request failed";
    throw new Error(message);
  }
  return payload;
}

export function getCurrentUser() {
  return request("/auth/me").then(({ user }) => user).catch(() => null);
}

export async function signup(values) {
  const result = await request("/auth/signup", { method: "POST", body: JSON.stringify(values) });
  setAuthToken(result.token);
  return result.user;
}

export async function login(values) {
  const result = await request("/auth/login", { method: "POST", body: JSON.stringify(values) });
  setAuthToken(result.token);
  return result.user;
}

export async function logout() {
  try {
    await request("/auth/logout", { method: "POST" });
  } catch {
    // Best-effort — always clear local token
  } finally {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new CustomEvent("jobportal:auth"));
  }
}

export async function startGoogleLogin() {
  const { url } = await request("/auth/google");
  let authorizationUrl;
  try {
    authorizationUrl = new URL(url);
  } catch {
    throw new Error("Google sign-in returned an invalid authorization URL.");
  }

  if (
    authorizationUrl.protocol !== "https:" ||
    authorizationUrl.hostname !== "accounts.google.com" ||
    authorizationUrl.pathname !== "/o/oauth2/v2/auth"
  ) {
    throw new Error("Google sign-in returned an invalid authorization URL.");
  }

  window.location.assign(authorizationUrl.toString());
}

export async function updateProfile(updates) {
  return request("/profile", { method: "PATCH", body: JSON.stringify(updates) }).then(({ user }) => user);
}

export async function forgotPassword(email) {
  return request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
}

export async function resetPassword(token, password) {
  return request("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) });
}
