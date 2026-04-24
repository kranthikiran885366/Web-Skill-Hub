import { Link } from "wouter";
import { MapPin, Clock, IndianRupee, Bookmark, BookmarkCheck, Users, Signal, Hourglass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate, formatDuration } from "@/utils/helpers.js";
import { companies } from "@/data/companies.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useSavedJobs } from "@/hooks/useJobsData.js";
import { useToast } from "@/hooks/use-toast";

export default function JobCard({ job, compact = false }) {
  const { user } = useAuth();
  const { isSaved, toggle } = useSavedJobs(user?.id);
  const { toast } = useToast();
  const company = companies.find((c) => c.id === job.companyId);
  const saved = isSaved(job.id);
  const isFree = !job.salary?.max;

  function handleSave(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Sign in required", description: "Create an account to save courses and track them later." });
      return;
    }
    toggle(job.id);
    toast({ title: saved ? "Removed from saved" : "Saved", description: saved ? "Course removed from your saved list." : "We'll keep this safe in your saved courses." });
  }

  return (
    <Link href={`/courses/${job.id}`} className="block group">
      <article className="hover-elevate relative rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
        <div className="flex items-start gap-4">
          <CompanyLogo company={company} size={compact ? "sm" : "md"} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-semibold text-base md:text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">
                  {job.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">{job.company}</p>
              </div>
              <button
                onClick={handleSave}
                aria-label={saved ? "Unsave course" : "Save course"}
                className={`relative z-10 grid h-9 w-9 place-items-center rounded-lg transition-all ${saved ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-primary hover-elevate"}`}
              >
                {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Hourglass className="h-3.5 w-3.5" />
                {formatDuration(job.experience.max)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Signal className="h-3.5 w-3.5" />
                {job.level || "All levels"}
              </span>
              <span className="inline-flex items-center gap-1">
                {isFree ? <Badge className="bg-emerald-100 text-emerald-700 border-0 px-1.5 py-0 text-[10px] uppercase">Free</Badge> : (
                  <>
                    <IndianRupee className="h-3.5 w-3.5" />
                    {formatPrice(job.salary.min, job.salary.max, job.salary.currency)}
                  </>
                )}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {job.location} <span className="text-muted-foreground/60">· {job.workMode}</span>
              </span>
            </div>

            {!compact && (
              <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{job.description}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {job.skills.slice(0, compact ? 3 : 5).map((s) => (
                <Badge key={s} variant="secondary" className="text-xs font-normal">
                  {s}
                </Badge>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatDate(job.postedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {job.applicants.toLocaleString("en-IN")} learners
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
