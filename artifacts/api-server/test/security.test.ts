import assert from "node:assert/strict";
import test from "node:test";
import { pick, safePublicUrl, safeRedirectPath } from "../src/lib/security.js";

test("safePublicUrl accepts public HTTP(S) URLs", () => {
  assert.equal(safePublicUrl("https://example.com/careers"), "https://example.com/careers");
  assert.equal(safePublicUrl("http://example.com:8080/path"), "http://example.com:8080/path");
});

test("safePublicUrl rejects dangerous schemes, credentials, and private hosts", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "https://user:pass@example.com/",
    "http://localhost:3000/",
    "http://127.0.0.1:8080/",
    "http://10.0.0.4/",
    "http://192.168.1.10/",
    "http://172.16.0.1/",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/",
    "http://[fc00::1]/",
  ]) {
    assert.equal(safePublicUrl(value), null, value);
  }
});

test("safeRedirectPath only permits local paths", () => {
  assert.equal(safeRedirectPath("/jobs?q=remote"), "/jobs?q=remote");
  assert.equal(safeRedirectPath("https://evil.example"), "/");
  assert.equal(safeRedirectPath("//evil.example"), "/");
  assert.equal(safeRedirectPath("/javascript:alert(1)"), "/");
  assert.equal(safeRedirectPath(null), "/");
});

test("pick removes unapproved request fields", () => {
  const input = { name: "LaunchGrid", status: "active", passwordHash: "secret", $where: "malicious" };
  const result = pick(input, ["name", "status"]);
  assert.deepEqual(result, { name: "LaunchGrid", status: "active" });
  assert.equal(Object.prototype.hasOwnProperty.call(result, "$where"), false);
});
