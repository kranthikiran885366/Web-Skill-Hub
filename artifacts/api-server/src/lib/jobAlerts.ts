import { getDb } from "./mongo";
import { isEmailConfigured, sendNewJobAlertEmail } from "./email";
import { isSmsConfigured, sendNewJobAlertSms } from "./sms";
import { logger } from "./logger";

export async function notifyNewsletterSubscribers(job: unknown): Promise<void> {
  const emailConfigured = isEmailConfigured();
  const smsConfigured = isSmsConfigured();
  if (!emailConfigured && !smsConfigured) {
    logger.warn("Skipping job alerts because Brevo email and SMS are not configured");
    return;
  }

  try {
    const jobRecord = job && typeof job === "object" ? job as Record<string, unknown> : {};
    const alertJob = {
      title: typeof jobRecord.title === "string" && jobRecord.title.trim() ? jobRecord.title : "New opportunity",
      location: typeof jobRecord.location === "string" ? jobRecord.location : undefined,
      type: typeof jobRecord.type === "string" ? jobRecord.type : undefined,
    };
    const db = await getDb();
    let emailSent = 0;
    let emailFailed = 0;
    let smsSent = 0;
    let smsFailed = 0;

    if (emailConfigured) {
      const subscribers = await db
        .collection("newsletter_subscribers")
        .find({ unsubscribed: { $ne: true } }, { projection: { email: 1 } })
        .toArray();
      for (let index = 0; index < subscribers.length; index += 10) {
        const batch = subscribers.slice(index, index + 10);
        const results = await Promise.allSettled(
          batch.map((subscriber) => sendNewJobAlertEmail(String(subscriber.email), alertJob)),
        );
        emailSent += results.filter((result) => result.status === "fulfilled").length;
        emailFailed += results.filter((result) => result.status === "rejected").length;
      }
    }

    if (smsConfigured) {
      const smsUsers = await db
        .collection("users")
        .find(
          { smsOptIn: true, phoneVerifiedAt: { $type: "date" }, phone: { $type: "string" } },
          { projection: { phone: 1 } },
        )
        .toArray();
      for (let index = 0; index < smsUsers.length; index += 10) {
        const batch = smsUsers.slice(index, index + 10);
        const results = await Promise.allSettled(
          batch.map((user) => sendNewJobAlertSms(String(user.phone), alertJob)),
        );
        smsSent += results.filter((result) => result.status === "fulfilled").length;
        smsFailed += results.filter((result) => result.status === "rejected").length;
      }
    }

    logger.info({ emailSent, emailFailed, smsSent, smsFailed }, "Processed LaunchGrid job alerts");
  } catch (error) {
    logger.error({ err: error }, "Could not process LaunchGrid job alert emails");
  }
}