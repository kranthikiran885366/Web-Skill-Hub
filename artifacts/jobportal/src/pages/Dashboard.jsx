import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useJobs } from "@/hooks/useJobsData.js";
import { listApplicationsForJob } from "@/services/applicationService.js";
import { Button } from "@/components/ui/button";
import { Plus, Briefcase, Users, Eye, TrendingUp } from "lucide-react";
import { formatDate } from "@/utils/helpers.js";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { user } = useAuth();
  const allJobs = useJobs();

  if (!user || user.role !== "recruiter") {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Recruiter access only</h1>
          <p className="mt-2 text-muted-foreground">Sign in with a recruiter account to access the dashboard.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create recruiter account</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const myJobs = allJobs.filter((j) => j.postedBy === user.id);
  const totalApplicants = myJobs.reduce((acc, j) => acc + listApplicationsForJob(j.id).length, 0);

  const stats = [
    { label: "Active jobs", value: myJobs.length, icon: Briefcase },
    { label: "Total applicants", value: totalApplicants, icon: Users },
    { label: "Profile views", value: Math.max(myJobs.length * 18, 0), icon: Eye },
    { label: "Open rate", value: "62%", icon: TrendingUp },
  ];

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 text-muted-foreground">Here's how your job postings are performing.</p>
          </div>
          <Link href="/post-job"><Button size="lg" className="bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Post a new job</Button></Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-xl font-bold mb-5">Your job postings</h2>
          {myJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-muted grid place-items-center">
                <Briefcase className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">No jobs posted yet</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">Post your first job and start receiving applications within minutes.</p>
              <Link href="/post-job"><Button className="mt-5 bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Post your first job</Button></Link>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Job title</th>
                    <th className="px-5 py-3 font-medium">Location</th>
                    <th className="px-5 py-3 font-medium">Posted</th>
                    <th className="px-5 py-3 font-medium">Applicants</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {myJobs.map((j) => {
                    const applicants = listApplicationsForJob(j.id).length;
                    return (
                      <tr key={j.id} className="hover-elevate">
                        <td className="px-5 py-4">
                          <Link href={`/jobs/${j.id}`} className="font-medium hover:text-primary">{j.title}</Link>
                          <p className="text-xs text-muted-foreground">{j.company}</p>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground">{j.location} · {j.workMode}</td>
                        <td className="px-5 py-4 text-muted-foreground">{formatDate(j.postedAt)}</td>
                        <td className="px-5 py-4 font-medium">{applicants}</td>
                        <td className="px-5 py-4"><Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Active</Badge></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
