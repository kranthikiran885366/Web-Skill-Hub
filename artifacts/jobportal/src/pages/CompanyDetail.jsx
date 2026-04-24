import { Link, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { companies } from "@/data/companies.js";
import { useJobs } from "@/hooks/useJobsData.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Star, MapPin, Building2, Users, Briefcase, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CompanyDetail() {
  const [, params] = useRoute("/companies/:id");
  const company = companies.find((c) => c.id === params?.id);
  const allJobs = useJobs();

  if (!company) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Company not found</h1>
          <Link href="/companies"><Button className="mt-6">Browse all companies</Button></Link>
        </div>
      </PageShell>
    );
  }

  const openings = allJobs.filter((j) => j.companyId === company.id);

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
          <Link href="/companies" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1.5 mb-5">
            <ArrowLeft className="h-4 w-4" /> All companies
          </Link>
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <CompanyLogo company={company} size="xl" />
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">{company.name}</h1>
              <p className="mt-1 text-muted-foreground">{company.industry}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-500 text-amber-500" /> {company.rating} rating</span>
                <span className="inline-flex items-center gap-1.5"><Building2 className="h-4 w-4" /> {company.headquarters}</span>
                <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {company.size} employees</span>
                <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {openings.length} open jobs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold">About {company.name}</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">{company.about}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Open positions ({openings.length})</h2>
            <div className="mt-4 grid gap-4">
              {openings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No open positions right now. Check back soon.
                </div>
              ) : (
                openings.map((j) => <JobCard key={j.id} job={j} compact />)
              )}
            </div>
          </section>
        </div>

        <aside>
          <div className="rounded-xl border border-border bg-card p-5 sticky top-20">
            <h3 className="font-semibold">Culture & values</h3>
            <ul className="mt-4 space-y-2.5">
              {company.culture.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-border space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Industry</span>
                <span className="font-medium">{company.industry}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Company size</span>
                <span className="font-medium">{company.size}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Headquarters</span>
                <span className="font-medium inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{company.headquarters}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
