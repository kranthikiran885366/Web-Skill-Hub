import { createHmac, timingSafeEqual } from "node:crypto";

type TransactionalEmail = {
  to: string;
  subject: string;
  textContent: string;
  htmlContent: string;
};

export function isEmailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim());
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]!);
}

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const safeName = escapeHtml(name || "there");
  const frontendUrl = (process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "");
  await sendTransactionalEmail({
    to,
    subject: "Welcome to LaunchGrid",
    textContent: `Hi ${name || "there"},\n\nWelcome to LaunchGrid. Your account is ready. Explore newly published jobs and opportunities at ${frontendUrl}/jobs.`,
    htmlContent: `<p>Hi ${safeName},</p><p>Welcome to LaunchGrid. Your account is ready.</p><p><a href="${escapeHtml(`${frontendUrl}/jobs`)}">Explore opportunities</a></p>`,
  });
}

export async function sendContactReceiptEmail(to: string, name: string, subject: string): Promise<void> {
  const safeName = escapeHtml(name);
  const safeSubject = subject.replace(/[\r\n\0-\x1f\x7f]/g, " ").slice(0, 120);
  await sendTransactionalEmail({
    to,
    subject: "We received your LaunchGrid message",
    textContent: `Hi ${name},\n\nWe received your message about: ${safeSubject}. Our team will review it.`,
    htmlContent: `<p>Hi ${safeName},</p><p>We received your message about <strong>${escapeHtml(safeSubject)}</strong>. Our team will review it.</p>`,
  });
}

export async function sendContactNotificationEmail(
  to: string,
  contact: { name: string; email: string; subject: string; message: string },
): Promise<void> {
  const safeSubject = contact.subject.replace(/[\r\n\0-\x1f\x7f]/g, " ").slice(0, 120);
  await sendTransactionalEmail({
    to,
    subject: "New LaunchGrid contact message",
    textContent: `From: ${contact.name} <${contact.email}>\nSubject: ${safeSubject}\n\n${contact.message}`,
    htmlContent: `<p><strong>From:</strong> ${escapeHtml(contact.name)} &lt;${escapeHtml(contact.email)}&gt;</p><p><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p><p>${escapeHtml(contact.message).replace(/\n/g, "<br>")}</p>`,
  });
}

export function createNewsletterUnsubscribeToken(email: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required to sign unsubscribe links");
  const payload = Buffer.from(JSON.stringify({
    email,
    expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
  })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyNewsletterUnsubscribeToken(token: string): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  const expected = createHmac("sha256", secret).update(payload).digest();
  const supplied = Buffer.from(signature, "base64url");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: unknown;
      expiresAt?: unknown;
    };
    if (
      typeof decoded.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(decoded.email) ||
      typeof decoded.expiresAt !== "number" ||
      decoded.expiresAt <= Date.now()
    ) return null;
    return decoded.email;
  } catch {
    return null;
  }
}

export function newsletterUnsubscribeUrl(email: string): string {
  const apiUrl = (process.env.API_PUBLIC_URL || "https://web-skill-hub.onrender.com").replace(/\/$/, "");
  const token = createNewsletterUnsubscribeToken(email);
  return `${apiUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
}

export async function sendNewsletterWelcomeEmail(to: string): Promise<void> {
  const unsubscribeUrl = escapeHtml(newsletterUnsubscribeUrl(to));
  await sendTransactionalEmail({
    to,
    subject: "You're subscribed to LaunchGrid job alerts",
    textContent: `You’ll receive an email when new opportunities are published. Unsubscribe any time: ${newsletterUnsubscribeUrl(to)}`,
    htmlContent: `<p>You’re subscribed to LaunchGrid opportunity alerts. We’ll email you when new jobs are published.</p><p><a href="${unsubscribeUrl}">Unsubscribe</a></p>`,
  });
}

export async function sendNewJobAlertEmail(
  to: string,
  job: { title: string; location?: string; type?: string },
): Promise<void> {
  const title = job.title || "New opportunity";
  const details = [job.type, job.location].filter(Boolean).join(" - ");
  const jobsUrl = `${(process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "")}/jobs`;
  const unsubscribeUrl = newsletterUnsubscribeUrl(to);
  await sendTransactionalEmail({
    to,
    subject: `New LaunchGrid opportunity: ${title}`,
    textContent: `${title}${details ? `\n${details}` : ""}\n\nBrowse opportunities: ${jobsUrl}\nUnsubscribe: ${unsubscribeUrl}`,
    htmlContent: `<p>A new opportunity was published on LaunchGrid:</p><h2>${escapeHtml(title)}</h2>${details ? `<p>${escapeHtml(details)}</p>` : ""}<p><a href="${escapeHtml(jobsUrl)}">Browse opportunities</a></p><p><a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe from job alerts</a></p>`,
  });
}

export async function sendJobAlertTestEmail(to: string): Promise<void> {
  const jobsUrl = `${(process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "")}/jobs`;
  await sendTransactionalEmail({
    to,
    subject: "LaunchGrid job alert delivery test",
    textContent: `This is a test of LaunchGrid job alert delivery. New published opportunities will appear at ${jobsUrl}.`,
    htmlContent: `<p>This is a test of LaunchGrid job alert delivery.</p><p>New published opportunities will appear at <a href="${escapeHtml(jobsUrl)}">LaunchGrid jobs</a>.</p>`,
  });
}

export async function sendTransactionalEmail(email: TransactionalEmail): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is incomplete");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: process.env.BREVO_SENDER_NAME?.trim() || "LaunchGrid",
        email: senderEmail,
      },
      to: [{ email: email.to }],
      subject: email.subject,
      textContent: email.textContent,
      htmlContent: email.htmlContent,
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo email request failed with status ${response.status}`);
  }
}