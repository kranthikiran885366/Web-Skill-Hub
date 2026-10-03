import { safeRedirectPath } from "./oauthCallback.js";

export { safeRedirectPath };

const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "jobportal:token";

export function getAuthToken() {
  const persistentToken = localStorage.getItem(TOKEN_KEY);
  if (persistentToken) return persistentToken;

  const legacyToken = sessionStorage.getItem(TOKEN_KEY);
  if (legacyToken) {
    localStorage.setItem(TOKEN_KEY, legacyToken);
    sessionStorage.removeItem(TOKEN_KEY);
  }
  return legacyToken || "";
}

function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
  sessionStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new CustomEvent("jobportal:auth"));
}

async function request(path, options = {}, token = getAuthToken()) {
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
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }
  return payload;
}

export function getCurrentUser() {
  const token = getAuthToken();
  if (!token) return Promise.resolve(null);

  return request("/auth/me", {}, token)
    .then(({ user }) => user)
    .catch((error) => {
      if (error.status === 401 && getAuthToken() === token) {
        clearAuthToken();
        return null;
      }
      throw error;
    });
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
    clearAuthToken();
    window.dispatchEvent(new CustomEvent("jobportal:auth"));
  }
}

export async function startGoogleLogin(next = "/", role = "seeker") {
  const params = new URLSearchParams({
    next: safeRedirectPath(next),
    role: role === "recruiter" ? "recruiter" : "seeker",
  });
  const { url } = await request(`/auth/google?${params.toString()}`);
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
