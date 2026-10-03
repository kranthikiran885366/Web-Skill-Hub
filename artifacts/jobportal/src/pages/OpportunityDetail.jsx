import { useMemo } from "react";
import { Link, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import SeoHead from "@/components/common/SeoHead.jsx";
import { useJobs } from "@/hooks/useJobsData.js";
import { useAuth } from "@/hooks/useAuth.js";
import { useSavedJobs } from "@/hooks/useJobsData.js";
import { useToast } from "@/hooks/use-toast";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { useCompanies } from "@/hooks/useCompanies.js";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, Bookmark, BookmarkCheck, BriefcaseBusiness, Building2, CheckCircle2, FileText,
  Clock, ExternalLink, Globe2, IndianRupee, MapPin, ShieldQuestion, Users,
} from "lucide-react";
import { formatDate } from "@/utils/helpers.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export default function OpportunityDetail() {
  const [, params] = useRoute("/jobs/:id");
  const id = params?.id;
  const jobs = useJobs();
  const companies = useCompanies();
  const job = useMemo(() => jobs.find((item) => item.id === id), [id, jobs]);
  const company = companies.find((item) => item.id === job?.companyId);
  const { user } = useAuth();
  const { isSaved, toggle } = useSavedJobs(user?.id);
  const { toast } = useToast();
  const saved = job ? isSaved(job.id) : false;
  const similar = job ? jobs.filter((item) => item.id !== job.id && item.category === job.category).slice(0, 3) : [];

  function saveOpportunity() {
    if (!user) {
      toast({ title: "Sign in required", description: "Create an account to save this opportunity." });
      return;
    }
    toggle(job.id);
    toast({ title: saved ? "Removed from saved" : "Opportunity saved" });
  }

  if (!job) {
    return (
      <PageShell>
        <SeoHead title="Opportunity not found" description="This LaunchGrid opportunity may have been removed or is no longer available." path={`/jobs/${id || ""}`} noIndex />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Opportunity not found</h1>
          <p className="mt-2 text-muted-foreground">This listing may have been removed or is no longer available.</p>
          <Link href="/jobs" className="inline-block mt-6">
            <Button>Browse opportunities</Button>
          </Link>
        </div>
      </PageShell>
    );
  }

  const applicationUrl = getSafeApplicationUrl(job.applicationUrl);
  const years = job.experience
    ? `${job.experience.min}–${job.experience.max} years`
    : "Not specified";

  return (
    <PageShell>
      <SeoHead
        title={`${job.title}${job.company ? ` at ${job.company}` : ""}`}
        description={`${job.title}${job.company ? ` at ${job.company}` : ""} in ${job.location || "India"}. Review experience, eligibility, compensation and the employer's application details on LaunchGrid.`}
        path={`/jobs/${job.id}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://web-skill-hub.mallela9384.workers.dev/" },
            { "@type": "ListItem", position: 2, name: "Jobs", item: "https://web-skill-hub.mallela9384.workers.dev/jobs" },
            { "@type": "ListItem", position: 3, name: job.title, item: `https://web-skill-hub.mallela9384.workers.dev/jobs/${encodeURIComponent(job.id)}` },
          ],
        }}
      />
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-6">
          <Link href="/jobs" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1.5 mb-5">
            <ArrowLeft className="h-4 w-4" /> Back to opportunities
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <CompanyLogo company={company} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize">{job.category.replace(/-/g, " ")}</Badge>
                  <Badge className="bg-primary/10 text-primary border-0">{job.type}</Badge>
                  <Badge variant="outline" className="gap-1">
                    <ShieldQuestion className="h-3 w-3" /> {job.verificationStatus === "verified" ? "Verified" : "Unverified"}
                  </Badge>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">{job.title}</h1>
                <p className="mt-1 text-muted-foreground">
                  {job.companyId ? (
                    <Link href={`/companies/${job.companyId}`} className="hover:text-primary font-medium text-foreground">
                      {job.company || company?.name || "Company not specified"}
                    </Link>
                  ) : <span className="font-medium text-foreground">{job.company || "Company not specified"}</span>}
                  {company && <span className="ml-2 text-sm">· {company.industry}</span>}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location} · {job.workMode}</span>
                  <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="h-4 w-4" /> {years}</span>
                  <span className="inline-flex items-center gap-1.5"><IndianRupee className="h-4 w-4" /> {job.compensationLabel || "Not specified"}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> Posted {job.postedAt ? formatDate(job.postedAt) : "date not specified"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 md:flex-col md:items-stretch md:w-60">
              {applicationUrl ? (
                <Button asChild size="lg" className="md:w-full bg-primary text-primary-foreground hover:opacity-90">
                  <a href={applicationUrl} target="_blank" rel="noopener noreferrer">
                    Apply now <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              ) : (
                <Button size="lg" disabled className="md:w-full bg-primary text-primary-foreground">
                  Application link unavailable
                </Button>
              )}
              <div className="flex gap-2">
                <Button variant="outline" onClick={saveOpportunity} className="flex-1 gap-2">
                  {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? "Saved" : "Save"}
                </Button>
                <Button variant="outline" onClick={() => {
                  if (navigator.share) navigator.share({ title: job.title, url: window.location.href }).catch(() => {});
                  else navigator.clipboard?.writeText(window.location.href).then(() => toast({ title: "Link copied" }));
                }} className="flex-1 gap-2">
                  <ExternalLink className="h-4 w-4" /> Share
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center md:text-left mt-1">
                LaunchGrid does not accept applications. Apply only through the employer’s official page.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <article>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
              <TabsTrigger value="application">Application details</TabsTrigger>
              <TabsTrigger value="faq">About LaunchGrid</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-8">
              <section>
                <h2 className="text-lg font-semibold">Role overview</h2>
                <p className="mt-3 text-muted-foreground leading-relaxed">{job.description}</p>
              </section>
              <section>
                <h2 className="text-lg font-semibold">Related skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(Array.isArray(job.skills) ? job.skills : []).map((skill) => <Badge key={skill} variant="secondary" className="text-sm font-normal py-1.5 px-3">{skill}</Badge>)}
                </div>
              </section>
              <section>
                <h2 className="text-lg font-semibold">What to check before applying</h2>
                <ul className="mt-3 space-y-2">
                  {(Array.isArray(job.requirements) ? job.requirements : ["Eligibility information: Not specified"]).map((requirement) => (
                    <li key={requirement} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </TabsContent>

            <TabsContent value="eligibility" className="mt-6 space-y-5">
              <h2 className="text-lg font-semibold">Eligibility information</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <Detail label="Experience" value={years} icon={BriefcaseBusiness} />
                <Detail label="Graduation batch" value={Array.isArray(job.graduationYears) && job.graduationYears.length ? job.graduationYears.join(", ") : "Not specified"} icon={Users} />
                <Detail label="Degree and branch" value={job.degreeBranch || "Not specified"} icon={Building2} />
                <Detail label="CGPA and backlogs" value={job.cgpaBacklogs || "Not specified"} icon={CheckCircle2} />
                <Detail label="Location and work mode" value={`${job.location} · ${job.workMode}`} icon={MapPin} />
                <Detail label="Compensation" value={job.compensationLabel || "Not specified"} icon={IndianRupee} />
              </dl>
              <p className="text-sm text-muted-foreground">Eligibility details have not been independently verified. Confirm all requirements on the employer’s official listing.</p>
            </TabsContent>

            <TabsContent value="application" className="mt-6 space-y-5">
              <h2 className="text-lg font-semibold">Apply directly through the employer</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                LaunchGrid does not collect resumes or submit applications. When an official application link is available, you will leave LaunchGrid and continue on the employer’s site.
              </p>
              <div className="rounded-lg border border-border p-4 text-sm">
                <p className="font-medium">Official application URL</p>
                {applicationUrl ? (
                  <a href={applicationUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex break-all text-primary underline underline-offset-2">
                    {applicationUrl}
                  </a>
                ) : <p className="mt-2 text-muted-foreground">Not available yet</p>}
              </div>
              <div className="rounded-lg border border-border p-4 text-sm">
                <p className="font-medium">Source and verification</p>
                <p className="mt-1 text-muted-foreground">{job.sourceUrl || "Source URL not available"} · Listing status: {job.verificationStatus || "unverified"}</p>
              </div>
              {Array.isArray(job.attachments) && job.attachments.length > 0 && (
                <section className="rounded-lg border border-border p-4">
                  <h3 className="font-medium">Job documents</h3>
                  <ul className="mt-3 space-y-2">
                    {job.attachments.map((attachment) => (
                      <li key={attachment.id}>
                        <a
                          href={`${API_URL}/jobs/${encodeURIComponent(job.id)}/attachments/${encodeURIComponent(attachment.id)}`}
                          className="inline-flex max-w-full items-center gap-2 break-all text-primary underline underline-offset-2"
                        >
                          <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                          {attachment.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </TabsContent>

            <TabsContent value="faq" className="mt-6 space-y-4">
              <section>
                <h2 className="text-lg font-semibold">How LaunchGrid works</h2>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">Discover an opportunity, review its stated details and eligibility, then continue to the employer’s original application page. LaunchGrid is a discovery service only.</p>
              </section>
              <section>
                <h3 className="font-semibold">Is this listing verified?</h3>
                <p className="mt-2 text-sm text-muted-foreground">{job.verificationStatus === "verified" ? "This listing has been checked by LaunchGrid against its recorded source and application URL." : "This listing has not been verified. Check the employer’s official careers page for current information."}</p>
              </section>
              <section>
                <h3 className="font-semibold">Has my application been submitted?</h3>
                <p className="mt-2 text-sm text-muted-foreground">No. LaunchGrid does not accept or track applications. Apply directly on the employer’s site when a working link is provided.</p>
              </section>
            </TabsContent>
          </Tabs>
        </article>

        <aside className="space-y-6">
          {company && (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <CompanyLogo company={company} size="md" />
                <div>
                  <p className="font-semibold">{company.name}</p>
                  <p className="text-xs text-muted-foreground">{company.industry}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground line-clamp-3">{company.about}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-muted-foreground">Industry</dt><dd className="font-medium">{company.industry}</dd></div>
                <div><dt className="text-muted-foreground">Company size</dt><dd className="font-medium">{company.size}</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Headquarters</dt><dd className="font-medium inline-flex items-center gap-1"><Building2 className="h-3 w-3" />{company.headquarters}</dd></div>
              </div>
              <Link href={`/companies/${company.id}`} className="mt-4 inline-block w-full">
                <Button variant="outline" size="sm" className="w-full">View company profile</Button>
              </Link>
            </div>
          )}

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold inline-flex items-center gap-2"><Globe2 className="h-4 w-4 text-primary" /> Opportunity details</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Type: {job.type}</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Work mode: {job.workMode}</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Deadline: {job.deadline ? formatDate(job.deadline) : "Not specified"}</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Source checked: {job.verificationStatus === "verified" ? "Yes" : "No"}</li>
            </ul>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-8 pb-16">
          <h2 className="text-xl font-bold mb-5">Related opportunities</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {similar.map((item) => <JobCard key={item.id} job={item} compact />)}
          </div>
        </section>
      )}
    </PageShell>
  );
}

function getSafeApplicationUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost")) return null;
    if (host === "127.0.0.1" || host === "::1" || host === "0.0.0.0") return null;
    // Block private/link-local IP ranges
    const privateRanges = [
      /^10\./,
      /^192\.168\./,
      /^172\.(1[6-9]|2\d|3[01])\./,
      /^169\.254\./,
      /^0\./,
      /^fc00:/i,
      /^fe80:/i,
    ];
    if (privateRanges.some((re) => re.test(host))) return null;
    return url.href;
  } catch {
    return null;
  }
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium inline-flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" /> {value}
      </dd>
    </div>
  );
}