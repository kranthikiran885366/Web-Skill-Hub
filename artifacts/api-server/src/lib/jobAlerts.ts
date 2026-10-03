import { getDb } from "./mongo";
import { isEmailConfigured, sendNewJobAlertEmail } from "./email";
import { logger } from "./logger";

export async function notifyNewsletterSubscribers(job: unknown): Promise<void> {
  if (!isEmailConfigured()) {
    logger.warn("Skipping job alert emails because Brevo is not configured");
    return;
  }

  try {
    const jobRecord = job && typeof job === "object" ? job as Record<string, unknown> : {};
    const alertJob = {
      title: typeof jobRecord.title === "string" && jobRecord.title.trim() ? jobRecord.title : "New opportunity",
      location: typeof jobRecord.location === "string" ? jobRecord.location : undefined,
      type: typeof jobRecord.type === "string" ? jobRecord.type : undefined,
    };
    const subscribers = await (await getDb())
      .collection("newsletter_subscribers")
      .find({ unsubscribed: { $ne: true } }, { projection: { email: 1 } })
      .toArray();

    let sent = 0;
    let failed = 0;
    for (let index = 0; index < subscribers.length; index += 10) {
      const batch = subscribers.slice(index, index + 10);
      const results = await Promise.allSettled(
        batch.map((subscriber) => sendNewJobAlertEmail(String(subscriber.email), alertJob)),
      );
      sent += results.filter((result) => result.status === "fulfilled").length;
      failed += results.filter((result) => result.status === "rejected").length;
    }

    logger.info({ sent, failed, total: subscribers.length }, "Processed LaunchGrid job alert emails");
  } catch (error) {
    logger.error({ err: error }, "Could not process LaunchGrid job alert emails");
  }
}