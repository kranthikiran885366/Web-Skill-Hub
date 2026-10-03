import assert from "node:assert/strict";
import test from "node:test";
import { pick, safePublicUrl, safeRedirectPath } from "../src/lib/security.js";
import { createNewsletterUnsubscribeToken, sendTransactionalEmail, verifyNewsletterUnsubscribeToken } from "../src/lib/email.js";
import { hashPhoneVerificationCode, sendTransactionalSms } from "../src/lib/sms.js";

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

test("newsletter unsubscribe tokens are signed and reject tampering", () => {
  const previousSecret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test-session-secret";
  try {
    const token = createNewsletterUnsubscribeToken("reader@example.com");
    assert.equal(verifyNewsletterUnsubscribeToken(token), "reader@example.com");
    assert.equal(verifyNewsletterUnsubscribeToken(`${token}x`), null);
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
  }
});

test("phone verification hashes are bound to the user and number", () => {
  const previousSecret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test-session-secret";
  try {
    const hash = hashPhoneVerificationCode("user-1", "+14155550123", "123456");
    assert.equal(hashPhoneVerificationCode("user-1", "+14155550123", "123456"), hash);
    assert.notEqual(hashPhoneVerificationCode("user-2", "+14155550123", "123456"), hash);
    assert.notEqual(hashPhoneVerificationCode("user-1", "+14155550124", "123456"), hash);
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
  }
});

test("email and SMS senders call Brevo transactional endpoints", async () => {
  const previousApiKey = process.env.BREVO_API_KEY;
  const previousSenderEmail = process.env.BREVO_SENDER_EMAIL;
  const previousSmsSender = process.env.BREVO_SMS_SENDER;
  const previousFetch = globalThis.fetch;
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  process.env.BREVO_API_KEY = "test-api-key";
  process.env.BREVO_SENDER_EMAIL = "sender@example.com";
  process.env.BREVO_SMS_SENDER = "LaunchGrid";
  globalThis.fetch = async (input, init) => {
    requests.push({ url: String(input), init });
    return new Response(null, { status: 201 });
  };

  try {
    await sendTransactionalEmail({
      to: "reader@example.com",
      subject: "Test",
      textContent: "Text",
      htmlContent: "<p>Text</p>",
    });
    await sendTransactionalSms("+14155550123", "Test SMS", "test");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousApiKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = previousApiKey;
    if (previousSenderEmail === undefined) delete process.env.BREVO_SENDER_EMAIL;
    else process.env.BREVO_SENDER_EMAIL = previousSenderEmail;
    if (previousSmsSender === undefined) delete process.env.BREVO_SMS_SENDER;
    else process.env.BREVO_SMS_SENDER = previousSmsSender;
  }

  assert.equal(requests[0].url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(requests[1].url, "https://api.brevo.com/v3/transactionalSMS/sms");
  assert.equal(new Headers(requests[0].init?.headers).get("api-key"), "test-api-key");
  assert.equal(JSON.parse(String(requests[1].init?.body)).type, "transactional");
  assert.equal(JSON.parse(String(requests[1].init?.body)).recipient, "+14155550123");
});
