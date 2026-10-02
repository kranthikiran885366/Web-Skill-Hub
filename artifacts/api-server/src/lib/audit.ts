import type { Db } from "mongodb";
import type { Request } from "express";

const SENSITIVE_KEYS = new Set(["password", "passwordHash", "token", "tokenHash", "secret", "access_token", "refresh_token"]);

function safeSnapshot(value: unknown): unknown {
  if (Array.isArray(value)) return value.slice(0, 100).map(safeSnapshot);
  if (!value || typeof value !== "object") return value;
  const output: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(key)) continue;
    output[key] = safeSnapshot(item);
  }
  return output;
}

/**
 * Write an immutable audit log entry to MongoDB.
 * Never throws — failures are logged but do not break the request.
 */
export async function writeAudit(
  db: Db,
  req: Request,
  actorId: string | undefined,
  action: string,
  resource: string,
  resourceId: string,
  before?: unknown,
  after?: unknown,
): Promise<void> {
  await db.collection("audit_logs").insertOne({
    actorId: actorId ?? null,
    action,
    resource,
    resourceId,
    before: before === undefined ? null : safeSnapshot(before),
    after: after === undefined ? null : safeSnapshot(after),
    ip: req.ip ?? null,
    userAgent: typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"].slice(0, 500) : null,
    timestamp: new Date(),
  });
}
