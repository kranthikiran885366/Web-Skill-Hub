import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity,
  Building2,
  BriefcaseBusiness,
  CheckCircle2,
  FileCheck2,
  FileWarning,
  PanelsTopLeft,
  Paperclip,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { getAuthToken } from "@/services/authService.js";
import AdminSiteContent from "@/pages/AdminSiteContent.jsx";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const emptyCompany = { name: "", logo: "", website: "", industry: "", size: "", headquarters: "", description: "", culture: "" };
const emptyJob = {
  title: "",
  companyId: "",
  location: "",
  type: "Full-time",
  workMode: "",
  level: "",
  category: "",
  skills: "",
  requirements: "",
  description: "",
  experienceMin: "",
  experienceMax: "",
  graduationYears: "",
  degreeBranch: "",
  cgpaBacklogs: "",
  attachments: [],
  status: "published",
  applicationUrl: "",
  sourceUrl: "",
  deadline: "",
  compensationLabel: "",
};

const tabs = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "jobs", label: "Jobs", icon: BriefcaseBusiness },
  { id: "applications", label: "Applications", icon: FileCheck2 },
  { id: "users", label: "Users", icon: Users },
  { id: "reports", label: "Reports", icon: FileWarning },
  { id: "activity", label: "Activity", icon: ShieldCheck },
  { id: "content", label: "Site content", icon: PanelsTopLeft },
];

const selectClassName = "h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const inputClassName = "h-10 min-w-0 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

async function api(path, options = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || data?.message || "Request failed");
  return data;
}

async function uploadJobAttachment(jobId, file) {
  const token = getAuthToken();
  const response = await fetch(`${API_URL}/admin/jobs/${jobId}/attachments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": file.type || "application/pdf",
      "X-File-Name": encodeURIComponent(file.name),
    },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || "Attachment upload failed");
  return data.attachment;
}

function filterRecords(records, query, status) {
  const normalizedQuery = query.trim().toLowerCase();
  return records.filter((record) => {
    const matchesQuery = !normalizedQuery || Object.values(record)
      .filter((value) => typeof value === "string" || typeof value === "number")
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesStatus = status === "all" || String(record.status || "active") === status;
    return matchesQuery && matchesStatus;
  });
}

function Field({ label, value, onChange, type = "text", required = false, multiline = false, rows = 3 }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
      <span>{label}</span>
      {multiline ? (
        <textarea
          required={required}
          rows={rows}
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-24 w-full min-w-0 resize-y rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      ) : (
        <input
          required={required}
          type={type}
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          className={inputClassName}
        />
      )}
    </label>
  );
}

function Metric({ label, value, icon: Icon }) {
  return (
    <Card className="min-w-0">
      <CardContent className="flex min-h-24 items-center justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{value ?? 0}</p>
        </div>
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
      </CardContent>
    </Card>
  );
}

function EmptyState({ children }) {
  return <p className="rounded-md border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;
}

function SectionToolbar({ query, setQuery, status, setStatus, statusOptions, count }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative min-w-0 flex-1">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search this section"
          aria-label="Search this section"
          className={`${inputClassName} pl-9`}
        />
      </label>
      {statusOptions.length > 0 && (
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className={selectClassName}>
          <option value="all">All statuses</option>
          {statusOptions.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}
        </select>
      )}
      <span className="shrink-0 text-sm text-muted-foreground">{count} shown</span>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState({ users: [], companies: [], jobs: [], applications: [] });
  const [overview, setOverview] = useState({});
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [company, setCompany] = useState(emptyCompany);
  const [job, setJob] = useState(emptyJob);
  const [attachmentFiles, setAttachmentFiles] = useState([]);
  const [editingCompany, setEditingCompany] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [working, setWorking] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let current = true;
    setLoadingData(true);

    async function loadData() {
      try {
        const requests = [api("/admin/overview"), api("/admin/data")];
        if (tab === "reports") requests.push(api("/admin/reports?limit=100"));
        if (tab === "activity") requests.push(api("/admin/audit-logs?limit=100"));
        const results = await Promise.all(requests);
        if (!current) return;
        setOverview(results[0]);
        setData(results[1]);
        if (tab === "reports") setReports(results[2].reports || []);
        if (tab === "activity") setLogs(results[2].logs || []);
        setMessage("");
      } catch (error) {
        if (current) setMessage(error.message || "Unable to load admin data.");
      } finally {
        if (current) {
          setLoadingData(false);
          setRefreshing(false);
        }
      }
    }

    loadData();
    return () => { current = false; };
  }, [isAdmin, tab, reloadKey]);

  const activeJobs = useMemo(() => data.jobs.filter((item) => item.status !== "archived"), [data.jobs]);
  const visibleCompanies = useMemo(() => filterRecords(data.companies, query, statusFilter), [data.companies, query, statusFilter]);
  const visibleJobs = useMemo(() => filterRecords(data.jobs, query, statusFilter), [data.jobs, query, statusFilter]);
  const visibleApplications = useMemo(() => filterRecords(data.applications, query, statusFilter), [data.applications, query, statusFilter]);
  const visibleUsers = useMemo(() => filterRecords(data.users, query, statusFilter), [data.users, query, statusFilter]);
  const visibleReports = useMemo(() => filterRecords(reports, query, statusFilter), [reports, query, statusFilter]);
  const visibleLogs = useMemo(() => filterRecords(logs, query, "all"), [logs, query]);

  async function runAction(action, successMessage) {
    setWorking(true);
    try {
      await action();
      setMessage(successMessage);
      setReloadKey((value) => value + 1);
      return true;
    } catch (error) {
      setMessage(error.message || "The action could not be completed.");
      return false;
    } finally {
      setWorking(false);
    }
  }

  function handleRefresh() {
    setRefreshing(true);
    setReloadKey((value) => value + 1);
  }

  async function submitCompany(event) {
    event.preventDefault();
    const editing = Boolean(editingCompany);
    const path = editing ? `/admin/companies/${editingCompany}` : "/admin/companies";
    const payload = { ...company, culture: company.culture.split("\n").map((item) => item.trim()).filter(Boolean) };
    const saved = await runAction(
      () => api(path, { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) }),
      editing ? "Company updated." : "Company published.",
    );
    if (saved) {
      setCompany(emptyCompany);
      setEditingCompany(null);
    }
  }

  async function submitJob(event) {
    event.preventDefault();
    const editing = Boolean(editingJob);
    const payload = {
      ...job,
      skills: job.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      requirements: job.requirements.split("\n").map((requirement) => requirement.trim()).filter(Boolean),
      experience: job.experienceMin === "" && job.experienceMax === ""
        ? null
        : { min: Number(job.experienceMin || 0), max: Number(job.experienceMax || job.experienceMin || 0) },
      graduationYears: job.graduationYears.split(",").map((year) => year.trim()).filter(Boolean).map(Number),
      deadline: job.deadline || undefined,
    };
    const path = editing ? `/admin/jobs/${editingJob}` : "/admin/jobs";
    let savedJobId = editingJob;
    const saved = await runAction(
      async () => {
        const result = await api(path, { method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) });
        savedJobId = result.job.id;
      },
      editing ? "Job updated." : "Job published.",
    );
    if (saved) {
      let uploadError = "";
      for (const file of attachmentFiles) {
        try {
          await uploadJobAttachment(savedJobId, file);
        } catch (error) {
          uploadError = error.message || "PDF attachment upload failed";
          break;
        }
      }
      setJob(emptyJob);
      setEditingJob(null);
      setAttachmentFiles([]);
      setReloadKey((value) => value + 1);
      if (uploadError) setMessage(`Job saved, but a PDF could not be uploaded: ${uploadError}`);
    }
  }

  function beginEditJob(item) {
    setEditingJob(item.id);
    setJob({
      ...emptyJob,
      ...item,
      skills: Array.isArray(item.skills) ? item.skills.join(", ") : item.skills || "",
      requirements: Array.isArray(item.requirements) ? item.requirements.join("\n") : item.requirements || "",
      experienceMin: item.experience?.min == null ? "" : String(item.experience.min),
      experienceMax: item.experience?.max == null ? "" : String(item.experience.max),
      graduationYears: Array.isArray(item.graduationYears) ? item.graduationYears.join(", ") : "",
      degreeBranch: item.degreeBranch || "",
      cgpaBacklogs: item.cgpaBacklogs || "",
      deadline: item.deadline ? new Date(item.deadline).toISOString().slice(0, 10) : "",
    });
    setAttachmentFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeJobAttachment(jobId, attachmentId) {
    const removed = await runAction(
      () => api(`/admin/jobs/${jobId}/attachments/${attachmentId}`, { method: "DELETE" }),
      "Job attachment removed.",
    );
    if (removed) {
      setJob((current) => ({
        ...current,
        attachments: current.attachments.filter((attachment) => attachment.id !== attachmentId),
      }));
    }
  }

  const statusOptions = {
    companies: ["active", "archived"],
    jobs: ["pending_review", "published", "draft", "archived", "expired"],
    applications: ["pending", "reviewing", "shortlisted", "rejected", "hired"],
    users: ["active", "suspended"],
    reports: ["reported", "under_review", "resolved", "rejected"],
  }[tab] || [];

  if (authLoading) {
    return <PageShell><div className="grid min-h-[50vh] place-items-center px-4 text-sm text-muted-foreground" role="status">Checking administrator access…</div></PageShell>;
  }

  if (!isAdmin) {
    return (
      <PageShell>
        <div className="mx-auto grid min-h-[55vh] max-w-xl place-items-center px-4 py-12 text-center">
          <div>
            <h1 className="text-2xl font-bold">Admin access required</h1>
            <p className="mt-2 text-muted-foreground">Sign in with an administrator account to open the workspace.</p>
            <Button className="mt-6" onClick={() => setLocation("/admin/login?next=%2Fadmin")}>Admin sign in</Button>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <main className="mx-auto flex min-h-[calc(100vh-9rem)] w-full max-w-screen-2xl min-w-0 flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="flex min-w-0 flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Control center</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Admin workspace</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Manage platform content, access, applications, and reports.</p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">
            <Button variant="outline" onClick={handleRefresh} disabled={refreshing || working}>
              <RefreshCw aria-hidden="true" className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button asChild variant="outline"><Link href="/">View site</Link></Button>
          </div>
        </header>

        {message && <p role="status" aria-live="polite" className="rounded-md border bg-muted px-4 py-3 text-sm">{message}</p>}

        <nav aria-label="Admin sections" className="-mx-4 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max min-w-full gap-1 pb-2" role="tablist">
            {tabs.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                size="sm"
                variant={tab === id ? "default" : "ghost"}
                className="shrink-0 gap-2"
                onClick={() => { setTab(id); setQuery(""); setStatusFilter("all"); }}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />{label}
              </Button>
            ))}
          </div>
        </nav>

        {loadingData ? (
          <div className="grid min-h-64 place-items-center rounded-md border text-sm text-muted-foreground" role="status">Loading admin data…</div>
        ) : (
          <div className="min-w-0 space-y-5">
            {tab === "overview" && (
              <section aria-label="Platform overview" className="space-y-5">
                <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <Metric label="Users" value={overview.users} icon={Users} />
                  <Metric label="Companies" value={overview.companies} icon={Building2} />
                  <Metric label="Jobs" value={overview.jobs} icon={BriefcaseBusiness} />
                  <Metric label="Applications" value={overview.applications} icon={FileCheck2} />
                </div>
                <Card className="min-w-0">
                  <CardHeader className="flex flex-row items-center justify-between gap-3">
                    <CardTitle className="text-base sm:text-lg">Recent jobs</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setTab("jobs")}>Manage jobs</Button>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {data.jobs.slice(0, 8).length === 0 ? <EmptyState>No jobs have been added yet.</EmptyState> : data.jobs.slice(0, 8).map((item) => (
                      <div key={item.id} className="flex min-w-0 flex-col gap-1 border-b py-2 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <span className="min-w-0 break-words text-sm font-medium">{item.title || "Untitled job"}</span>
                        <span className="shrink-0 text-xs capitalize text-muted-foreground">{item.status || "unknown"}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </section>
            )}

            {tab === "companies" && (
              <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
                <Card className="min-w-0">
                  <CardHeader><CardTitle className="text-base sm:text-lg">{editingCompany ? "Edit company" : "Add company"}</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={submitCompany} className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                      <Field label="Company name" required value={company.name} onChange={(value) => setCompany({ ...company, name: value })} />
                      <Field label="Logo URL" type="url" value={company.logo} onChange={(value) => setCompany({ ...company, logo: value })} />
                      <Field label="Website" type="url" value={company.website} onChange={(value) => setCompany({ ...company, website: value })} />
                      <Field label="Industry" value={company.industry} onChange={(value) => setCompany({ ...company, industry: value })} />
                      <Field label="Company size" value={company.size} onChange={(value) => setCompany({ ...company, size: value })} />
                      <Field label="Headquarters" value={company.headquarters} onChange={(value) => setCompany({ ...company, headquarters: value })} />
                      <div className="sm:col-span-2 xl:col-span-1"><Field label="Description" multiline value={company.description} onChange={(value) => setCompany({ ...company, description: value })} /></div>
                      <div className="sm:col-span-2 xl:col-span-1"><Field label="Culture highlights (one per line)" multiline value={company.culture} onChange={(value) => setCompany({ ...company, culture: value })} /></div>
                      <div className="flex items-center gap-3 rounded-md border p-3 sm:col-span-2 xl:col-span-1">
                        <CompanyLogo company={{ name: company.name || "Company logo preview", logo: company.logo }} size="md" />
                        <span className="text-sm text-muted-foreground">Logo preview</span>
                      </div>
                      <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-1">
                        <Button type="submit" disabled={working}>{editingCompany ? "Save company" : "Publish company"}</Button>
                        {editingCompany && <Button type="button" variant="outline" onClick={() => { setEditingCompany(null); setCompany(emptyCompany); }}>Cancel</Button>}
                      </div>
                    </form>
                  </CardContent>
                </Card>
                <Card className="min-w-0">
                  <CardHeader><CardTitle className="text-base sm:text-lg">Companies ({visibleCompanies.length})</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <SectionToolbar query={query} setQuery={setQuery} status={statusFilter} setStatus={setStatusFilter} statusOptions={statusOptions} count={visibleCompanies.length} />
                    {visibleCompanies.length === 0 ? <EmptyState>No companies match this search.</EmptyState> : (
                      <div className="grid min-w-0 gap-3 md:grid-cols-2 2xl:grid-cols-3">
                        {visibleCompanies.map((item) => (
                          <article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-md border p-3 sm:p-4">
                            <div className="flex min-w-0 items-center justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-3">
                                <CompanyLogo company={item} size="sm" />
                                <div className="min-w-0">
                                  <h3 className="break-words font-semibold">{item.name}</h3>
                                  <p className="truncate text-sm text-muted-foreground">{item.industry || item.website || "Company profile"}</p>
                                </div>
                              </div>
                              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${item.status === "archived" ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>
                                {item.status || "active"}
                              </span>
                            </div>
                            {item.description && <p className="line-clamp-3 break-words text-sm text-muted-foreground">{item.description}</p>}
                            <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                              <Button size="sm" variant="outline" disabled={working} onClick={() => { setEditingCompany(item.id); setCompany({ ...emptyCompany, ...item, culture: Array.isArray(item.culture) ? item.culture.join("\n") : item.culture || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Button>
                              {item.status === "archived" ? (
                                <Button size="sm" variant="outline" disabled={working} onClick={() => runAction(() => api(`/admin/companies/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: "active" }) }), "Company restored.")}>Restore</Button>
                              ) : (
                                <Button size="sm" variant="ghost" disabled={working} onClick={() => runAction(() => api(`/admin/companies/${item.id}`, { method: "DELETE" }), "Company archived.")}>Archive</Button>
                              )}
                              <Button size="sm" variant="destructive" disabled={working} onClick={() => {
                                if (window.confirm(`Permanently delete ${item.name}? Companies with linked jobs cannot be deleted.`)) {
                                  void runAction(() => api(`/admin/companies/${item.id}/permanent`, { method: "DELETE" }), "Company permanently deleted.");
                                }
                              }}>Delete</Button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>
            )}

            {tab === "jobs" && (
              <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
                <Card className="min-w-0">
                  <CardHeader><CardTitle className="text-base sm:text-lg">{editingJob ? "Edit job" : "Publish job"}</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={submitJob} className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                      <Field label="Job title" required value={job.title} onChange={(value) => setJob({ ...job, title: value })} />
                      <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium"><span>Company</span><select required value={job.companyId} onChange={(event) => setJob({ ...job, companyId: event.target.value })} className={selectClassName}><option value="">Select company</option>{data.companies.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                      {editingJob && <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium"><span>Review status</span><select value={job.status || "pending_review"} onChange={(event) => setJob({ ...job, status: event.target.value })} className={selectClassName}><option value="pending_review">Pending review</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option><option value="expired">Expired</option></select></label>}
                      <Field label="Location" value={job.location} onChange={(value) => setJob({ ...job, location: value })} />
                      <Field label="Job type" value={job.type} onChange={(value) => setJob({ ...job, type: value })} />
                      <Field label="Work mode" value={job.workMode} onChange={(value) => setJob({ ...job, workMode: value })} />
                      <Field label="Level" value={job.level} onChange={(value) => setJob({ ...job, level: value })} />
                      <Field label="Category" value={job.category} onChange={(value) => setJob({ ...job, category: value })} />
                      <Field label="Minimum experience (years)" type="number" value={job.experienceMin} onChange={(value) => setJob({ ...job, experienceMin: value })} />
                      <Field label="Maximum experience (years)" type="number" value={job.experienceMax} onChange={(value) => setJob({ ...job, experienceMax: value })} />
                      <Field label="Graduation batch years (comma-separated)" value={job.graduationYears} onChange={(value) => setJob({ ...job, graduationYears: value })} />
                      <Field label="Eligible degree and branch" value={job.degreeBranch} onChange={(value) => setJob({ ...job, degreeBranch: value })} />
                      <Field label="CGPA and backlog criteria" value={job.cgpaBacklogs} onChange={(value) => setJob({ ...job, cgpaBacklogs: value })} />
                      <Field label="Skills (comma-separated)" value={job.skills} onChange={(value) => setJob({ ...job, skills: value })} />
                      <Field label="Compensation" value={job.compensationLabel} onChange={(value) => setJob({ ...job, compensationLabel: value })} />
                      <Field label="Application URL" type="url" value={job.applicationUrl} onChange={(value) => setJob({ ...job, applicationUrl: value })} />
                      <Field label="Source URL" type="url" value={job.sourceUrl} onChange={(value) => setJob({ ...job, sourceUrl: value })} />
                      <Field label="Application deadline" type="date" value={job.deadline} onChange={(value) => setJob({ ...job, deadline: value })} />
                      <div className="sm:col-span-2 xl:col-span-1"><Field label="Requirements (one per line)" multiline value={job.requirements} onChange={(value) => setJob({ ...job, requirements: value })} /></div>
                      <div className="sm:col-span-2 xl:col-span-1"><Field label="Description" multiline rows={5} value={job.description} onChange={(value) => setJob({ ...job, description: value })} /></div>
                      <div className="sm:col-span-2 xl:col-span-1 space-y-2">
                        <label className="flex flex-col gap-1.5 text-sm font-medium">
                          <span className="inline-flex items-center gap-2"><Paperclip aria-hidden="true" className="h-4 w-4" /> Job documents (PDF, up to 10 MB each)</span>
                          <input type="file" accept="application/pdf,.pdf" multiple onChange={(event) => setAttachmentFiles(Array.from(event.target.files || []))} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:font-medium" />
                        </label>
                        {attachmentFiles.length > 0 && <p className="text-xs text-muted-foreground">Selected: {attachmentFiles.map((file) => file.name).join(", ")}</p>}
                        {editingJob && job.attachments?.length > 0 && (
                          <ul className="space-y-1 rounded-md border p-2">
                            {job.attachments.map((attachment) => (
                              <li key={attachment.id} className="flex min-w-0 items-center justify-between gap-2 text-sm">
                                <span className="truncate">{attachment.name}</span>
                                <Button type="button" size="sm" variant="ghost" disabled={working} onClick={() => removeJobAttachment(editingJob, attachment.id)}><Trash2 className="mr-1 h-4 w-4" />Remove</Button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-1">
                        <Button type="submit" disabled={working}>{editingJob ? "Save job" : "Publish job"}</Button>
                        {editingJob && <Button type="button" variant="outline" onClick={() => { setEditingJob(null); setJob(emptyJob); }}>Cancel</Button>}
                      </div>
                    </form>
                  </CardContent>
                </Card>
                <Card className="min-w-0">
                  <CardHeader className="flex flex-row items-center justify-between gap-3">
                    <CardTitle className="text-base sm:text-lg">Job inventory ({activeJobs.length} active)</CardTitle>
                    <Button size="sm" variant="outline" disabled={working} onClick={() => runAction(
                      () => api("/admin/notifications/test-job-email", { method: "POST" }),
                      "Test job alert sent to your admin account email.",
                    )}>Test alert email</Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <SectionToolbar query={query} setQuery={setQuery} status={statusFilter} setStatus={setStatusFilter} statusOptions={statusOptions} count={visibleJobs.length} />
                    {visibleJobs.length === 0 ? <EmptyState>No jobs match these filters.</EmptyState> : (
                      <div className="space-y-3">
                        {visibleJobs.map((item) => (
                          <article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-md border p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="min-w-0">
                              <h3 className="break-words font-semibold">{item.title}</h3>
                              <p className="mt-1 break-words text-sm text-muted-foreground">{item.company || data.companies.find((companyItem) => companyItem.id === item.companyId)?.name || "Company unavailable"} · {item.location || "Location not set"}</p>
                              <p className="mt-1 text-xs capitalize text-muted-foreground">{item.status || "unknown"} · {item.verificationStatus || "unverified"}</p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                              <Button size="sm" variant="outline" disabled={working} onClick={() => beginEditJob(item)}>Edit</Button>
                              {item.status !== "archived" && item.verificationStatus !== "verified" && (
                                <Button size="sm" variant="outline" disabled={working || !item.applicationUrl || !item.sourceUrl} title={!item.applicationUrl || !item.sourceUrl ? "Add public application and source URLs before verifying" : "Verify job sources"} onClick={() => runAction(() => api(`/admin/jobs/${item.id}/verify`, { method: "POST" }), "Job sources verified.")}>Verify</Button>
                              )}
                              {item.status !== "archived" && <Button size="sm" variant="ghost" disabled={working} onClick={() => runAction(() => api(`/admin/jobs/${item.id}`, { method: "DELETE" }), "Job archived.")}>Archive</Button>}
                              <Button size="sm" variant="destructive" disabled={working} onClick={() => {
                                if (window.confirm(`Permanently delete "${item.title}" and its applications, reports, analytics, and PDF attachments? This cannot be undone.`)) {
                                  void runAction(() => api(`/admin/jobs/${item.id}/permanent`, { method: "DELETE" }), "Job and its dependent records permanently deleted.");
                                }
                              }}>Delete</Button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>
            )}

            {tab === "applications" && (
              <Card className="min-w-0">
                <CardHeader><CardTitle className="text-base sm:text-lg">Applications ({visibleApplications.length})</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <SectionToolbar query={query} setQuery={setQuery} status={statusFilter} setStatus={setStatusFilter} statusOptions={statusOptions} count={visibleApplications.length} />
                  {visibleApplications.length === 0 ? <EmptyState>No applications match these filters.</EmptyState> : (
                    <div className="space-y-3">
                      {visibleApplications.map((item) => (
                        <article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                          <div className="min-w-0">
                            <h3 className="break-words font-semibold">{item.jobTitle || item.jobId || "Application"}</h3>
                            <p className="mt-1 break-all text-sm text-muted-foreground">{item.userEmail || item.userId || "Applicant unavailable"}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Submitted {formatDate(item.createdAt)}</p>
                          </div>
                          <label className="flex shrink-0 items-center gap-2 text-sm">Status
                            <select value={item.status || "pending"} disabled={working} onChange={(event) => runAction(() => api(`/admin/applications/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: event.target.value }) }), "Application status updated.")} className={selectClassName}>
                              {["pending", "reviewing", "shortlisted", "rejected", "hired"].map((status) => <option key={status} value={status}>{status}</option>)}
                            </select>
                          </label>
                        </article>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {tab === "users" && (
              <Card className="min-w-0">
                <CardHeader><CardTitle className="text-base sm:text-lg">User access ({visibleUsers.length})</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <SectionToolbar query={query} setQuery={setQuery} status={statusFilter} setStatus={setStatusFilter} statusOptions={statusOptions} count={visibleUsers.length} />
                  {visibleUsers.length === 0 ? <EmptyState>No users match these filters.</EmptyState> : (
                    <div className="space-y-3">
                      {visibleUsers.map((item) => {
                        const isCurrentUser = item.email === user.email;
                        return (
                          <article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                            <div className="min-w-0">
                              <h3 className="break-words font-semibold">{item.name || item.email}</h3>
                              <p className="break-all text-sm text-muted-foreground">{item.email}</p>
                              <p className="mt-1 text-xs capitalize text-muted-foreground">{item.status || "active"}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <label className="sr-only" htmlFor={`role-${item.id}`}>Role for {item.email}</label>
                              <select id={`role-${item.id}`} value={item.role || "seeker"} disabled={working || isCurrentUser} title={isCurrentUser ? "You cannot change your own role" : "Change user role"} onChange={(event) => runAction(() => api(`/admin/users/${item.id}`, { method: "PATCH", body: JSON.stringify({ role: event.target.value }) }), "User role updated.")} className={selectClassName}>
                                {["seeker", "recruiter", "admin"].map((role) => <option key={role} value={role}>{role}</option>)}
                              </select>
                              <Button size="sm" variant={item.status === "suspended" ? "outline" : "ghost"} disabled={working || isCurrentUser} title={isCurrentUser ? "You cannot suspend your own account" : "Toggle user access"} onClick={() => {
                                const nextStatus = item.status === "suspended" ? "active" : "suspended";
                                runAction(() => api(`/admin/users/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) }), `User ${nextStatus === "active" ? "reactivated" : "suspended"}.`);
                              }}>{item.status === "suspended" ? "Reactivate" : "Suspend"}</Button>
                              <Button size="sm" variant="destructive" disabled={working || isCurrentUser} title={isCurrentUser ? "You cannot delete your own account" : "Permanently delete this account"} onClick={() => {
                                if (window.confirm(`Permanently delete ${item.name || item.email}? This cannot be undone. Users with owned jobs and the last active administrator cannot be deleted.`)) {
                                  void runAction(() => api(`/admin/users/${item.id}`, { method: "DELETE" }), "User account permanently deleted.");
                                }
                              }}>Delete</Button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {tab === "reports" && (
              <Card className="min-w-0">
                <CardHeader><CardTitle className="text-base sm:text-lg">Content reports ({visibleReports.length})</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <SectionToolbar query={query} setQuery={setQuery} status={statusFilter} setStatus={setStatusFilter} statusOptions={statusOptions} count={visibleReports.length} />
                  {visibleReports.length === 0 ? <EmptyState>No reports match these filters.</EmptyState> : (
                    <div className="space-y-3">
                      {visibleReports.map((item) => (
                        <article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-md border p-3 sm:p-4 xl:flex-row xl:items-start xl:justify-between">
                          <div className="min-w-0 space-y-1">
                            <h3 className="break-words font-semibold">{item.reason || "Reported content"}</h3>
                            <p className="text-sm text-muted-foreground">{item.resource || "Resource"} · {item.resourceId || "ID unavailable"}</p>
                            {item.details && <p className="break-words text-sm">{item.details}</p>}
                            <p className="text-xs text-muted-foreground">Received {formatDate(item.createdAt)}</p>
                          </div>
                          <label className="flex shrink-0 items-center gap-2 text-sm">Review status
                            <select value={item.status || "reported"} disabled={working} onChange={(event) => runAction(() => api(`/admin/reports/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: event.target.value }) }), "Report status updated.")} className={selectClassName}>
                              {["reported", "under_review", "resolved", "rejected"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                            </select>
                          </label>
                        </article>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {tab === "activity" && (
              <Card className="min-w-0">
                <CardHeader><CardTitle className="text-base sm:text-lg">Audit activity ({visibleLogs.length})</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <SectionToolbar query={query} setQuery={setQuery} status="all" setStatus={setStatusFilter} statusOptions={[]} count={visibleLogs.length} />
                  {visibleLogs.length === 0 ? <EmptyState>No audit events match this search.</EmptyState> : (
                    <ol className="divide-y">
                      {visibleLogs.map((item) => (
                        <li key={item.id} className="grid min-w-0 gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-4">
                          <div className="min-w-0">
                            <p className="break-words text-sm font-medium">{String(item.action || "Activity").replaceAll("_", " ")}</p>
                            <p className="break-all text-xs text-muted-foreground">{item.resource || "resource"} · {item.resourceId || "ID unavailable"}</p>
                          </div>
                          <time className="text-xs text-muted-foreground">{formatDate(item.timestamp)}</time>
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              </Card>
            )}

            {tab === "content" && <AdminSiteContent />}
          </div>
        )}
      </main>
    </PageShell>
  );
}