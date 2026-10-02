import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useJobs } from "@/hooks/useJobsData.js";
import { Button } from "@/components/ui/button";
import { Plus, BriefcaseBusiness, ExternalLink, FileCheck2, ShieldQuestion } from "lucide-react";
import { formatDate } from "@/utils/helpers.js";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { user } = useAuth();
  const allJobs = useJobs();

  if (!user || user.role !== "recruiter") {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Employer access required</h1>
          <p className="mt-2 text-muted-foreground">Sign in with an employer account to access this demo dashboard.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create employer account</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const myJobs = allJobs.filter((j) => j.postedBy === user.id);
  const stats = [
    { label: "Browser-only listings", value: myJobs.length, icon: BriefcaseBusiness },
    { label: "Application URLs added", value: myJobs.filter((j) => j.applicationUrl).length, icon: ExternalLink },
    { label: "Source URLs added", value: myJobs.filter((j) => j.sourceUrl).length, icon: FileCheck2 },
    { label: "Unverified listings", value: myJobs.filter((j) => j.verificationStatus !== "verified").length, icon: ShieldQuestion },
  ];

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 text-muted-foreground">Manage illustrative listings in this browser. They are not published to a shared site.</p>
          </div>
          <Link href="/post-opportunity"><Button size="lg" className="bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Post an opportunity</Button></Link>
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
          <h2 className="text-xl font-bold mb-5">Your opportunities</h2>
          {myJobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-muted grid place-items-center">
                <BriefcaseBusiness className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 font-semibold">No opportunities added yet</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">Add a role with its official application URL. In this demo it will only be saved in this browser.</p>
              <Link href="/post-opportunity"><Button className="mt-5 bg-primary text-primary-foreground gap-2"><Plus className="h-4 w-4" /> Add an opportunity</Button></Link>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Opportunity</th>
                    <th className="px-5 py-3 font-medium">Location · work mode</th>
                    <th className="px-5 py-3 font-medium">Deadline</th>
                    <th className="px-5 py-3 font-medium">Application link</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {myJobs.map((j) => {
                    return (
                      <tr key={j.id} className="hover-elevate">
                        <td className="px-5 py-4">
                          <Link href={`/jobs/${j.id}`} className="font-medium hover:text-primary">{j.title}</Link>
                          <p className="text-xs text-muted-foreground">{j.company}</p>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground">{j.location} · {j.workMode}</td>
                        <td className="px-5 py-4 text-muted-foreground">{j.deadline ? formatDate(j.deadline) : "Not specified"}</td>
                        <td className="px-5 py-4 text-muted-foreground">{j.applicationUrl ? "Added" : "Not added"}</td>
                        <td className="px-5 py-4"><Badge variant="outline">Browser only · unverified</Badge></td>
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
