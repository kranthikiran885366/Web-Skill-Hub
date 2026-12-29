import { Router, type NextFunction, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import { GridFSBucket } from "mongodb";
import { getDb, ObjectId, publicDocument, publicUser } from "../lib/mongo";
import { safePublicUrl, safeRedirectPath, pick } from "../lib/security";
import { writeAudit } from "../lib/audit";
import { isEmailConfigured, sendJobAlertTestEmail, sendTransactionalEmail, sendWelcomeEmail } from "../lib/email";
import { notifyNewsletterSubscribers } from "../lib/jobAlerts";
import { logger } from "../lib/logger";
import {
  hashPhoneVerificationCode,
  isSmsConfigured,
  sendPasswordResetSms,
  sendPhoneVerificationSms,
  sendSmsOptInConfirmation,
} from "../lib/sms";

const router = Router();

type JobAttachmentRecord = { id: string; name: string; size: number };
type JobRecord = { _id?: ObjectId; attachments?: JobAttachmentRecord[]; updatedAt?: Date };

// ── Secret ────────────────────────────────────────────────────────────────────
function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET is required in production");
    }
    return "development-only-secret-do-not-use-in-production";
  }
  return s;
}

// ── In-memory token revocation list (replace with Redis in production) ────────
// Stores jti (JWT ID) values of revoked tokens until their natural expiry.
const revokedTokens = new Set<string>();

// ── JWT helpers ───────────────────────────────────────────────────────────────
function tokenFor(user: { id: string; role: string }): string {
  const jti = crypto.randomUUID();
  return jwt.sign({ ...user, jti }, getSecret(), {
    expiresIn: "7d",
    issuer: "launchgrid",
  });
}

type AuthPayload = { id: string; role: string; jti?: string };

function verifyToken(raw: string): AuthPayload {
  const payload = jwt.verify(raw, getSecret(), {
    issuer: "launchgrid",
  }) as AuthPayload;
  if (payload.jti && revokedTokens.has(payload.jti)) {
    throw new Error("Token has been revoked");
  }
  return payload;
}

// ── Auth middleware ───────────────────────────────────────────────────────────
type AuthRequest = Request & { user?: AuthPayload };

async function auth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  const raw = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!raw) {
    res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } });
    return;
  }
  try {
    const identity = verifyToken(raw);
    const identityId = id(identity.id);
    if (!identityId) {
      res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Session expired or invalid" } });
      return;
    }
    const user = await (await getDb()).collection("users").findOne(
      { _id: identityId, status: { $ne: "suspended" } },
      { projection: { role: 1 } },
    );
    if (!user) {
      res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Session expired or invalid" } });
      return;
    }
    req.user = { ...identity, role: String(user.role || "seeker") };
    next();
  } catch {
    res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Session expired or invalid" } });
  }
}

function adminOnly(req: AuthRequest, res: Response, next: () => void): void {
  if (req.user?.role !== "admin") {
    res.status(403).json({ error: { code: "FORBIDDEN", message: "Admin access required" } });
    return;
  }
  next();
}

function id(value: unknown): ObjectId | null {
  const normalized = String(value);
  return ObjectId.isValid(normalized) ? new ObjectId(normalized) : null;
}

function actorId(req: Request): string | undefined {
  return (req as AuthRequest).user?.id;
}

function normalizeExperience(value: unknown): { min: number; max: number } | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const range = value as Record<string, unknown>;
  const min = Number(range.min);
  const max = Number(range.max);
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max > 50 || min > max) return undefined;
  return { min, max };
}

function normalizeGraduationYears(value: unknown): number[] | null | undefined {
  if (value === null) return null;
  if (!Array.isArray(value) || value.length > 12) return undefined;
  const years = value.map((year) => Number(year));
  if (years.some((year) => !Number.isInteger(year) || year < 2000 || year > 2100)) return undefined;
  return [...new Set(years)].sort((first, second) => first - second);
}

function normalizeEligibilityText(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const normalized = value.trim();
  return normalized.length <= 200 ? normalized : undefined;
}

async function sendWelcomeEmailOnce(userId: ObjectId, email: string, name: string): Promise<void> {
  if (!isEmailConfigured()) return;

  const claimedAt = new Date();
  try {
    const users = (await getDb()).collection("users");
    const claim = await users.updateOne(
      {
        _id: userId,
        welcomeEmailSentAt: { $exists: false },
        $or: [
          { welcomeEmailClaimedAt: { $exists: false } },
          { welcomeEmailClaimedAt: { $lt: new Date(Date.now() - 5 * 60 * 1000) } },
        ],
      },
      { $set: { welcomeEmailClaimedAt: claimedAt } },
    );
    if (!claim.modifiedCount) return;

    try {
      await sendWelcomeEmail(email, name);
      await users.updateOne(
        { _id: userId, welcomeEmailClaimedAt: claimedAt },
        { $set: { welcomeEmailSentAt: new Date() }, $unset: { welcomeEmailClaimedAt: "" } },
      );
    } catch (error) {
      await users.updateOne(
        { _id: userId, welcomeEmailClaimedAt: claimedAt },
        { $unset: { welcomeEmailClaimedAt: "" } },
      );
      logger.warn({ err: error }, "Could not send LaunchGrid welcome email");
    }
  } catch (error) {
    logger.warn({ err: error }, "Could not claim LaunchGrid welcome email");
  }
}

// ── Auth routes ───────────────────────────────────────────────────────────────

router.post("/auth/signup", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role = body.role === "recruiter" ? "recruiter" : "seeker";

  if (!name || name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Name must be 2–60 characters" } });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid email is required" } });
  }
  if (!password || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Password must be 8–72 characters" } });
  }

  const db = await getDb();
  if (await db.collection("users").findOne({ email })) {
    return res.status(409).json({ error: { code: "EMAIL_TAKEN", message: "Unable to create account with these details" } });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const user = { name, email, passwordHash, role, createdAt: now, updatedAt: now };
  const result = await db.collection("users").insertOne(user);
  void sendWelcomeEmailOnce(result.insertedId, email, name);
  const safe = publicUser({ ...user, id: String(result.insertedId) });
  return res.status(201).json({ user: safe, token: tokenFor({ id: String(result.insertedId), role }) });
});

router.post("/auth/login", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Email and password are required" } });
  }

  const db = await getDb();
  const user = await db.collection("users").findOne({ email, status: { $ne: "suspended" } });
  if (!user || !(await bcrypt.compare(password, String(user.passwordHash || "")))) {
    return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } });
  }

  void sendWelcomeEmailOnce(user._id, String(user.email), String(user.name || "there"));
  return res.json({
    user: publicUser({ ...user, id: String(user._id) }),
    token: tokenFor({ id: String(user._id), role: String(user.role) }),
  });
});

router.get("/auth/me", auth, async (req: AuthRequest, res) => {
  const oid = id(req.user!.id);
  if (!oid) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const user = await (await getDb()).collection("users").findOne({ _id: oid, status: { $ne: "suspended" } });
  return res.json({ user: user ? publicUser({ ...user, id: String(user._id) }) : null });
});

router.get("/auth/notification-preferences", auth, async (req: AuthRequest, res) => {
  const userId = id(req.user!.id);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const user = await (await getDb()).collection("users").findOne(
    { _id: userId },
    { projection: { phone: 1, phoneVerifiedAt: 1, smsOptIn: 1 } },
  );
  if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  return res.json({
    phone: user.phone || null,
    phoneVerified: Boolean(user.phoneVerifiedAt),
    smsOptIn: user.smsOptIn === true,
  });
});

router.post("/auth/phone/request-verification", auth, async (req: AuthRequest, res) => {
  if (!isSmsConfigured()) {
    return res.status(503).json({ error: { code: "SMS_UNAVAILABLE", message: "SMS verification is not configured" } });
  }
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Use an international phone number such as +14155550123" } });
  }

  const userId = id(req.user!.id);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const db = await getDb();
  const verifications = db.collection("phone_verification_codes");
  const previous = await verifications.findOne({ userId });
  const now = new Date();
  if (previous?.createdAt && now.getTime() - new Date(previous.createdAt).getTime() < 60_000) {
    return res.status(429).json({ error: { code: "RATE_LIMITED", message: "Wait one minute before requesting another code" } });
  }

  const code = String(crypto.randomInt(100_000, 1_000_000));
  const codeHash = hashPhoneVerificationCode(String(userId), phone, code);
  await verifications.updateOne(
    { userId },
    { $set: { userId, phone, codeHash, attempts: 0, createdAt: now, expiresAt: new Date(now.getTime() + 10 * 60_000) } },
    { upsert: true },
  );
  try {
    await sendPhoneVerificationSms(phone, code);
  } catch (error) {
    await verifications.deleteOne({ userId, codeHash });
    logger.warn({ err: error }, "Could not send phone verification SMS");
    return res.status(502).json({ error: { code: "SMS_UNAVAILABLE", message: "Verification message could not be sent" } });
  }
  return res.status(202).json({ ok: true, message: "Verification code sent. It expires in 10 minutes." });
});

router.post("/auth/phone/confirm-verification", auth, async (req: AuthRequest, res) => {
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
  if (!/^\+[1-9]\d{7,14}$/.test(phone) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid phone number and six-digit code are required" } });
  }

  const userId = id(req.user!.id);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const db = await getDb();
  const verifications = db.collection("phone_verification_codes");
  const verification = await verifications.findOne({
    userId,
    phone,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: 5 },
  });
  if (!verification) {
    return res.status(400).json({ error: { code: "INVALID_CODE", message: "Verification code is invalid or expired" } });
  }

  const expected = Buffer.from(String(verification.codeHash), "hex");
  const supplied = Buffer.from(hashPhoneVerificationCode(String(userId), phone, code), "hex");
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    await verifications.updateOne({ _id: verification._id }, { $inc: { attempts: 1 } });
    return res.status(400).json({ error: { code: "INVALID_CODE", message: "Verification code is invalid or expired" } });
  }

  const users = db.collection("users");
  const existingOwner = await users.findOne({ phone, _id: { $ne: userId } }, { projection: { _id: 1 } });
  if (existingOwner) return res.status(409).json({ error: { code: "PHONE_IN_USE", message: "This phone number is already linked to another account" } });
  const user = await users.findOne({ _id: userId }, { projection: { phone: 1, smsOptIn: 1 } });
  const isNewPhone = user?.phone !== phone;
  const changes: Record<string, unknown> = {
    phone,
    phoneVerifiedAt: new Date(),
    updatedAt: new Date(),
  };
  if (isNewPhone) changes.smsOptIn = false;
  await users.updateOne(
    { _id: userId },
    isNewPhone
      ? { $set: { ...changes, smsOptOutAt: new Date() }, $unset: { smsOptInAt: "", smsOptInSource: "" } }
      : { $set: changes },
  );
  await verifications.deleteOne({ _id: verification._id });
  return res.json({ verified: true, phone, smsOptIn: !isNewPhone && user?.smsOptIn === true });
});

router.patch("/auth/notification-preferences", auth, async (req: AuthRequest, res) => {
  const smsOptIn = req.body?.smsOptIn;
  if (typeof smsOptIn !== "boolean") {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "smsOptIn must be true or false" } });
  }
  const userId = id(req.user!.id);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const users = (await getDb()).collection("users");
  const user = await users.findOne({ _id: userId }, { projection: { phone: 1, phoneVerifiedAt: 1, smsOptIn: 1 } });
  if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  if (smsOptIn && (!user.phone || !user.phoneVerifiedAt)) {
    return res.status(400).json({ error: { code: "PHONE_NOT_VERIFIED", message: "Verify a phone number before enabling SMS alerts" } });
  }
  if (smsOptIn && !isSmsConfigured()) {
    return res.status(503).json({ error: { code: "SMS_UNAVAILABLE", message: "SMS alerts are not configured" } });
  }

  const wasEnabled = user.smsOptIn === true;
  const now = new Date();
  await users.updateOne(
    { _id: userId },
    smsOptIn
      ? { $set: { smsOptIn: true, smsOptInAt: now, smsOptInSource: "account-settings", updatedAt: now }, $unset: { smsOptOutAt: "" } }
      : { $set: { smsOptIn: false, smsOptOutAt: now, updatedAt: now }, $unset: { smsOptInAt: "", smsOptInSource: "" } },
  );
  if (smsOptIn && !wasEnabled) {
    void sendSmsOptInConfirmation(String(user.phone)).catch((error) => logger.warn({ err: error }, "Could not send SMS opt-in confirmation"));
  }
  return res.json({ smsOptIn, phone: user.phone, phoneVerified: Boolean(user.phoneVerifiedAt) });
});

// ── Google OAuth (with state parameter to prevent CSRF) ───────────────────────

router.get("/auth/google", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(503).json({ error: { code: "OAUTH_UNAVAILABLE", message: "Google sign-in is not configured" } });
  }
  const next = safeRedirectPath(typeof req.query.next === "string" ? req.query.next : "/");
  const requestedRole = req.query.role === "recruiter" ? "recruiter" : "seeker";
  const state = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${(process.env.API_PUBLIC_URL || "https://web-skill-hub.onrender.com").replace(/\/$/, "")}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    state,
  });
  // Store state in a short-lived HttpOnly cookie for CSRF verification.
  // Google redirects back from a different site, so the cookie must be sent during that cross-site navigation.
  // On localhost, keep the cookie compatible with HTTP while still using SameSite=None for cross-site redirects.
  const isLocalhost = req.hostname === "localhost" || req.hostname === "127.0.0.1";
  const cookieOptions = {
    httpOnly: true,
    secure: !isLocalhost,
    sameSite: "none",
    maxAge: 10 * 60 * 1000, // 10 minutes
    path: "/api/auth/google",
  } as const;
  res.cookie("oauth_state", state, cookieOptions);
  res.cookie("oauth_next", next, cookieOptions);
  res.cookie("oauth_role", requestedRole, cookieOptions);
  return res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
});

router.get("/auth/google/callback", async (req, res) => {
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  const cookies = req.cookies as Record<string, string>;
  const storedState = cookies?.oauth_state;
  const next = safeRedirectPath(cookies?.oauth_next);
  const requestedRole = cookies?.oauth_role === "recruiter" ? "recruiter" : "seeker";

  // Verify OAuth state to prevent CSRF
  if (!state || !storedState || state !== storedState) {
    return res.status(400).send("Invalid OAuth state. Please try signing in again.");
  }
  const isLocalhost = req.hostname === "localhost" || req.hostname === "127.0.0.1";
  res.clearCookie("oauth_state", {
    path: "/api/auth/google",
    secure: !isLocalhost,
    sameSite: "none",
  });
  res.clearCookie("oauth_next", {
    path: "/api/auth/google",
    secure: !isLocalhost,
    sameSite: "none",
  });
  res.clearCookie("oauth_role", {
    path: "/api/auth/google",
    secure: !isLocalhost,
    sameSite: "none",
  });

  if (!code || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(400).send("Google sign-in is not configured");
  }

  try {
    const redirectUri = `${(process.env.API_PUBLIC_URL || "https://web-skill-hub.onrender.com").replace(/\/$/, "")}/api/auth/google/callback`;
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokens = (await tokenResponse.json()) as { access_token?: string };
    if (!tokenResponse.ok || !tokens.access_token) {
      return res.status(401).send("Google authorization failed");
    }

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = (await profileResponse.json()) as { email?: string; name?: string; picture?: string };
    if (!profileResponse.ok || !profile.email) {
      return res.status(401).send("Google profile unavailable");
    }

    const db = await getDb();
    const email = profile.email.trim().toLowerCase();
    let user = await db.collection("users").findOne({ email });
    if (!user) {
      const now = new Date();
      const created = {
        name: profile.name || email.split("@")[0],
        email,
        avatar: profile.picture || "",
        role: requestedRole,
        provider: "google",
        createdAt: now,
        updatedAt: now,
      };
      const result = await db.collection("users").insertOne(created);
      user = { ...created, _id: result.insertedId };
    }

    void sendWelcomeEmailOnce(user._id, email, String(user.name || profile.name || "there"));
    const token = tokenFor({ id: String(user._id), role: String(user.role || "seeker") });
    const frontend = (process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "");
    const callback = new URLSearchParams({ token, next });
    return res.redirect(`${frontend}/oauth/callback#${callback.toString()}`);
  } catch (error) {
    return res.status(502).send("Google authorization failed");
  }
});

router.post("/auth/logout", (req: AuthRequest, res) => {
  // Best-effort: try to revoke the token if it is still valid
  const header = req.headers.authorization;
  const raw = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (raw) {
    try {
      const payload = verifyToken(raw);
      if (payload.jti) revokedTokens.add(payload.jti);
    } catch {
      // Token already expired or invalid — that's fine, logout still succeeds
    }
  }
  res.clearCookie("session");
  return res.json({ ok: true });
});

// ── Password reset ───────────────────────────────────────────────────────────
// Tokens are stored in MongoDB with expiry; email delivery uses Brevo.

router.post("/auth/forgot-password", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Email is required" } });
  }

  // Always return 200 to prevent email enumeration
  const db = await getDb();
  const user = await db.collection("users").findOne({ email });
  if (user) {
    if (!isEmailConfigured()) {
      return res.status(503).json({ error: { code: "EMAIL_UNAVAILABLE", message: "Password reset email is not configured" } });
    }
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await db.collection("password_reset_tokens").insertOne({
      userId: user._id,
      tokenHash,
      expiresAt,
      used: false,
      createdAt: new Date(),
    });
    const frontendUrl = (process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "");
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
    const escapedResetUrl = resetUrl.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    })[character]!);
    try {
      await sendTransactionalEmail({
        to: email,
        subject: "Reset your LaunchGrid password",
        textContent: `Use this link to reset your LaunchGrid password: ${resetUrl}\n\nThis link expires in one hour. If you did not request a password reset, you can ignore this email.`,
        htmlContent: `<p>Use the link below to reset your LaunchGrid password. It expires in one hour.</p><p><a href="${escapedResetUrl}">Reset your password</a></p><p>If you did not request a password reset, you can ignore this email.</p>`,
      });
    } catch (error) {
      logger.error({ err: error }, "Brevo rejected the password reset email");
      await db.collection("password_reset_tokens").deleteOne({ tokenHash });
      return res.status(502).json({ error: { code: "EMAIL_UNAVAILABLE", message: "Password reset email could not be sent" } });
    }
  }

  return res.json({ ok: true, message: "If an account exists for that email, a reset link has been sent." });
});

router.post("/auth/forgot-password/sms", async (req, res) => {
  const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Use an international phone number such as +14155550123" } });
  }
  if (!isSmsConfigured()) {
    return res.status(503).json({ error: { code: "SMS_UNAVAILABLE", message: "SMS password reset is not configured" } });
  }

  const db = await getDb();
  const user = await db.collection("users").findOne({
    phone,
    phoneVerifiedAt: { $type: "date" },
    status: { $ne: "suspended" },
  });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await db.collection("password_reset_tokens").insertOne({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      used: false,
      createdAt: new Date(),
    });
    const frontendUrl = (process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "");
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      await sendPasswordResetSms(phone, resetUrl);
    } catch (error) {
      await db.collection("password_reset_tokens").deleteOne({ tokenHash });
      logger.warn({ err: error }, "Could not send SMS password reset link");
    }
  }

  return res.json({ ok: true, message: "If a verified account matches that number, a reset link has been sent." });
});

router.post("/auth/reset-password", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!token || !password || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid token and password (8–72 chars) are required" } });
  }

  const db = await getDb();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const record = await db.collection("password_reset_tokens").findOne({
    tokenHash,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    return res.status(400).json({ error: { code: "INVALID_TOKEN", message: "Reset link is invalid or has expired" } });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Promise.all([
    db.collection("users").updateOne(
      { _id: record.userId },
      { $set: { passwordHash, updatedAt: new Date() } },
    ),
    db.collection("password_reset_tokens").updateOne(
      { _id: record._id },
      { $set: { used: true } },
    ),
  ]);

  return res.json({ ok: true, message: "Password updated successfully. Please sign in." });
});

// ── Profile ───────────────────────────────────────────────────────────────────

router.patch("/profile", auth, async (req: AuthRequest, res) => {
  const oid = id(req.user!.id);
  if (!oid) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });

  // Whitelist allowed profile fields — never allow role/passwordHash changes here
  const allowed = pick(req.body as Record<string, unknown>, [
    "name", "headline", "location", "skills", "summary", "avatar",
  ]);

  const result = await (await getDb())
    .collection("users")
    .findOneAndUpdate(
      { _id: oid },
      { $set: { ...allowed, updatedAt: new Date() } },
      { returnDocument: "after", projection: { passwordHash: 0 } },
    );
  if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  return res.json({ user: publicUser({ ...result, id: String(result._id) }) });
});

// ── Public routes ─────────────────────────────────────────────────────────────

router.post("/jobs", auth, async (req: AuthRequest, res) => {
  if (req.user?.role !== "recruiter" && req.user?.role !== "admin") {
    return res.status(403).json({ error: { code: "FORBIDDEN", message: "Employer access required" } });
  }

  const allowed = pick(req.body as Record<string, unknown>, [
    "title", "company", "companyId", "location", "type", "description", "workMode",
    "level", "category", "skills", "requirements", "applicationUrl", "sourceUrl",
    "deadline", "compensationLabel", "experience", "graduationYears", "degreeBranch", "cgpaBacklogs",
  ]);
  const title = typeof allowed.title === "string" ? allowed.title.trim() : "";
  const company = typeof allowed.company === "string" ? allowed.company.trim() : "";
  const location = typeof allowed.location === "string" ? allowed.location.trim() : "";
  const description = typeof allowed.description === "string" ? allowed.description.trim() : "";
  const type = typeof allowed.type === "string" ? allowed.type.trim() : "";
  const workMode = typeof allowed.workMode === "string" ? allowed.workMode.trim() : "";
  const level = typeof allowed.level === "string" ? allowed.level.trim() : "";
  const category = typeof allowed.category === "string" ? allowed.category.trim() : "";
  const skills = Array.isArray(allowed.skills) ? allowed.skills : [];
  const requirements = Array.isArray(allowed.requirements) ? allowed.requirements : [];

  if (title.length < 8 || title.length > 120 || company.length < 2 || company.length > 80) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide a valid title and company name" } });
  }
  if (!location || location.length > 120 || !category || category.length > 80 || description.length < 40 || description.length > 2000) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide valid location, category, and role description details" } });
  }
  if (!['On-site', 'Remote', 'Hybrid'].includes(workMode) || !type || type.length > 60 || !level || level.length > 60) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide valid work mode, opportunity type, and experience level" } });
  }
  if (!skills.length || skills.length > 30 || skills.some((skill) => typeof skill !== "string" || !skill.trim() || skill.length > 80)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide between 1 and 30 valid skills or qualifications" } });
  }
  if (!requirements.length || requirements.length > 30 || requirements.some((item) => typeof item !== "string" || !item.trim() || item.length > 500)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide between 1 and 30 valid eligibility requirements" } });
  }

  const applicationUrl = safePublicUrl(allowed.applicationUrl);
  if (!applicationUrl) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A public employer application URL is required" } });
  }
  const sourceUrl = allowed.sourceUrl ? safePublicUrl(allowed.sourceUrl) : null;
  if (allowed.sourceUrl && !sourceUrl) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Source URL must be a public http/https URL" } });
  }

  let companyId: string | undefined;
  if (typeof allowed.companyId === "string" && allowed.companyId.trim()) {
    const parsedCompanyId = id(allowed.companyId);
    const companyRecord = parsedCompanyId
      ? await (await getDb()).collection("companies").findOne({ _id: parsedCompanyId, status: { $ne: "archived" } })
      : null;
    if (!companyRecord) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Select a valid active company" } });
    }
    companyId = String(companyRecord._id);
  }

  let experience: { min: number; max: number } | null = null;
  if (allowed.experience !== undefined && allowed.experience !== null) {
    const normalized = normalizeExperience(allowed.experience);
    if (normalized === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Experience must be a valid 0–50 year range" } });
    }
    experience = normalized;
  }
  let graduationYears: number[] = [];
  if (allowed.graduationYears !== undefined) {
    const normalized = normalizeGraduationYears(allowed.graduationYears);
    if (normalized === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Graduation years must be between 2000 and 2100" } });
    }
    graduationYears = normalized || [];
  }
  const normalizedDegreeBranch = normalizeEligibilityText(allowed.degreeBranch ?? "");
  const normalizedCgpaBacklogs = normalizeEligibilityText(allowed.cgpaBacklogs ?? "");
  if (normalizedDegreeBranch === undefined || normalizedCgpaBacklogs === undefined) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Eligibility text must be 200 characters or fewer" } });
  }
  const degreeBranch = normalizedDegreeBranch || "";
  const cgpaBacklogs = normalizedCgpaBacklogs || "";

  const now = new Date();
  const job = {
    title,
    company,
    ...(companyId ? { companyId } : {}),
    location,
    type,
    workMode,
    level,
    category,
    skills: skills.map((skill) => String(skill).trim()),
    requirements: requirements.map((item) => String(item).trim()),
    description,
    applicationUrl,
    ...(sourceUrl ? { sourceUrl } : {}),
    ...(typeof allowed.deadline === "string" && allowed.deadline ? { deadline: allowed.deadline } : {}),
    compensationLabel: typeof allowed.compensationLabel === "string" ? allowed.compensationLabel.trim().slice(0, 120) : "",
    experience,
    graduationYears,
    degreeBranch,
    cgpaBacklogs,
    attachments: [],
    status: req.user.role === "admin" ? "published" : "pending_review",
    postedBy: req.user.id,
    createdAt: now,
    updatedAt: now,
  };
  const db = await getDb();
  const result = await db.collection("jobs").insertOne(job);
  if (job.status === "published") void notifyNewsletterSubscribers(job);
  void writeAudit(db, req, actorId(req), "SUBMIT_OPPORTUNITY", "job", String(result.insertedId), undefined, { title, company }).catch(() => undefined);
  return res.status(201).json({ job: publicDocument({ ...job, _id: result.insertedId }) });
});

router.get("/employer/jobs", auth, async (req: AuthRequest, res) => {
  if (req.user?.role !== "recruiter") {
    return res.status(403).json({ error: { code: "FORBIDDEN", message: "Employer access required" } });
  }
  const jobs = await (await getDb())
    .collection("jobs")
    .find({ postedBy: req.user.id })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  return res.json({ jobs: jobs.map((job) => publicDocument(job)) });
});

router.get("/jobs", async (req, res) => {
  const db = await getDb();
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 120) : "";
  const requestedPage = Number.parseInt(String(req.query.page || "1"), 10);
  const requestedLimit = Number.parseInt(String(req.query.limit || "20"), 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  const limit = Number.isFinite(requestedLimit) ? Math.min(50, Math.max(1, requestedLimit)) : 20;
  const skip = (page - 1) * limit;

  // Server-side filters — validated against allowed values to prevent injection
  const ALLOWED_WORK_MODES = ["On-site", "Remote", "Hybrid"];
  const ALLOWED_TYPES = ["Full-time", "Internship", "Graduate Program", "Research Internship", "Apprenticeship", "Hackathon"];

  const filter: Record<string, unknown> = { status: "published" };
  if (q) filter["$text"] = { $search: q };

  const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0, 60) : "";
  if (category) filter["category"] = category;

  const type = typeof req.query.type === "string" ? req.query.type.trim() : "";
  if (type && ALLOWED_TYPES.includes(type)) filter["type"] = type;

  const workMode = typeof req.query.workMode === "string" ? req.query.workMode.trim() : "";
  if (workMode && ALLOWED_WORK_MODES.includes(workMode)) filter["workMode"] = workMode;

  const location = typeof req.query.location === "string" ? req.query.location.trim().slice(0, 80) : "";
  if (location) filter["location"] = location;

  const sort: Record<string, 1 | -1> = q ? {} : { createdAt: -1 };

  const [jobs, total] = await Promise.all([
    db.collection("jobs").find(filter).sort(sort).skip(skip).limit(limit).toArray(),
    db.collection("jobs").countDocuments(filter),
  ]);

  return res.json({
    jobs: jobs.map((job) => publicDocument(job)),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

router.get("/jobs/:jobId/attachments/:fileId", async (req, res) => {
  const jobId = id(req.params.jobId);
  const fileId = id(req.params.fileId);
  if (!jobId || !fileId) return res.status(404).send("Attachment not found");
  const db = await getDb();
  const job = await db.collection("jobs").findOne(
    { _id: jobId, status: "published", "attachments.id": String(fileId) },
    { projection: { title: 1 } },
  );
  if (!job) return res.status(404).send("Attachment not found");
  const bucket = new GridFSBucket(db, { bucketName: "job_attachments" });
  const file = await db.collection("job_attachments.files").findOne({ _id: fileId, "metadata.jobId": String(jobId) });
  if (!file) return res.status(404).send("Attachment not found");
  const name = String(file.filename || "job-attachment.pdf").replace(/[\r\n"\\]/g, "_");
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  const download = bucket.openDownloadStream(fileId);
  download.on("error", () => {
    if (!res.headersSent) res.status(404).end("Attachment not found");
    else res.destroy();
  });
  return download.pipe(res);
});

router.get("/companies", async (_req, res) => {
  const db = await getDb();
  const companies = await db
    .collection("companies")
    .find({ status: { $ne: "archived" } })
    .sort({ name: 1 })
    .limit(200)
    .toArray();

  const counts = await db
    .collection("jobs")
    .aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$companyId", count: { $sum: 1 } } },
    ])
    .toArray();

  const countMap = new Map(counts.map((item) => [String(item._id), item.count as number]));
  return res.json({
    companies: companies.map((company) =>
      publicDocument({ ...company, openJobs: countMap.get(String(company._id)) || 0 }),
    ),
  });
});

// ── Admin routes ──────────────────────────────────────────────────────────────

router.post("/admin/notifications/test-job-email", auth, adminOnly, async (req: AuthRequest, res) => {
  if (!isEmailConfigured()) {
    return res.status(503).json({ error: { code: "EMAIL_UNAVAILABLE", message: "Brevo email is not configured" } });
  }
  const userId = id(req.user!.id);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  const user = await (await getDb()).collection("users").findOne({ _id: userId }, { projection: { email: 1 } });
  const recipient = typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";
  if (!recipient) return res.status(404).json({ error: { code: "EMAIL_NOT_FOUND", message: "Admin email address is unavailable" } });

  try {
    await sendJobAlertTestEmail(recipient);
    return res.json({ ok: true, message: "A test job alert was sent to your account email." });
  } catch (error) {
    logger.error({ err: error }, "Brevo test job alert failed");
    return res.status(502).json({ error: { code: "EMAIL_UNAVAILABLE", message: "Brevo could not send the test job alert" } });
  }
});

router.get("/admin/overview", auth, adminOnly, async (_req, res) => {
  const db = await getDb();
  const [users, jobs, companies, applications] = await Promise.all([
    db.collection("users").countDocuments(),
    db.collection("jobs").countDocuments(),
    db.collection("companies").countDocuments(),
    db.collection("applications").countDocuments(),
  ]);
  return res.json({ users, jobs, companies, applications });
});

router.get("/admin/site-content", auth, adminOnly, async (_req, res) => {
  const document = await (await getDb())
    .collection("site_content")
    .findOne({ key: "public-site" }, { projection: { content: 1 } });
  return res.json({ content: document?.content || {} });
});

router.put("/admin/site-content", auth, adminOnly, async (req: AuthRequest, res) => {
  const content = req.body?.content;
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Site content must be an object" } });
  }

  const allowedSections = new Set(["pageHeaders", "navigation", "home", "about", "employers", "legal", "footer", "categories", "locations", "faqs", "testimonials"]);
  if (Object.keys(content).some((key) => !allowedSections.has(key))) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Site content contains an unsupported section" } });
  }

  const serialized = JSON.stringify(content);
  if (serialized.length > 150_000) {
    return res.status(413).json({ error: { code: "CONTENT_TOO_LARGE", message: "Site content must be smaller than 150 KB" } });
  }

  function hasUnsafeKeys(value: unknown): boolean {
    if (Array.isArray(value)) return value.some(hasUnsafeKeys);
    if (!value || typeof value !== "object") return false;
    return Object.entries(value).some(([key, child]) =>
      key.startsWith("$") || key.includes(".") || key === "__proto__" || hasUnsafeKeys(child),
    );
  }
  if (hasUnsafeKeys(content)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Site content contains an invalid field name" } });
  }

  const db = await getDb();
  await db.collection("site_content").updateOne(
    { key: "public-site" },
    { $set: { content, updatedAt: new Date(), updatedBy: req.user?.id || null } },
    { upsert: true },
  );
  void writeAudit(db, req, actorId(req), "UPDATE_SITE_CONTENT", "site_content", "public-site", undefined, { sections: Object.keys(content) }).catch(() => undefined);
  return res.json({ content });
});

router.get("/admin/audit-logs", auth, adminOnly, async (req, res) => {
  const rawLimit = Number.parseInt(String(req.query.limit || "50"), 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, rawLimit)) : 50;
  const logs = await (await getDb()).collection("audit_logs").find({}).sort({ timestamp: -1 }).limit(limit).toArray();
  return res.json({ logs: logs.map((log) => publicDocument(log)) });
});

router.get("/admin/reports", auth, adminOnly, async (req, res) => {
  const rawLimit = Number.parseInt(String(req.query.limit || "50"), 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, rawLimit)) : 50;
  const reports = await (await getDb()).collection("reports").find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  return res.json({ reports: reports.map((report) => publicDocument(report)) });
});

router.patch("/admin/reports/:reportId", auth, adminOnly, async (req, res) => {
  const reportId = id(req.params.reportId);
  const status = typeof req.body?.status === "string" ? req.body.status : "";
  if (!reportId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid report id" } });
  if (!["reported", "under_review", "resolved", "rejected"].includes(status)) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid report status" } });
  const db = await getDb();
  const result = await db.collection("reports").findOneAndUpdate({ _id: reportId }, { $set: { status, updatedAt: new Date() } }, { returnDocument: "after" });
  if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Report not found" } });
  void writeAudit(db, req, actorId(req), "UPDATE_REPORT", "report", String(reportId), undefined, { status }).catch(() => undefined);
  return res.json({ report: publicDocument(result) });
});

router.get("/admin/data", auth, adminOnly, async (_req, res) => {
  const db = await getDb();
  const [users, companies, jobs, applications] = await Promise.all([
    db.collection("users").find({}, { projection: { passwordHash: 0 } }).sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection("companies").find({}).sort({ createdAt: -1 }).limit(500).toArray(),
    db.collection("jobs").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection("applications").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
  ]);
  return res.json({
    users: users.map((item) => publicDocument({ ...item, id: String(item._id) })),
    companies: companies.map(publicDocument),
    jobs: jobs.map(publicDocument),
    applications: applications.map(publicDocument),
  });
});

router.get("/admin/companies", auth, adminOnly, async (_req, res) => {
  const db = await getDb();
  const companies = await db
    .collection("companies")
    .find({})
    .sort({ createdAt: -1 })
    .limit(500)
    .toArray();
  return res.json({ companies: companies.map(publicDocument) });
});

router.post("/admin/companies", auth, adminOnly, async (req, res) => {
  const db = await getDb();
  // Whitelist fields — never spread req.body directly into MongoDB
  const allowed = pick(req.body as Record<string, unknown>, [
    "name", "logo", "description", "website", "industry", "size", "headquarters", "culture",
  ]);
  if (!allowed.name || typeof allowed.name !== "string" || (allowed.name as string).trim().length < 2) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Company name is required" } });
  }
  if (allowed.logo) {
    const safeLogo = safePublicUrl(allowed.logo);
    if (!safeLogo) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Logo must be a public http/https URL" } });
    allowed.logo = safeLogo;
  }
  if (allowed.website && !safePublicUrl(allowed.website)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Website must be a public http/https URL" } });
  }
  if (allowed.culture && (!Array.isArray(allowed.culture) || !allowed.culture.every((item) => typeof item === "string" && item.length <= 240))) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Culture highlights must be a list of short text items" } });
  }
  const now = new Date();
  const trimmedName = (allowed.name as string).trim();
  const baseSlug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "company";

  // Check if a company with this slug or name already exists
  const existing = await db.collection("companies").findOne({
    $or: [{ slug: baseSlug }, { name: { $regex: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } }],
  });

  if (existing) {
    if (existing.status === "archived") {
      // Reactivate and update the existing archived company
      const updated = await db.collection("companies").findOneAndUpdate(
        { _id: existing._id },
        { $set: { ...allowed, name: trimmedName, slug: baseSlug, status: "active", updatedAt: now } },
        { returnDocument: "after" },
      );
      void writeAudit(db, req, actorId(req), "REACTIVATE_COMPANY", "company", String(existing._id), existing, updated).catch(() => undefined);
      return res.status(200).json({ company: publicDocument(updated) });
    }
    return res.status(409).json({ error: { code: "COMPANY_EXISTS", message: `A company named "${trimmedName}" already exists` } });
  }

  const company = {
    ...allowed,
    name: trimmedName,
    slug: baseSlug,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  try {
    const result = await db.collection("companies").insertOne(company);
    void writeAudit(db, req, actorId(req), "CREATE_COMPANY", "company", String(result.insertedId), undefined, company).catch(() => undefined);
    return res.status(201).json({ company: publicDocument({ ...company, _id: result.insertedId }) });
  } catch (err: any) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: { code: "COMPANY_EXISTS", message: `A company named "${trimmedName}" already exists` } });
    }
    throw err;
  }
});

router.patch("/admin/companies/:companyId", auth, adminOnly, async (req, res) => {
  const companyId = id(req.params.companyId);
  if (!companyId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid company id" } });

  const allowed = pick(req.body as Record<string, unknown>, [
    "name", "logo", "description", "website", "status", "industry", "size", "headquarters", "culture",
  ]);
  if (allowed.logo) {
    const safeLogo = safePublicUrl(allowed.logo);
    if (!safeLogo) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Logo must be a public http/https URL" } });
    allowed.logo = safeLogo;
  }
  if (allowed.website && !safePublicUrl(allowed.website)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Website must be a public http/https URL" } });
  }
  if (allowed.culture && (!Array.isArray(allowed.culture) || !allowed.culture.every((item) => typeof item === "string" && item.length <= 240))) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Culture highlights must be a list of short text items" } });
  }
  const db = await getDb();
  const before = await db.collection("companies").findOne({ _id: companyId });
  if (!before) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Company not found" } });

  const updates: Record<string, unknown> = { ...allowed, updatedAt: new Date() };
  if (typeof allowed.name === "string" && allowed.name.trim()) {
    const trimmed = allowed.name.trim();
    updates.name = trimmed;
    updates.slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  try {
    const result = await db
      .collection("companies")
      .findOneAndUpdate(
        { _id: companyId },
        { $set: updates },
        { returnDocument: "after" },
      );
    if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Company not found" } });
    void writeAudit(db, req, actorId(req), "EDIT_COMPANY", "company", String(companyId), before, result).catch(() => undefined);
    return res.json({ company: publicDocument(result) });
  } catch (err: any) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: { code: "COMPANY_EXISTS", message: "Another company already uses this name or slug" } });
    }
    throw err;
  }
});

router.delete("/admin/companies/:companyId", auth, adminOnly, async (req, res) => {
  const companyId = id(req.params.companyId);
  if (!companyId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid company id" } });
  const db = await getDb();
  await db
    .collection("companies")
    .updateOne({ _id: companyId }, { $set: { status: "archived", updatedAt: new Date() } });
  void writeAudit(db, req, actorId(req), "ARCHIVE_COMPANY", "company", String(companyId), undefined, { status: "archived" }).catch(() => undefined);
  return res.status(204).send();
});

router.delete("/admin/companies/:companyId/permanent", auth, adminOnly, async (req, res) => {
  const companyId = id(req.params.companyId);
  if (!companyId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid company id" } });
  const db = await getDb();
  const company = await db.collection("companies").findOne({ _id: companyId });
  if (!company) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Company not found" } });
  const linkedJobs = await db.collection("jobs").countDocuments({ companyId: String(companyId) });
  if (linkedJobs > 0) {
    return res.status(409).json({ error: { code: "COMPANY_HAS_JOBS", message: "Reassign or permanently delete this company's jobs before deleting it" } });
  }
  await db.collection("companies").deleteOne({ _id: companyId });
  void writeAudit(db, req, actorId(req), "DELETE_COMPANY", "company", String(companyId), company, null).catch(() => undefined);
  return res.status(204).send();
});

router.post("/admin/jobs", auth, adminOnly, async (req, res) => {
  const db = await getDb();
  const allowed = pick(req.body as Record<string, unknown>, [
    "title", "companyId", "location", "type", "description", "workMode",
    "level", "category", "skills", "requirements", "applicationUrl",
    "sourceUrl", "deadline", "compensationLabel", "experience", "graduationYears",
    "degreeBranch", "cgpaBacklogs",
  ]);
  if (!allowed.title || typeof allowed.title !== "string" || (allowed.title as string).trim().length < 2) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Job title is required" } });
  }
  const companyId = id(allowed.companyId);
  if (!companyId || !(await db.collection("companies").findOne({ _id: companyId, status: { $ne: "archived" } }))) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid active company is required" } });
  }
  allowed.companyId = String(companyId);
  // Validate application URL server-side
  if (allowed.applicationUrl) {
    const safe = safePublicUrl(allowed.applicationUrl);
    if (!safe) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Application URL must be a public http/https URL" } });
    }
    allowed.applicationUrl = safe;
  }
  if (allowed.sourceUrl && !safePublicUrl(allowed.sourceUrl)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Source URL must be a public http/https URL" } });
  }
  if (Object.prototype.hasOwnProperty.call(allowed, "experience")) {
    const experience = normalizeExperience(allowed.experience);
    if (experience === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Experience must be a valid 0–50 year range" } });
    }
    allowed.experience = experience;
  }
  if (Object.prototype.hasOwnProperty.call(allowed, "graduationYears")) {
    const graduationYears = normalizeGraduationYears(allowed.graduationYears);
    if (graduationYears === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Graduation years must be between 2000 and 2100" } });
    }
    allowed.graduationYears = graduationYears;
  }
  for (const field of ["degreeBranch", "cgpaBacklogs"] as const) {
    if (Object.prototype.hasOwnProperty.call(allowed, field)) {
      const normalized = normalizeEligibilityText(allowed[field]);
      if (normalized === undefined) {
        return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Eligibility text must be 200 characters or fewer" } });
      }
      allowed[field] = normalized;
    }
  }
  const now = new Date();
  const job = { ...allowed, attachments: [], status: "published", createdAt: now, updatedAt: now };
  const result = await db.collection("jobs").insertOne(job);
  void notifyNewsletterSubscribers(job);
  void writeAudit(db, req, actorId(req), "CREATE_OPPORTUNITY", "job", String(result.insertedId), undefined, job).catch(() => undefined);
  return res.status(201).json({ job: publicDocument({ ...job, _id: result.insertedId }) });
});

router.patch("/admin/jobs/:jobId", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  if (!jobId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });

  const allowed = pick(req.body as Record<string, unknown>, [
    "title", "companyId", "location", "type", "description", "workMode",
    "level", "category", "skills", "requirements", "applicationUrl",
    "sourceUrl", "deadline", "compensationLabel", "status", "experience", "graduationYears",
    "degreeBranch", "cgpaBacklogs",
  ]);
  if (Object.prototype.hasOwnProperty.call(allowed, "experience")) {
    const experience = normalizeExperience(allowed.experience);
    if (experience === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Experience must be a valid 0–50 year range" } });
    }
    allowed.experience = experience;
  }
  if (Object.prototype.hasOwnProperty.call(allowed, "graduationYears")) {
    const graduationYears = normalizeGraduationYears(allowed.graduationYears);
    if (graduationYears === undefined) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Graduation years must be between 2000 and 2100" } });
    }
    allowed.graduationYears = graduationYears;
  }
  for (const field of ["degreeBranch", "cgpaBacklogs"] as const) {
    if (Object.prototype.hasOwnProperty.call(allowed, field)) {
      const normalized = normalizeEligibilityText(allowed[field]);
      if (normalized === undefined) {
        return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Eligibility text must be 200 characters or fewer" } });
      }
      allowed[field] = normalized;
    }
  }
  if (allowed.applicationUrl) {
    const safe = safePublicUrl(allowed.applicationUrl);
    if (!safe) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Application URL must be a public http/https URL" } });
    }
    allowed.applicationUrl = safe;
  }
  if (allowed.sourceUrl && !safePublicUrl(allowed.sourceUrl)) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Source URL must be a public http/https URL" } });
  }
  if (allowed.companyId) {
    const companyId = id(allowed.companyId);
    const company = companyId
      ? await (await getDb()).collection("companies").findOne({ _id: companyId, status: { $ne: "archived" } })
      : null;
    if (!company) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid active company is required" } });
    }
    allowed.companyId = String(companyId);
    allowed.company = String(company.name || "");
  }
  if (allowed.status && !["pending_review", "draft", "published", "archived", "expired"].includes(String(allowed.status))) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid job status" } });
  }
  const db = await getDb();
  const before = await db.collection("jobs").findOne({ _id: jobId });
  if (!before) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found" } });
  const result = await db
    .collection("jobs")
    .findOneAndUpdate(
      { _id: jobId },
      { $set: { ...allowed, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
  if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found" } });
  if (before.status !== "published" && result.status === "published") {
    void notifyNewsletterSubscribers(result);
  }
  void writeAudit(db, req, actorId(req), "EDIT_OPPORTUNITY", "job", String(jobId), before, result).catch(() => undefined);
  return res.json({ job: publicDocument(result) });
});

router.post("/admin/jobs/:jobId/attachments", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  if (!jobId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const db = await getDb();
  const job = await db.collection("jobs").findOne({ _id: jobId }, { projection: { _id: 1 } });
  if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found" } });

  const contentType = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/pdf") {
    return res.status(415).json({ error: { code: "UNSUPPORTED_FILE", message: "Only PDF attachments are supported" } });
  }
  const maxBytes = 10 * 1024 * 1024;
  const contentLength = Number(req.headers["content-length"]);
  if (!Number.isSafeInteger(contentLength) || contentLength <= 0) {
    return res.status(411).json({ error: { code: "CONTENT_LENGTH_REQUIRED", message: "File size must be provided" } });
  }
  if (contentLength > maxBytes) {
    return res.status(413).json({ error: { code: "FILE_TOO_LARGE", message: "PDF files must be 10 MB or smaller" } });
  }

  let fileName = "job-attachment.pdf";
  try {
    fileName = decodeURIComponent(String(req.headers["x-file-name"] || fileName))
      .replace(/[\\/\0-\x1f\x7f]/g, "_")
      .trim()
      .slice(0, 120) || fileName;
  } catch {
    return res.status(400).json({ error: { code: "INVALID_FILE_NAME", message: "File name is invalid" } });
  }
  if (!fileName.toLowerCase().endsWith(".pdf")) fileName += ".pdf";

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > maxBytes || size > contentLength) {
      return res.status(413).json({ error: { code: "FILE_TOO_LARGE", message: "Uploaded file exceeded its declared size" } });
    }
    chunks.push(bytes);
  }
  const data = Buffer.concat(chunks);
  if (data.length !== contentLength || data.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return res.status(400).json({ error: { code: "INVALID_PDF", message: "Uploaded file is not a valid PDF" } });
  }

  const bucket = new GridFSBucket(db, { bucketName: "job_attachments" });
  const upload = bucket.openUploadStream(fileName, {
    metadata: { jobId: String(jobId), contentType: "application/pdf" },
  });
  await new Promise<void>((resolve, reject) => {
    upload.once("finish", resolve);
    upload.once("error", reject);
    Readable.from([data]).pipe(upload);
  });
  const attachment = { id: String(upload.id), name: fileName, size: data.length };
  await db.collection<JobRecord>("jobs").updateOne(
    { _id: jobId },
    { $push: { attachments: attachment }, $set: { updatedAt: new Date() } },
  );
  return res.status(201).json({ attachment });
});

router.delete("/admin/jobs/:jobId/attachments/:fileId", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  const fileId = id(req.params.fileId);
  if (!jobId || !fileId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job or attachment id" } });
  const db = await getDb();
  const result = await db.collection<JobRecord>("jobs").updateOne(
    { _id: jobId, "attachments.id": String(fileId) },
    { $pull: { attachments: { id: String(fileId) } }, $set: { updatedAt: new Date() } },
  );
  if (!result.matchedCount) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Attachment not found" } });
  await new GridFSBucket(db, { bucketName: "job_attachments" }).delete(fileId);
  return res.status(204).send();
});

router.post("/admin/jobs/:jobId/verify", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  if (!jobId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const db = await getDb();
  const current = await db.collection("jobs").findOne({ _id: jobId });
  if (!current) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found" } });
  if (!safePublicUrl(current.applicationUrl) || !safePublicUrl(current.sourceUrl)) {
    return res.status(400).json({ error: { code: "VERIFICATION_REQUIRES_SOURCES", message: "A public application URL and source URL are required before verification" } });
  }
  const result = await db.collection("jobs").findOneAndUpdate(
    { _id: jobId },
    { $set: { verificationStatus: "verified", verifiedAt: new Date(), verifiedBy: actorId(req), updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  void writeAudit(db, req, actorId(req), "VERIFY_OPPORTUNITY", "job", String(jobId), current, result).catch(() => undefined);
  return res.json({ job: publicDocument(result) });
});

router.delete("/admin/jobs/:jobId", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  if (!jobId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const db = await getDb();
  await db
    .collection("jobs")
    .updateOne({ _id: jobId }, { $set: { status: "archived", updatedAt: new Date() } });
  void writeAudit(db, req, actorId(req), "ARCHIVE_OPPORTUNITY", "job", String(jobId), undefined, { status: "archived" }).catch(() => undefined);
  return res.status(204).send();
});

router.delete("/admin/jobs/:jobId/permanent", auth, adminOnly, async (req, res) => {
  const jobId = id(req.params.jobId);
  if (!jobId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid job id" } });
  const db = await getDb();
  const job = await db.collection("jobs").findOne({ _id: jobId });
  if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found" } });

  const attachmentFiles = await db.collection("job_attachments.files")
    .find({ "metadata.jobId": String(jobId) }, { projection: { _id: 1 } })
    .toArray();
  const bucket = new GridFSBucket(db, { bucketName: "job_attachments" });
  for (const file of attachmentFiles) await bucket.delete(file._id);

  const jobIdValues = [String(jobId), jobId];
  await Promise.all([
    db.collection("applications").deleteMany({ jobId: { $in: jobIdValues } }),
    db.collection("reports").deleteMany({ resource: "job", resourceId: String(jobId) }),
    db.collection("analytics_events").deleteMany({ resource: "job", resourceId: String(jobId) }),
  ]);
  await db.collection("jobs").deleteOne({ _id: jobId });
  void writeAudit(db, req, actorId(req), "DELETE_OPPORTUNITY", "job", String(jobId), job, null).catch(() => undefined);
  return res.status(204).send();
});

router.patch("/admin/users/:userId", auth, adminOnly, async (req, res) => {
  const userId = id(req.params.userId);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });

  const body = req.body as Record<string, unknown>;
  // Only allow specific safe role values — never allow arbitrary role strings
  const ALLOWED_ROLES = ["seeker", "recruiter", "admin"] as const;
  const ALLOWED_STATUSES = ["active", "suspended"] as const;
  const role = ALLOWED_ROLES.includes(body.role as typeof ALLOWED_ROLES[number])
    ? (body.role as string)
    : undefined;
  const status = ALLOWED_STATUSES.includes(body.status as typeof ALLOWED_STATUSES[number])
    ? (body.status as string)
    : undefined;

  if (!role && !status) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Provide a valid role or status to update" } });
  }

  const update: Record<string, unknown> = { updatedAt: new Date() };
  if (role) update.role = role;
  if (status) update.status = status;

  const result = await (await getDb())
    .collection("users")
    .findOneAndUpdate(
      { _id: userId },
      { $set: update },
      { returnDocument: "after", projection: { passwordHash: 0 } },
    );
  if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  void writeAudit(await getDb(), req, actorId(req), "CHANGE_USER_ACCESS", "user", String(userId), undefined, { role, status }).catch(() => undefined);
  return res.json({ user: publicDocument(result) });
});

router.delete("/admin/users/:userId", auth, adminOnly, async (req: AuthRequest, res) => {
  const userId = id(req.params.userId);
  if (!userId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid user id" } });
  if (String(userId) === req.user?.id) {
    return res.status(400).json({ error: { code: "CANNOT_DELETE_SELF", message: "You cannot delete your own administrator account" } });
  }

  const db = await getDb();
  const users = db.collection("users");
  const user = await users.findOne({ _id: userId });
  if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  if (user.role === "admin" && user.status !== "suspended") {
    const otherActiveAdmins = await users.countDocuments({
      _id: { $ne: userId },
      role: "admin",
      status: { $ne: "suspended" },
    });
    if (otherActiveAdmins === 0) {
      return res.status(409).json({ error: { code: "LAST_ADMIN", message: "The last active administrator cannot be deleted" } });
    }
  }
  const ownedJobs = await db.collection("jobs").countDocuments({ postedBy: String(userId) });
  if (ownedJobs > 0) {
    return res.status(409).json({ error: { code: "USER_HAS_JOBS", message: "Reassign or permanently delete this user's jobs before deleting the account" } });
  }

  void writeAudit(db, req, actorId(req), "DELETE_USER", "user", String(userId), user, null).catch(() => undefined);
  const userIdValues = [String(userId), userId];
  await Promise.all([
    db.collection("applications").deleteMany({ userId: { $in: userIdValues } }),
    db.collection("password_reset_tokens").deleteMany({ userId }),
    db.collection("phone_verification_codes").deleteMany({ userId }),
    user.email ? db.collection("newsletter_subscribers").deleteOne({ email: String(user.email).toLowerCase() }) : Promise.resolve(),
  ]);
  await users.deleteOne({ _id: userId });
  return res.status(204).send();
});

router.patch("/admin/applications/:applicationId", auth, adminOnly, async (req, res) => {
  const applicationId = id(req.params.applicationId);
  if (!applicationId) {
    return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid application id" } });
  }
  const ALLOWED_STATUSES = ["pending", "reviewing", "shortlisted", "rejected", "hired"] as const;
  const body = req.body as Record<string, unknown>;
  const status = ALLOWED_STATUSES.includes(body.status as typeof ALLOWED_STATUSES[number])
    ? (body.status as string)
    : null;
  if (!status) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid application status" } });
  }
  const result = await (await getDb())
    .collection("applications")
    .findOneAndUpdate(
      { _id: applicationId },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
  if (!result) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Application not found" } });
  const db = await getDb();
  void writeAudit(db, req, actorId(req), "UPDATE_APPLICATION", "application", String(applicationId), undefined, { status }).catch(() => undefined);
  return res.json({ application: publicDocument(result) });
});

export default router;
