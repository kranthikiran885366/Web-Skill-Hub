import { Link } from "wouter";
import JobCard from "@/components/jobs/JobCard.jsx";
import { useJobs } from "@/hooks/useJobsData.js";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function FeaturedJobs() {
  const jobs = useJobs();
  const { home } = useSiteContent();
  const content = home.featured;
  const featured = jobs.slice(0, 6);

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-primary uppercase tracking-wide">{content.eyebrow}</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">{content.title}</h2>
            <p className="mt-2 text-muted-foreground">{content.description}</p>
          </div>
          <Link href="/jobs">
            <Button variant="outline" className="gap-2">
              {content.buttonLabel} <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {featured.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </section>
  );
}
