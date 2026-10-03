import { useEffect, useState } from "react";
import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { getAuthToken } from "@/services/authService.js";
import { Button } from "@/components/ui/button";
import { Plus, BriefcaseBusiness, Clock, ExternalLink, FileCheck2, ShieldCheck } from "lucide-react";
import { formatDate } from "@/utils/helpers.js";
import { Badge } from "@/components/ui/badge";

const API_URL = import.meta.env.VITE_API_URL || "/api";

async function fetchRecruiterJobs() {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}/employer/jobs`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const { jobs } = await res.json().catch(() => ({}));
  return Array.isArray(jobs) ? jobs : [];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "recruiter") { setLoading(false); return; }
    fetchRecruiterJobs()
      .then(setJobs)
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || user.role !== "recruiter") {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Employer access required</h1>
          <p className="mt-2 text-muted-foreground">Sign in with an employer account to access the dashboard.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create employer account</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const visibleJobs = jobs.filter((j) => j.status !== "archived");
  const publishedJobs = jobs.filter((j) => j.status === "published");
  const pendingJobs = jobs.filter((j) => j.status === "pending_review");
  const stats = [
    { label: "Published listings", value: publishedJobs.length, icon: BriefcaseBusiness },
    { label: "Awaiting review", value: pendingJobs.length, icon: Clock },
    { label: "With application links", value: publishedJobs.filter((j) => j.applicationUrl).length, icon: ExternalLink },
    { label: "With source URLs", value: publishedJobs.filter((j) => j.sourceUrl).length, icon: FileCheck2 },
    { label: "Verified", value: publishedJobs.filter((j) => j.verificationStatus === "verified").length, icon: ShieldCheck },
  ];

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 text-muted-foreground">Manage your posted opportunities and track their status.</p>
          </div>
          <Link href="/post-opportunity"><Button size="lg" className="bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Post an opportunity</Button></Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold">{loading ? "—" : s.value}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-xl font-bold mb-5">Your opportunities</h2>
          {loading ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground text-sm">Loading…</div>
          ) : visibleJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-muted grid place-items-center">
                <BriefcaseBusiness className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">No opportunities posted yet</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">Post a role with its official application URL to make it discoverable on LaunchGrid.</p>
              <Link href="/post-opportunity"><Button className="mt-5 bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Post an opportunity</Button></Link>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Opportunity</th>
                    <th className="px-5 py-3 font-medium hidden md:table-cell">Location · mode</th>
                    <th className="px-5 py-3 font-medium hidden lg:table-cell">Deadline</th>
                    <th className="px-5 py-3 font-medium">Application link</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleJobs.map((j) => (
                    <tr key={j.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-4">
                        {j.status === "published"
                          ? <Link href={`/jobs/${j.id}`} className="font-medium hover:text-primary">{j.title}</Link>
                          : <span className="font-medium">{j.title}</span>}
                        <p className="text-xs text-muted-foreground">{j.company || "—"}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">{j.location || "—"} · {j.workMode || "—"}</td>
                      <td className="px-5 py-4 text-muted-foreground hidden lg:table-cell">{j.deadline ? formatDate(j.deadline) : "Not specified"}</td>
                      <td className="px-5 py-4 text-muted-foreground">{j.applicationUrl ? "Added" : "Not added"}</td>
                      <td className="px-5 py-4">
                        <Badge variant={j.status === "published" ? "default" : "outline"} className="capitalize">{j.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
