import { MongoClient, type Db } from "mongodb";

// Single connection promise — prevents race condition on concurrent cold-start requests.
let connectionPromise: Promise<Db> | null = null;

export async function getDb(): Promise<Db> {
  if (connectionPromise) return connectionPromise;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");
  connectionPromise = (async () => {
    const client = new MongoClient(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const database = client.db(process.env.MONGODB_DB || "launchgrid");
    await Promise.all([
      database.collection("users").createIndex({ email: 1 }, { unique: true }),
      database.collection("users").createIndex({ phone: 1 }, { unique: true, partialFilterExpression: { phone: { $type: "string" } } }),
      database.collection("jobs").createIndex({ status: 1, createdAt: -1 }),
      database.collection("jobs").createIndex({ companyId: 1 }),
      database.collection("jobs").createIndex({ title: "text", description: "text", location: "text" }),
      database.collection("jobs").createIndex({ deadline: 1 }),
      database.collection("jobs").createIndex({ category: 1, status: 1 }),
      database.collection("jobs").createIndex({ type: 1, status: 1 }),
      database.collection("jobs").createIndex({ workMode: 1, status: 1 }),
      database.collection("jobs").createIndex({ location: 1, status: 1 }),
      database.collection("jobs").createIndex({ verificationStatus: 1, status: 1 }),
      database.collection("companies").createIndex({ slug: 1 }, { unique: true }),
      database.collection("applications").createIndex({ userId: 1, jobId: 1 }, { unique: true }),
      // TTL index: auto-remove expired password reset tokens
      database.collection("password_reset_tokens").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      database.collection("password_reset_tokens").createIndex({ tokenHash: 1 }, { unique: true }),
      database.collection("phone_verification_codes").createIndex({ userId: 1 }, { unique: true }),
      database.collection("phone_verification_codes").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      database.collection("audit_logs").createIndex({ timestamp: -1 }),
      database.collection("audit_logs").createIndex({ actorId: 1, timestamp: -1 }),
      database.collection("audit_logs").createIndex({ resource: 1, resourceId: 1 }),
      database.collection("newsletter_subscribers").createIndex({ email: 1 }, { unique: true }),
      database.collection("contact_messages").createIndex({ createdAt: -1 }),
      database.collection("contact_messages").createIndex({ status: 1 }),
      database.collection("analytics_events").createIndex({ type: 1, createdAt: -1 }),
      database.collection("analytics_events").createIndex({ resourceId: 1, createdAt: -1 }),
      database.collection("reports").createIndex({ status: 1, createdAt: -1 }),
      database.collection("reports").createIndex({ resourceId: 1, createdAt: -1 }),
    ]);
    return database;
  })();
  // Reset on failure so the next request retries the connection
  connectionPromise.catch(() => { connectionPromise = null; });
  return connectionPromise;
}

export async function closeDb() {
  if (connectionPromise) {
    try {
      const db = await connectionPromise;
      await (db as any).client?.close();
    } catch { /* ignore */ }
    connectionPromise = null;
  }
}

export function publicUser(user: Record<string, unknown>) {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export function publicDocument(doc: Record<string, unknown> | null) {
  if (!doc) return null;
  const { _id: _id, ...rest } = doc;
  return { id: String(doc._id), ...rest };
}

export { ObjectId } from "mongodb";
