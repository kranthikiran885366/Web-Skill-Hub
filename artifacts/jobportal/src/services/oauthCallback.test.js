import test from "node:test";
import assert from "node:assert/strict";

import { parseOAuthCallbackState, safeRedirectPath } from "./oauthCallback.js";

test("reads Google OAuth tokens from the hash fragment and query string", () => {
  const state = parseOAuthCallbackState("?next=%2Fdashboard", "#token=google-token-123");

  assert.equal(state.token, "google-token-123");
  assert.equal(state.next, "/dashboard");
});

test("falls back safely when redirect targets are missing or unsafe", () => {
  assert.equal(parseOAuthCallbackState("?next=undefined", "#token=google-token-123").next, "/");
  assert.equal(parseOAuthCallbackState("?next=javascript:alert(1)", "#token=google-token-123").next, "/");
  assert.equal(safeRedirectPath("/jobs?tab=applied"), "/jobs?tab=applied");
});