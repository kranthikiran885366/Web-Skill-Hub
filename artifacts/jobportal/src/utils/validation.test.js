import assert from "node:assert/strict";
import test from "node:test";
import { signupSchema } from "./validation.js";

const validSignup = {
  name: "Aman Verma",
  email: "aman@example.com",
  password: "SecurePass123",
  confirmPassword: "SecurePass123",
  role: "seeker",
  agree: true,
};

test("signup accepts valid details and terms consent", () => {
  assert.equal(signupSchema.safeParse(validSignup).success, true);
});

test("signup explains when terms consent is missing", () => {
  const result = signupSchema.safeParse({ ...validSignup, agree: false });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.equal(result.error.issues[0].message, "You must accept the terms to continue");
  }
});

test("signup rejects mismatched passwords", () => {
  const result = signupSchema.safeParse({ ...validSignup, confirmPassword: "DifferentPass123" });
  assert.equal(result.success, false);
  if (!result.success) {
    assert.equal(result.error.issues[0].path[0], "confirmPassword");
    assert.equal(result.error.issues[0].message, "Passwords don't match");
  }
});
