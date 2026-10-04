import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";
import { logger } from "./lib/logger";
import { getDb } from "./lib/mongo";

// ── Production guard ──────────────────────────────────────────────────────────
if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  logger.error("SESSION_SECRET environment variable is required in production");
  process.exit(1);
}

const app: Express = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; frame-ancestors 'none'",
  );
  next();
});

// ── CORS ──────────────────────────────────────────────────────────────────────
const defaultOrigins = [
  "https://web-skill-hub.mallela9384.workers.dev",
  "https://web-skill-hub.pages.dev",
  "http://localhost:5173",
  "http://localhost:24231",
  "http://localhost:3000",
];
const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...configuredOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-File-Name"],
  }),
);

// ── Request logging ───────────────────────────────────────────────────────────
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ limit: "50kb", extended: true }));
app.use(cookieParser());

// ── Health / readiness probes (before rate limiters) ─────────────────────────
app.get("/api/healthz", async (_req: Request, res: Response) => {
  let dbStatus = "ok";
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
  } catch {
    dbStatus = "error";
  }
  const ok = dbStatus === "ok";
  return res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    services: { api: "ok", database: dbStatus },
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/ready", async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return res.json({ ready: true, database: "ok" });
  } catch {
    return res.status(503).json({ ready: false, database: "error" });
  }
});

// ── Rate limiting ─────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } },
  skipSuccessfulRequests: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } },
});

const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many submissions. Please try again later." } },
});

const smsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many SMS requests. Please try again later." } },
});

// Apply-click analytics: generous limit per IP to avoid blocking legitimate users
const applyClickLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many analytics events. Please try again later." } },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/signup", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);
app.use("/api/auth/reset-password", authLimiter);
app.use("/api/auth/google", authLimiter);
app.use("/api/auth/phone/request-verification", smsLimiter);
app.use("/api/auth/phone/confirm-verification", smsLimiter);
app.use("/api/auth/forgot-password/sms", smsLimiter);
app.use("/api/newsletter", formLimiter);
app.use("/api/contact", formLimiter);
app.use("/api/reports", formLimiter);
// Correct path for apply-click analytics events
app.use("/api/opportunities", applyClickLimiter);
app.use("/api", apiLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
import router from "./routes";
app.use("/api", router);

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status = (err as { status?: number }).status ?? 500;
  const message =
    status < 500
      ? (err as Error).message
      : "An unexpected error occurred. Please try again.";
  logger.error({ err }, "Unhandled error");
  res.status(status).json({ error: { code: "INTERNAL_ERROR", message } });
});

export default app;
