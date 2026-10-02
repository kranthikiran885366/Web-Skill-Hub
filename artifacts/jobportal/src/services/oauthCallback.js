export function safeRedirectPath(value) {
  if (typeof value !== "string") return "/";

  const trimmed = value.trim();

  if (!trimmed || trimmed === "undefined" || trimmed === "null") return "/";
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (/^\/[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return "/";

  return trimmed;
}

export function parseOAuthCallbackState(search = "", hash = "") {
  const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const fragment = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);

  const token = fragment.get("token") || query.get("token");
  const next = safeRedirectPath(fragment.get("next") || query.get("next") || "/");

  return { token, next };
}