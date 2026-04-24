const PREFIX = "jobportal:";

export function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("jobportal:storage", { detail: { key } }));
  } catch {
    /* ignore */
  }
}

export function remove(key) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PREFIX + key);
  window.dispatchEvent(new CustomEvent("jobportal:storage", { detail: { key } }));
}
