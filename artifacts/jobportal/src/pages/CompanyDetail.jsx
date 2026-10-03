import { Link, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import SeoHead from "@/components/common/SeoHead.jsx";
import { useJobs } from "@/hooks/useJobsData.js";
import { useCompanies } from "@/hooks/useCompanies.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Star, MapPin, Building2, Users, BookOpen, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CompanyDetail() {
  const [, params] = useRoute("/companies/:id");
  const companies = useCompanies();
  const company = companies.find((c) => c.id === params?.id || c.slug === params?.id);
  const culture = Array.isArray(company?.culture) ? company.culture : [];
  const allJobs = useJobs();

  if (!company) {
    return (
      <PageShell>
        <SeoHead title="Company not found" description="This LaunchGrid company profile is unavailable." path={`/companies/${params?.id || ""}`} noIndex />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Company not found</h1>
          <Link href="/companies"><Button className="mt-6">Browse companies</Button></Link>
        </div>
      </PageShell>
    );
  }

  const openings = allJobs.filter((j) => j.companyId === company.id);

  return (
    <PageShell>
      <SeoHead
        title={`${company.name} jobs and company profile`}
        description={`${company.name}${company.industry ? `, ${company.industry}` : ""}: company details, locations and related jobs or internships on LaunchGrid.`}
        path={`/companies/${encodeURIComponent(company.id)}`}
      />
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
                <span className="inline-flex items-center gap-1.5">{company.industry}</span>
                <span className="inline-flex items-center gap-1.5"><Building2 className="h-4 w-4" /> {company.headquarters}</span>
                <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {company.size}</span>
                <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {openings.length} illustrative listings</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold">About {company.name}</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">{company.description || company.about || "Company information has not been added yet."}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Sample opportunities ({openings.length})</h2>
            <div className="mt-4 grid gap-4">
              {openings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No sample opportunities are listed for this company.
                </div>
              ) : (
                openings.map((j) => <JobCard key={j.id} job={j} compact />)
              )}
            </div>
          </section>
        </div>

        <aside>
          <div className="rounded-xl border border-border bg-card p-5 sticky top-20">
            <h3 className="font-semibold">Company information</h3>
            <ul className="mt-4 space-y-2.5">
              {culture.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-border space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Focus</span>
                <span className="font-medium">{company.industry}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Team</span>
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
