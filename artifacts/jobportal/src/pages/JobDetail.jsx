import { useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { getJob } from "@/services/jobService.js";
import { useJobs } from "@/hooks/useJobsData.js";
import { companies } from "@/data/companies.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth.js";
import { useApplications, useSavedJobs } from "@/hooks/useJobsData.js";
import { formatSalary, formatDate } from "@/utils/helpers.js";
import { Briefcase, MapPin, IndianRupee, Clock, Users, Bookmark, BookmarkCheck, Building2, CheckCircle2, ArrowLeft, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const [, setLocation] = useLocation();
  const id = params?.id;
  const allJobs = useJobs();
  const job = useMemo(() => getJob(id), [id, allJobs]);
  const { user } = useAuth();
  const { toggle, isSaved } = useSavedJobs(user?.id);
  const { apply, hasApplied } = useApplications(user?.id);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  if (!job) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Job not found</h1>
          <p className="mt-2 text-muted-foreground">The job you're looking for may have been closed.</p>
          <Link href="/jobs" className="inline-block mt-6">
            <Button>Browse all jobs</Button>
          </Link>
        </div>
      </PageShell>
    );
  }

  const company = companies.find((c) => c.id === job.companyId);
  const similar = allJobs.filter((j) => j.id !== job.id && j.category === job.category).slice(0, 3);
  const applied = user ? hasApplied(job.id) : false;
  const saved = user ? isSaved(job.id) : false;

  function handleApply() {
    if (!user) {
      toast({ title: "Sign in to apply", description: "You need an account to apply for this role." });
      setLocation("/login?next=" + encodeURIComponent(`/jobs/${job.id}`));
      return;
    }
    setOpen(true);
  }

  function confirmApply() {
    try {
      apply(job.id);
      toast({ title: "Application submitted", description: `You've successfully applied to ${job.title} at ${job.company}.` });
      setOpen(false);
    } catch (e) {
      toast({ title: "Couldn't apply", description: e.message, variant: "destructive" });
    }
  }

  function handleSave() {
    if (!user) {
      toast({ title: "Sign in required", description: "Create an account to save jobs." });
      return;
    }
    toggle(job.id);
    toast({ title: saved ? "Removed from saved" : "Saved" });
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-6">
          <Link href="/jobs" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1.5 mb-5">
            <ArrowLeft className="h-4 w-4" /> Back to jobs
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <CompanyLogo company={company} size="xl" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">{job.title}</h1>
                <p className="mt-1 text-muted-foreground">
                  <Link href={`/companies/${job.companyId}`} className="hover:text-primary font-medium text-foreground">
                    {job.company}
                  </Link>
                  {company && <span className="ml-2 text-sm">· {company.industry}</span>}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location} · {job.workMode}</span>
                  <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {job.experience.min}-{job.experience.max} yrs</span>
                  <span className="inline-flex items-center gap-1.5"><IndianRupee className="h-4 w-4" /> {formatSalary(job.salary.min, job.salary.max, job.salary.currency)}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> Posted {formatDate(job.postedAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 md:flex-col md:items-stretch md:w-56">
              {applied ? (
                <Button disabled className="md:w-full bg-secondary text-secondary-foreground gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Applied
                </Button>
              ) : (
                <Button size="lg" onClick={handleApply} className="md:w-full bg-primary text-primary-foreground hover:opacity-90">
                  Apply Now
                </Button>
              )}
              <Button variant="outline" onClick={handleSave} className="md:w-full gap-2">
                {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? "Saved" : "Save job"}
              </Button>
              <p className="text-xs text-muted-foreground text-center md:text-left mt-1 inline-flex items-center gap-1 justify-center md:justify-start">
                <Users className="h-3 w-3" /> {job.applicants} applicants
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <article className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold">About the role</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">{job.description}</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">What we're looking for</h2>
            <ul className="mt-3 space-y-2">
              {job.requirements.map((r) => (
                <li key={r} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Skills required</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.skills.map((s) => (
                <Badge key={s} variant="secondary" className="text-sm font-normal py-1.5 px-3">{s}</Badge>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Job details</h2>
            <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Type</dt>
                <dd className="mt-0.5 font-medium">{job.type}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Work mode</dt>
                <dd className="mt-0.5 font-medium">{job.workMode}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="mt-0.5 font-medium">{job.location}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Experience</dt>
                <dd className="mt-0.5 font-medium">{job.experience.min}-{job.experience.max} years</dd>
              </div>
            </dl>
          </section>
        </article>

        <aside className="space-y-6">
          {company && (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <CompanyLogo company={company} size="md" />
                <div>
                  <p className="font-semibold">{company.name}</p>
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {company.rating} · {company.industry}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground line-clamp-3">{company.about}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-muted-foreground">Industry</dt><dd className="font-medium">{company.industry}</dd></div>
                <div><dt className="text-muted-foreground">Size</dt><dd className="font-medium">{company.size}</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Headquarters</dt><dd className="font-medium inline-flex items-center gap-1"><Building2 className="h-3 w-3" />{company.headquarters}</dd></div>
              </div>
              <Link href={`/companies/${company.id}`} className="mt-4 inline-block">
                <Button variant="outline" size="sm" className="w-full">View company profile</Button>
              </Link>
            </div>
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-8 pb-16">
          <h2 className="text-xl font-bold mb-5">Similar opportunities</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {similar.map((j) => (
              <JobCard key={j.id} job={j} compact />
            ))}
          </div>
        </section>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to {job.title}</DialogTitle>
            <DialogDescription>
              You're applying as <span className="font-medium text-foreground">{user?.name}</span>. Your profile will be shared with the recruiter at {job.company}.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <p className="font-medium">Your application includes:</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>· Profile name and contact</li>
              <li>· Skills and experience listed on your profile</li>
              <li>· Brief introduction (optional, can be added in your profile)</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={confirmApply} className="bg-primary text-primary-foreground">Submit application</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
