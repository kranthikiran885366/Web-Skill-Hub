/**
 * Security utilities: URL validation, private-IP blocking, safe field picking.
 */

const PRIVATE_IP_RE = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,
  /^0\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

/**
 * Returns the href if the URL is a safe public http/https URL, otherwise null.
 * Blocks: non-http(s) schemes, credentials in URL, localhost, private IPs.
 */
export function safePublicUrl(value: unknown): string | null {
  if (!value || typeof value !== "string") return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) return null;
  if (PRIVATE_IP_RE.some((re) => re.test(host))) return null;
  return url.href;
}

/**
 * Pick only the listed keys from an object, discarding everything else.
 * Prevents req.body spread from injecting MongoDB operators or prototype pollution.
 */
export function pick<T extends Record<string, unknown>>(
  obj: T,
  keys: (keyof T)[],
): Partial<T> {
  const result: Partial<T> = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = obj[key];
    }
  }
  return result;
}

/**
 * Validate that a redirect target is a safe relative path (starts with / but not //).
 * Prevents open redirect via ?next= parameters.
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string") return "/";
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) return "/";
  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.startsWith("//") || /^\/[a-zA-Z][a-zA-Z\d+\-.]*:/.test(decoded)) return "/";
    return trimmed;
  } catch {
    return "/";
  }
}
