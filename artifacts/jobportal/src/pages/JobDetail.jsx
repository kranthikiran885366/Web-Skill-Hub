import { useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { getJob } from "@/services/jobService.js";
import { useJobs } from "@/hooks/useJobsData.js";
import { useCompanies } from "@/hooks/useCompanies.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth.js";
import { safeRedirectPath } from "@/services/authService.js";
import { useApplications, useSavedJobs } from "@/hooks/useJobsData.js";
import { useCart } from "@/hooks/useCart.js";
import { useReviews } from "@/hooks/useReviews.js";
import { formatPrice, formatDate, formatDuration } from "@/utils/helpers.js";
import { buildCurriculum } from "@/data/curriculum.js";
import {
  MapPin, IndianRupee, Clock, Users, Bookmark, BookmarkCheck, Building2, CheckCircle2,
  ArrowLeft, Star, Hourglass, Signal, GraduationCap, ShoppingCart, Share2, Award, Globe2
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Curriculum from "@/components/jobs/Curriculum.jsx";
import Reviews from "@/components/jobs/Reviews.jsx";
import CourseFAQ from "@/components/jobs/CourseFAQ.jsx";
import WhatYoullLearn from "@/components/jobs/WhatYoullLearn.jsx";

export default function JobDetail() {
  const [, params] = useRoute("/courses/:id");
  const [, setLocation] = useLocation();
  const id = params?.id;
  const allJobs = useJobs();
  const companies = useCompanies();
  const job = useMemo(() => getJob(id, allJobs), [id, allJobs]);
  const { user } = useAuth();
  const { toggle, isSaved } = useSavedJobs(user?.id);
  const { apply, hasApplied } = useApplications(user?.id);
  const { add: addToCart, has: inCart } = useCart(user?.id);
  const { rating } = useReviews(id, user?.id);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const modules = useMemo(() => (job ? buildCurriculum(job) : []), [job]);

  if (!job) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Course not found</h1>
          <p className="mt-2 text-muted-foreground">The course you're looking for may no longer be available.</p>
          <Link href="/courses" className="inline-block mt-6">
            <Button>Browse all courses</Button>
          </Link>
        </div>
      </PageShell>
    );
  }

  const company = companies.find((c) => c.id === job.companyId);
  const similar = allJobs.filter((j) => j.id !== job.id && j.category === job.category).slice(0, 3);
  const applied = user ? hasApplied(job.id) : false;
  const saved = user ? isSaved(job.id) : false;
  const isFree = !job.salary?.max;
  const inCartAlready = user ? inCart(job.id) : false;

  function handleApply() {
    if (!user) {
      toast({ title: "Sign in to enrol", description: "You need an account to enrol in this course." });
      setLocation(safeRedirectPath("/login?next=" + encodeURIComponent(`/courses/${job.id}`)));
      return;
    }
    setOpen(true);
  }

  function confirmApply() {
    try {
      apply(job.id);
      toast({ title: "Enrolment confirmed", description: `You're now enrolled in ${job.title}.` });
      setOpen(false);
    } catch (e) {
      toast({ title: "Couldn't enrol", description: e.message, variant: "destructive" });
    }
  }

  function handleSave() {
    if (!user) {
      toast({ title: "Sign in required", description: "Create an account to save courses." });
      return;
    }
    toggle(job.id);
    toast({ title: saved ? "Removed from saved" : "Saved" });
  }

  function handleAddToCart() {
    if (!user) {
      setLocation(safeRedirectPath("/login?next=" + encodeURIComponent(`/courses/${job.id}`)));
      return;
    }
    try {
      addToCart(job.id);
      toast({ title: "Added to cart", description: "Check out from your cart any time." });
    } catch (e) {
      toast({ title: "Couldn't add", description: e.message, variant: "destructive" });
    }
  }

  function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: job.title, url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url);
      toast({ title: "Link copied", description: "Share it with anyone who'd love this course." });
    }
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-6">
          <Link href="/courses" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1.5 mb-5">
            <ArrowLeft className="h-4 w-4" /> Back to courses
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <CompanyLogo company={company} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary" className="capitalize">{job.category.replace(/-/g, " ")}</Badge>
                  <Badge className="bg-primary/10 text-primary border-0">{job.type}</Badge>
                  {rating.count > 0 && (
                    <span className="inline-flex items-center gap-1 text-sm font-medium">
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                      {rating.average} <span className="text-muted-foreground">({rating.count})</span>
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold leading-tight">{job.title}</h1>
                <p className="mt-1 text-muted-foreground">
                  <Link href={`/providers/${job.companyId}`} className="hover:text-primary font-medium text-foreground">
                    {job.company}
                  </Link>
                  {company && <span className="ml-2 text-sm">· {company.industry}</span>}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location} · {job.workMode}</span>
                  <span className="inline-flex items-center gap-1.5"><Hourglass className="h-4 w-4" /> {formatDuration(job.experience.max)}</span>
                  <span className="inline-flex items-center gap-1.5"><Signal className="h-4 w-4" /> {job.level || "All levels"}</span>
                  <span className="inline-flex items-center gap-1.5">
                    {isFree ? <Badge className="bg-emerald-100 text-emerald-700 border-0">Free</Badge> : (
                      <><IndianRupee className="h-4 w-4" /> {formatPrice(job.salary.min, job.salary.max, job.salary.currency)}</>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> Launched {formatDate(job.postedAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 md:flex-col md:items-stretch md:w-60">
              {applied ? (
                <>
                  <Button disabled className="md:w-full bg-secondary text-secondary-foreground gap-2">
                    <CheckCircle2 className="h-4 w-4" /> Enrolled
                  </Button>
                  <Link href={`/learn/${job.id}`}>
                    <Button className="md:w-full bg-primary text-primary-foreground gap-2">
                      <GraduationCap className="h-4 w-4" /> Continue learning
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Button size="lg" onClick={handleApply} className="md:w-full bg-primary text-primary-foreground hover:opacity-90">
                    {isFree ? "Enrol for Free" : "Enrol Now"}
                  </Button>
                  {!isFree && (
                    <Button
                      variant="outline"
                      onClick={handleAddToCart}
                      disabled={inCartAlready}
                      className="md:w-full gap-2"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {inCartAlready ? "In cart" : "Add to cart"}
                    </Button>
                  )}
                </>
              )}
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleSave} className="flex-1 gap-2">
                  {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? "Saved" : "Save"}
                </Button>
                <Button variant="outline" onClick={handleShare} className="flex-1 gap-2">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center md:text-left mt-1 inline-flex items-center gap-1 justify-center md:justify-start">
                <Users className="h-3 w-3" /> {(job.applicants ?? 0).toLocaleString("en-IN")} learners enrolled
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
              <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
              <TabsTrigger value="reviews">Reviews {rating.count > 0 && <span className="ml-1 text-xs text-muted-foreground">({rating.count})</span>}</TabsTrigger>
              <TabsTrigger value="faq">FAQ</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-8">
              <WhatYoullLearn course={job} />
              <section>
                <h2 className="text-lg font-semibold">About this course</h2>
                <p className="mt-3 text-muted-foreground leading-relaxed">{job.description}</p>
              </section>
              <section>
                <h2 className="text-lg font-semibold">Topics covered</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((s) => (
                    <Badge key={s} variant="secondary" className="text-sm font-normal py-1.5 px-3">{s}</Badge>
                  ))}
                </div>
              </section>
              <section>
                <h2 className="text-lg font-semibold">Prerequisites</h2>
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
                <h2 className="text-lg font-semibold">Course details</h2>
                <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <Detail label="Program type" value={job.type} icon={GraduationCap} />
                  <Detail label="Format" value={job.workMode} icon={Globe2} />
                  <Detail label="Location" value={job.location} icon={MapPin} />
                  <Detail label="Duration" value={formatDuration(job.experience.max)} icon={Hourglass} />
                  <Detail label="Level" value={job.level || "All levels"} icon={Signal} />
                  <Detail label="Price" value={isFree ? "Free" : formatPrice(job.salary.min, job.salary.max, job.salary.currency)} icon={IndianRupee} />
                </dl>
              </section>
            </TabsContent>

            <TabsContent value="curriculum" className="mt-6">
              <Curriculum modules={modules} />
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <Reviews courseId={job.id} />
            </TabsContent>

            <TabsContent value="faq" className="mt-6">
              <CourseFAQ course={job} />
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
                  <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {company.rating} · {company.industry}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground line-clamp-3">{company.about}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div><dt className="text-muted-foreground">Focus</dt><dd className="font-medium">{company.industry}</dd></div>
                <div><dt className="text-muted-foreground">Size</dt><dd className="font-medium">{company.size}</dd></div>
                <div className="col-span-2"><dt className="text-muted-foreground">Headquarters</dt><dd className="font-medium inline-flex items-center gap-1"><Building2 className="h-3 w-3" />{company.headquarters}</dd></div>
              </div>
              <Link href={`/providers/${company.id}`} className="mt-4 inline-block w-full">
                <Button variant="outline" size="sm" className="w-full">View provider profile</Button>
              </Link>
            </div>
          )}

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold inline-flex items-center gap-2"><Award className="h-4 w-4 text-primary" /> What's included</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />{modules.length} modules of content</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />{modules.reduce((a, m) => a + m.lessons.length, 0)}+ lessons & labs</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Verifiable certificate</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />Lifetime access to community</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-primary mt-0.5" />7-day refund policy</li>
            </ul>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 md:px-8 pb-16">
          <h2 className="text-xl font-bold mb-5">Similar courses</h2>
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
            <DialogTitle>Enrol in {job.title}</DialogTitle>
            <DialogDescription>
              You're enrolling as <span className="font-medium text-foreground">{user?.name}</span>. You'll get instant access to course materials and updates from {job.company}.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <p className="font-medium">Your enrolment includes:</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>· Full course content and weekly schedule</li>
              <li>· Access to community and instructor Q&A</li>
              <li>· Certificate of completion</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={confirmApply} className="bg-primary text-primary-foreground">
              {isFree ? "Confirm enrolment" : `Confirm · ${formatPrice(job.salary.min, job.salary.max, job.salary.currency)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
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
