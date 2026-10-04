import { createHmac } from "node:crypto";

type JobAlert = {
  title: string;
  location?: string;
  type?: string;
};

export function isSmsConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SMS_SENDER?.trim());
}

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required for SMS verification");
  return secret;
}

export function hashPhoneVerificationCode(userId: string, phone: string, code: string): string {
  return createHmac("sha256", sessionSecret()).update(`${userId}:${phone}:${code}`).digest("hex");
}

export async function sendTransactionalSms(recipient: string, content: string, tag: string): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const sender = process.env.BREVO_SMS_SENDER?.trim();
  if (!apiKey || !sender) throw new Error("Brevo SMS configuration is incomplete");

  const response = await fetch("https://api.brevo.com/v3/transactionalSMS/sms", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender,
      recipient,
      content,
      type: "transactional",
      tag,
    }),
  });

  if (!response.ok) {
    throw new Error(`Brevo SMS request failed with status ${response.status}`);
  }
}

export function sendPhoneVerificationSms(phone: string, code: string): Promise<void> {
  return sendTransactionalSms(phone, `Your LaunchGrid verification code is ${code}. It expires in 10 minutes.`, "phone-verification");
}

export function sendSmsOptInConfirmation(phone: string): Promise<void> {
  return sendTransactionalSms(phone, "LaunchGrid SMS job alerts are enabled for this verified number. You can turn them off in notification settings.", "sms-opt-in");
}

export function sendPasswordResetSms(phone: string, resetUrl: string): Promise<void> {
  return sendTransactionalSms(phone, `Reset your LaunchGrid password using this link: ${resetUrl}. It expires in one hour.`, "password-reset");
}

export function sendNewJobAlertSms(phone: string, job: JobAlert): Promise<void> {
  const title = job.title.slice(0, 100);
  const details = [job.type?.slice(0, 40), job.location?.slice(0, 50)].filter(Boolean).join(" - ");
  const jobsUrl = `${(process.env.FRONTEND_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/$/, "")}/jobs`;
  const message = `New LaunchGrid opportunity: ${title}${details ? ` (${details})` : ""}. Browse: ${jobsUrl}`;
  return sendTransactionalSms(phone, message, "new-job-alert");
}