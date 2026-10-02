import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb, ObjectId, publicDocument, publicUser } from "../lib/mongo";

const router = Router();
const secret = () => process.env.SESSION_SECRET || "development-only-secret";

type AuthRequest = Request & { user?: { id: string; role: string } };
function tokenFor(user: { id: string; role: string }) { return jwt.sign(user, secret(), { expiresIn: "7d", issuer: "web-skill-hub" }); }
function auth(req: AuthRequest, res: Response, next: () => void): void {
  const raw = req.headers.authorization?.replace("Bearer ", "") || req.cookies?.session;
  if (!raw) { res.status(401).json({ message: "Authentication required" }); return; }
  try { req.user = jwt.verify(raw, secret(), { issuer: "web-skill-hub" }) as { id: string; role: string }; next(); }
  catch { res.status(401).json({ message: "Session expired" }); }
}
function admin(req: AuthRequest, res: Response, next: () => void): void { if (req.user?.role !== "admin") { res.status(403).json({ message: "Admin access required" }); return; } next(); }
function id(value: unknown) { const normalized = String(value); return ObjectId.isValid(normalized) ? new ObjectId(normalized) : null; }

router.post("/auth/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || typeof password !== "string" || password.length < 8) return res.status(400).json({ message: "Name, email and an 8-character password are required" });
  const db = await getDb();
  const normalized = String(email).trim().toLowerCase();
  if (await db.collection("users").findOne({ email: normalized })) return res.status(409).json({ message: "Unable to create account with these details" });
  const user = { name: String(name).trim(), email: normalized, passwordHash: await bcrypt.hash(password, 12), role: "seeker", createdAt: new Date(), updatedAt: new Date() };
  const result = await db.collection("users").insertOne(user);
  const safe = publicUser({ ...user, id: String(result.insertedId) });
  res.status(201).json({ user: safe, token: tokenFor({ id: String(result.insertedId), role: "seeker" }) });
});

router.post("/auth/login", async (req, res) => {
  const db = await getDb();
  const user = await db.collection("users").findOne({ email: String(req.body?.email || "").trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body?.password || ""), String(user.passwordHash))) ) return res.status(401).json({ message: "Invalid email or password" });
  res.json({ user: publicUser({ ...user, id: String(user._id) }), token: tokenFor({ id: String(user._id), role: String(user.role) }) });
});
router.get("/auth/me", auth, async (req: AuthRequest, res) => { const user = await (await getDb()).collection("users").findOne({ _id: id(req.user!.id) }); res.json({ user: user ? publicUser({ ...user, id: String(user._id) }) : null }); });
router.get("/auth/google", (_req, res) => { const params = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID || "", redirect_uri: `${process.env.API_PUBLIC_URL || "http://localhost:3001"}/api/auth/google/callback`, response_type: "code", scope: "openid email profile", access_type: "offline" }); res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` }); });
router.post("/auth/logout", (_req, res) => res.json({ ok: true }));

router.get("/jobs", async (req, res) => { const db = await getDb(); const query = req.query.q ? { $text: { $search: String(req.query.q) }, status: "published" } : { status: "published" }; const jobs = await db.collection("jobs").find(query).sort({ createdAt: -1 }).limit(100).toArray(); res.json({ jobs: jobs.map((job) => publicDocument(job)) }); });
router.get("/companies", async (_req, res) => { const companies = await (await getDb()).collection("companies").find({ status: { $ne: "archived" } }).sort({ name: 1 }).toArray(); res.json({ companies: companies.map((company) => publicDocument(company)) }); });
router.get("/admin/overview", auth, admin, async (_req, res) => { const db = await getDb(); const [users, jobs, companies, applications] = await Promise.all([db.collection("users").countDocuments(), db.collection("jobs").countDocuments(), db.collection("companies").countDocuments(), db.collection("applications").countDocuments()]); res.json({ users, jobs, companies, applications }); });
router.post("/admin/companies", auth, admin, async (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name) return res.status(400).json({ message: "Company name is required" });
  const db = await getDb();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  if (await db.collection("companies").findOne({ slug, status: { $ne: "archived" } })) return res.status(409).json({ message: "A company with this name already exists" });
  const company = { name, logo: String(req.body.logo || "").trim(), description: String(req.body.description || "").trim(), website: String(req.body.website || "").trim(), slug, status: "active", createdBy: req.user!.id, createdAt: new Date(), updatedAt: new Date() };
  const result = await db.collection("companies").insertOne(company);
  await db.collection("auditLogs").insertOne({ actorId: req.user!.id, action: "company.created", entityId: String(result.insertedId), createdAt: new Date() });
  res.status(201).json({ company: publicDocument({ ...company, _id: result.insertedId }) });
});
router.post("/admin/jobs", auth, admin, async (req, res) => {
  const db = await getDb();
  const title = String(req.body?.title || "").trim(); const description = String(req.body?.description || "").trim(); const companyId = id(req.body?.companyId);
  if (!title || !description || !companyId) return res.status(400).json({ message: "Title, description and a valid company are required" });
  const company = await db.collection("companies").findOne({ _id: companyId, status: { $ne: "archived" } });
  if (!company) return res.status(400).json({ message: "Select an active company" });
  const job = { title, description, companyId: String(companyId), location: String(req.body.location || "").trim(), type: String(req.body.type || "Full-time"), salary: String(req.body.salary || "").trim(), status: "published", createdBy: req.user!.id, createdAt: new Date(), updatedAt: new Date() };
  const result = await db.collection("jobs").insertOne(job);
  await db.collection("auditLogs").insertOne({ actorId: req.user!.id, action: "job.created", entityId: String(result.insertedId), createdAt: new Date() });
  res.status(201).json({ job: publicDocument({ ...job, _id: result.insertedId }) });
});
router.patch("/admin/jobs/:jobId", auth, admin, async (req, res) => { const jobId = id(req.params.jobId); if (!jobId) return res.status(400).json({ message: "Invalid job id" }); const result = await (await getDb()).collection("jobs").findOneAndUpdate({ _id: jobId }, { $set: { ...req.body, updatedAt: new Date() } }, { returnDocument: "after" }); res.json({ job: publicDocument(result) }); });
router.delete("/admin/jobs/:jobId", auth, admin, async (req, res) => { const jobId = id(req.params.jobId); if (!jobId) return res.status(400).json({ message: "Invalid job id" }); await (await getDb()).collection("jobs").updateOne({ _id: jobId }, { $set: { status: "archived", updatedAt: new Date() } }); res.status(204).send(); });

router.get("/admin/data", auth, admin, async (_req, res) => {
  const db = await getDb();
  const [users, companies, jobs, applications] = await Promise.all([
    db.collection("users").find({}, { projection: { passwordHash: 0 } }).sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection("companies").find({ status: { $ne: "archived" } }).sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection("jobs").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection("applications").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
  ]);
  res.json({ users: users.map((item) => publicDocument({ ...item, id: String(item._id) })), companies: companies.map(publicDocument), jobs: jobs.map(publicDocument), applications: applications.map(publicDocument) });
});
router.patch("/admin/companies/:companyId", auth, admin, async (req, res) => {
  const companyId = id(req.params.companyId); if (!companyId) return res.status(400).json({ message: "Invalid company id" });
  const allowed = (({ name, logo, description, website, status }) => ({ name, logo, description, website, status }))(req.body || {});
  const result = await (await getDb()).collection("companies").findOneAndUpdate({ _id: companyId }, { $set: { ...allowed, updatedAt: new Date() } }, { returnDocument: "after" });
  if (!result) return res.status(404).json({ message: "Company not found" }); res.json({ company: publicDocument(result) });
});
router.delete("/admin/companies/:companyId", auth, admin, async (req, res) => { const companyId = id(req.params.companyId); if (!companyId) return res.status(400).json({ message: "Invalid company id" }); await (await getDb()).collection("companies").updateOne({ _id: companyId }, { $set: { status: "archived", updatedAt: new Date() } }); res.status(204).send(); });
router.patch("/admin/users/:userId", auth, admin, async (req, res) => { const userId = id(req.params.userId); if (!userId) return res.status(400).json({ message: "Invalid user id" }); const role = ["admin", "seeker", "employer"].includes(req.body?.role) ? req.body.role : undefined; const status = ["active", "suspended"].includes(req.body?.status) ? req.body.status : undefined; const result = await (await getDb()).collection("users").findOneAndUpdate({ _id: userId }, { $set: { ...(role ? { role } : {}), ...(status ? { status } : {}), updatedAt: new Date() } }, { returnDocument: "after", projection: { passwordHash: 0 } }); if (!result) return res.status(404).json({ message: "User not found" }); res.json({ user: publicDocument(result) }); });
router.patch("/admin/applications/:applicationId", auth, admin, async (req, res) => { const applicationId = id(req.params.applicationId); if (!applicationId) return res.status(400).json({ message: "Invalid application id" }); const status = ["pending", "reviewing", "shortlisted", "rejected", "hired"].includes(req.body?.status) ? req.body.status : null; if (!status) return res.status(400).json({ message: "Invalid application status" }); const result = await (await getDb()).collection("applications").findOneAndUpdate({ _id: applicationId }, { $set: { status, updatedAt: new Date() } }, { returnDocument: "after" }); if (!result) return res.status(404).json({ message: "Application not found" }); res.json({ application: publicDocument(result) }); });

export default router;
