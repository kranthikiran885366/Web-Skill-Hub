import { Router } from "express";
import { getDb, ObjectId, publicDocument } from "../lib/mongo";
import {
  isEmailConfigured,
  sendContactNotificationEmail,
  sendContactReceiptEmail,
  sendNewsletterWelcomeEmail,
  verifyNewsletterUnsubscribeToken,
} from "../lib/email";
import { logger } from "../lib/logger";

const router = Router();

router.get("/site-content", async (_req, res) => {
  const content = await (await getDb())
    .collection("site_content")
    .findOne({ key: "public-site" }, { projection: { content: 1 } });
  return res.json({ content: content?.content || {} });
});

function id(value: unknown) {
  const normalized = String(value);
  return ObjectId.isValid(normalized) ? new ObjectId(normalized) : null;
}

const REPORT_REASONS = ["expired", "wrong_information", "broken_link", "duplicate", "suspicious", "incorrect_eligibility"];

router.post("/opportunities/:opportunityId/apply-click", async (req, res) => {
  const opportunityId = id(req.params.opportunityId);
  if (!opportunityId) return res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid opportunity id" } });
  const db = await getDb();
  const opportunity = await db.collection("jobs").findOne({ _id: opportunityId, status: "published" }, { projection: { _id: 1 } });
  if (!opportunity) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Opportunity not found" } });
  await db.collection("analytics_events").insertOne({ type: "apply_click", resource: "job", resourceId: String(opportunityId), createdAt: new Date(), ip: req.ip || null });
  return res.status(201).json({ ok: true });
});

router.post("/reports", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const resourceId = id(body.resourceId);
  const reason = typeof body.reason === "string" ? body.reason : "";
  const details = typeof body.details === "string" ? body.details.trim().slice(0, 1500) : "";
  if (!resourceId || !REPORT_REASONS.includes(reason) || details.length < 5) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid opportunity, reason, and report detail are required" } });
  }
  const db = await getDb();
  const opportunity = await db.collection("jobs").findOne({ _id: resourceId }, { projection: { _id: 1 } });
  if (!opportunity) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Opportunity not found" } });
  await db.collection("reports").insertOne({ resource: "job", resourceId: String(resourceId), reason, details, status: "reported", createdAt: new Date(), ip: req.ip || null });
  return res.status(201).json({ ok: true, message: "Report received for review" });
});

// ── Newsletter subscription ───────────────────────────────────────────────────
router.get("/newsletter/unsubscribe", async (req, res) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const email = verifyNewsletterUnsubscribeToken(token);
  if (!email) return res.status(400).type("text/plain").send("This unsubscribe link is invalid or expired.");

  await (await getDb()).collection("newsletter_subscribers").updateOne(
    { email },
    { $set: { unsubscribed: true, unsubscribedAt: new Date(), updatedAt: new Date() } },
  );
  return res.type("html").send("<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>Unsubscribed</title><body><main><h1>You are unsubscribed</h1><p>You will no longer receive LaunchGrid job alert emails.</p></main></body></html>");
});

router.post("/newsletter/subscribe", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid email is required" } });
  }

  const db = await getDb();
  const existing = await db.collection("newsletter_subscribers").findOne({ email });
  if (existing) {
    if (existing.unsubscribed) {
      // Re-subscribe
      await db.collection("newsletter_subscribers").updateOne(
        { email },
        { $set: { unsubscribed: false, resubscribedAt: new Date(), updatedAt: new Date() } },
      );
      if (isEmailConfigured()) {
        void sendNewsletterWelcomeEmail(email).catch((error) => logger.warn({ err: error }, "Could not send newsletter welcome email"));
      }
    }
    // Return 200 regardless — don't reveal whether email was already subscribed
    return res.json({ ok: true });
  }

  await db.collection("newsletter_subscribers").insertOne({
    email,
    subscribedAt: new Date(),
    unsubscribed: false,
    source: typeof body.source === "string" ? body.source.slice(0, 40) : "website",
  });
  if (isEmailConfigured()) {
    void sendNewsletterWelcomeEmail(email).catch((error) => logger.warn({ err: error }, "Could not send newsletter welcome email"));
  }

  return res.json({ ok: true });
});

router.post("/newsletter/unsubscribe", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Email is required" } });

  const db = await getDb();
  await db.collection("newsletter_subscribers").updateOne(
    { email },
    { $set: { unsubscribed: true, unsubscribedAt: new Date(), updatedAt: new Date() } },
  );
  return res.json({ ok: true });
});

// ── Contact form ──────────────────────────────────────────────────────────────
router.post("/contact", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Name must be 2–60 characters" } });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "A valid email is required" } });
  }
  if (!subject || subject.length < 4 || subject.length > 120) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Subject must be 4–120 characters" } });
  }
  if (!message || message.length < 20 || message.length > 2000) {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Message must be 20–2000 characters" } });
  }

  const db = await getDb();
  await db.collection("contact_messages").insertOne({
    name,
    email,
    subject,
    message,
    status: "unread",
    createdAt: new Date(),
  });

  if (isEmailConfigured()) {
    const deliveries = [sendContactReceiptEmail(email, name, subject)];
    const notificationEmail = process.env.CONTACT_NOTIFICATION_EMAIL?.trim();
    if (notificationEmail) {
      deliveries.push(sendContactNotificationEmail(notificationEmail, { name, email, subject, message }));
    }
    void Promise.allSettled(deliveries).then((results) => {
      const failed = results.filter((result) => result.status === "rejected").length;
      if (failed) logger.warn({ failed }, "Some contact form emails could not be sent");
    });
  }

  return res.status(201).json({ ok: true, message: "Your message has been received. We'll be in touch." });
});

export default router;
