import assert from "node:assert/strict";
import test from "node:test";
import { isPublicPath } from "./routeAccess.js";

test("homepage and informational pages are available without signing in", () => {
  for (const pathname of [
    "/",
    "/jobs",
    "/jobs/123",
    "/companies",
    "/companies/123",
    "/signup",
    "/login",
    "/about",
    "/terms",
  ]) {
    assert.equal(isPublicPath(pathname), true, pathname);
  }
});

test("account and admin pages remain behind the authentication gate", () => {
  for (const pathname of ["/profile", "/dashboard", "/admin", "/wishlist", "/post-opportunity"]) {
    assert.equal(isPublicPath(pathname), false, pathname);
  }
});
