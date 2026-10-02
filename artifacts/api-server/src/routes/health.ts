import { Router, type IRouter } from "express";
import { getDb } from "../lib/mongo";

const router: IRouter = Router();

router.get("/healthz", async (_req, res) => {
  let dbStatus = "ok";
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
  } catch {
    dbStatus = "error";
  }

  const status = dbStatus === "ok" ? "ok" : "degraded";
  const httpStatus = status === "ok" ? 200 : 503;

  return res.status(httpStatus).json({
    status,
    services: {
      api: "ok",
      database: dbStatus,
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;
