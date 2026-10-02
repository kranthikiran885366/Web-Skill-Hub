import { MongoClient, type Db } from "mongodb";

let client: MongoClient | null = null;
let database: Db | null = null;

export async function getDb(): Promise<Db> {
  if (database) return database;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");
  client = new MongoClient(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 5000 });
  await client.connect();
  database = client.db(process.env.MONGODB_DB || "web_skill_hub");
  await Promise.all([
    database.collection("users").createIndex({ email: 1 }, { unique: true }),
    database.collection("jobs").createIndex({ status: 1, createdAt: -1 }),
    database.collection("jobs").createIndex({ companyId: 1 }),
    database.collection("companies").createIndex({ slug: 1 }, { unique: true }),
    database.collection("applications").createIndex({ userId: 1, jobId: 1 }, { unique: true }),
  ]);
  return database;
}

export async function closeDb() { await client?.close(); client = null; database = null; }

export function publicUser(user: Record<string, unknown>) {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export function publicDocument(doc: Record<string, unknown> | null) {
  if (!doc) return null;
  const { _id: _id, ...rest } = doc;
  return { id: String(doc._id), ...rest };
}

export function serialize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) result[key] = key === "_id" ? undefined : serialize(item);
    return result;
  }
  return value;
}

export { ObjectId } from "mongodb";
