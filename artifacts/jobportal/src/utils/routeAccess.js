const publicPaths = new Set([
  "/",
  "/jobs",
  "/companies",
  "/login",
  "/admin/login",
  "/signup",
  "/forgot-password",
  "/oauth/callback",
  "/about",
  "/contact",
  "/employers",
  "/faq",
  "/terms",
  "/privacy",
  "/cookies",
]);

export function isPublicPath(pathname) {
  return publicPaths.has(pathname) ||
    pathname.startsWith("/jobs/") ||
    pathname.startsWith("/companies/");
}
