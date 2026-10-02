import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const emptyCompany = { name: "", logo: "", description: "", website: "" };
const emptyJob = { title: "", companyId: "", location: "", type: "Full-time", description: "", salary: "" };
const token = () => sessionStorage.getItem("jobportal:token") || "";

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}`, ...(options.headers || {}) },
  });
  const body = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Request failed");
  return body;
}

function Field({ label, value, onChange, textarea = false, required = false }) {
  const Tag = textarea ? "textarea" : "input";
  return <label className="flex flex-col gap-1 text-sm font-medium">{label}<Tag required={required} value={value || ""} onChange={(event) => onChange(event.target.value)} className="min-h-10 rounded-md border bg-background px-3 py-2 font-normal outline-none focus:ring-2 focus:ring-primary" /></label>;
}
function Metric({ label, value }) { return <Card><CardHeader className="pb-2"><CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{value ?? 0}</CardContent></Card>; }
function Row({ children }) { return <div className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-0">{children}</div>; }

export default function Admin() {
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState({ users: [], companies: [], jobs: [], applications: [] });
  const [overview, setOverview] = useState(null);
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(emptyCompany);
  const [job, setJob] = useState(emptyJob);
  const [busy, setBusy] = useState(false);

  const load = async () => { const [summary, all] = await Promise.all([api("/admin/overview"), api("/admin/data")]); setOverview(summary); setData(all); };
  useEffect(() => { load().catch((error) => setMessage(error.message)); }, []);
  const run = async (work, success) => { setBusy(true); try { await work(); setMessage(success); await load(); } catch (error) { setMessage(error.message); } finally { setBusy(false); } };
  const addCompany = (event) => { event.preventDefault(); run(() => api("/admin/companies", { method: "POST", body: JSON.stringify(company) }), "Company published"); setCompany(emptyCompany); };
  const addJob = (event) => { event.preventDefault(); run(() => api("/admin/jobs", { method: "POST", body: JSON.stringify(job) }), "Job published"); setJob(emptyJob); };
  const activeJobs = useMemo(() => data.jobs.filter((item) => item.status !== "archived"), [data.jobs]);
  const companyName = (id) => data.companies.find((item) => String(item.id) === String(id))?.name || "Unknown company";
  const update = (path, body, success) => run(() => api(path, { method: "PATCH", body: JSON.stringify(body) }), success);
  const archive = (path, success) => run(() => api(path, { method: "DELETE" }), success);
  const nav = ["overview", "companies", "jobs", "applications", "users"];

  return <PageShell><main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-widest text-primary">Control center</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Admin workspace</h1><p className="mt-2 text-muted-foreground">Operate the marketplace from one secure, live data workspace.</p></div><Button asChild variant="outline"><Link href="/">View site</Link></Button></header>
    {message && <p role="status" className="rounded-lg border bg-muted p-3 text-sm">{message}</p>}
    <nav className="flex flex-wrap gap-2 border-b pb-3">{nav.map((item) => <Button key={item} size="sm" variant={tab === item ? "default" : "ghost"} onClick={() => setTab(item)}>{item[0].toUpperCase() + item.slice(1)}</Button>)}</nav>
    {tab === "overview" && <><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(overview || {}).map(([key, value]) => <Metric key={key} label={key} value={value} />)}</div><div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Operating checklist</CardTitle></CardHeader><CardContent className="flex flex-col gap-3 text-sm"><p>Review applications and keep statuses current.</p><p>Publish jobs only with a verified company relationship.</p><p>Archive outdated records instead of removing audit history.</p></CardContent></Card><Card><CardHeader><CardTitle>Recent jobs</CardTitle></CardHeader><CardContent>{data.jobs.slice(0, 6).map((item) => <Row key={item.id}><span>{item.title}</span><span className="text-sm text-muted-foreground">{item.status}</span></Row>)}</CardContent></Card></div></>}
    {tab === "companies" && <div className="grid gap-6 lg:grid-cols-[360px_1fr]"><Card><CardHeader><CardTitle>Publish company</CardTitle></CardHeader><CardContent><form onSubmit={addCompany} className="flex flex-col gap-4"><Field required label="Company name" value={company.name} onChange={(value) => setCompany({ ...company, name: value })} /><Field label="Logo URL" value={company.logo} onChange={(value) => setCompany({ ...company, logo: value })} /><Field label="Website" value={company.website} onChange={(value) => setCompany({ ...company, website: value })} /><Field textarea label="Description" value={company.description} onChange={(value) => setCompany({ ...company, description: value })} /><Button disabled={busy}>Publish company</Button></form></CardContent></Card><Card><CardHeader><CardTitle>Company directory</CardTitle></CardHeader><CardContent>{data.companies.map((item) => <Row key={item.id}><div><p className="font-semibold">{item.name}</p><p className="text-sm text-muted-foreground">{item.website || "No website"}</p></div><Button size="sm" variant="outline" onClick={() => archive(`/admin/companies/${item.id}`, "Company archived")}>Archive</Button></Row>)}</CardContent></Card></div>}
    {tab === "jobs" && <div className="grid gap-6 lg:grid-cols-[360px_1fr]"><Card><CardHeader><CardTitle>Publish job</CardTitle></CardHeader><CardContent><form onSubmit={addJob} className="flex flex-col gap-4"><Field required label="Title" value={job.title} onChange={(value) => setJob({ ...job, title: value })} /><label className="flex flex-col gap-1 text-sm font-medium">Company<select required value={job.companyId} onChange={(event) => setJob({ ...job, companyId: event.target.value })} className="min-h-10 rounded-md border bg-background px-3"><option value="">Select company</option>{data.companies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><Field required label="Location" value={job.location} onChange={(value) => setJob({ ...job, location: value })} /><Field label="Salary" value={job.salary} onChange={(value) => setJob({ ...job, salary: value })} /><Field textarea required label="Description" value={job.description} onChange={(value) => setJob({ ...job, description: value })} /><Button disabled={busy}>Publish job</Button></form></CardContent></Card><Card><CardHeader><CardTitle>Live job board ({activeJobs.length})</CardTitle></CardHeader><CardContent>{data.jobs.map((item) => <Row key={item.id}><div><p className="font-semibold">{item.title}</p><p className="text-sm text-muted-foreground">{companyName(item.companyId)} · {item.location}</p></div>{item.status !== "archived" && <Button size="sm" variant="outline" onClick={() => archive(`/admin/jobs/${item.id}`, "Job archived")}>Archive</Button>}</Row>)}</CardContent></Card></div>}
    {tab === "applications" && <Card><CardHeader><CardTitle>Application pipeline</CardTitle></CardHeader><CardContent>{data.applications.map((item) => <Row key={item.id}><div><p className="font-semibold">{item.jobTitle || item.jobId}</p><p className="text-sm text-muted-foreground">Applicant: {item.userName || item.userId}</p></div><select value={item.status || "pending"} onChange={(event) => update(`/admin/applications/${item.id}`, { status: event.target.value }, "Application updated")} className="rounded-md border bg-background px-3 py-2 text-sm"><option>pending</option><option>reviewing</option><option>shortlisted</option><option>rejected</option><option>hired</option></select></Row>)}</CardContent></Card>}
    {tab === "users" && <Card><CardHeader><CardTitle>User access and roles</CardTitle></CardHeader><CardContent>{data.users.map((item) => <Row key={item.id}><div><p className="font-semibold">{item.name || item.email}</p><p className="text-sm text-muted-foreground">{item.email}</p></div><div className="flex gap-2"><select value={item.role || "seeker"} onChange={(event) => update(`/admin/users/${item.id}`, { role: event.target.value }, "User role updated")} className="rounded-md border bg-background px-3 py-2 text-sm"><option>seeker</option><option>employer</option><option>admin</option></select><Button size="sm" variant="outline" onClick={() => update(`/admin/users/${item.id}`, { status: item.status === "suspended" ? "active" : "suspended" }, "User status updated")}>{item.status === "suspended" ? "Activate" : "Suspend"}</Button></div></Row>)}</CardContent></Card>}
  </main></PageShell>;
}
