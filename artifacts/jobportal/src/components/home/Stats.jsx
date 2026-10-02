import { useJobs } from "@/hooks/useJobsData.js";
import { useCompanies } from "@/hooks/useCompanies.js";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Stats() {
  const jobs = useJobs();
  const companies = useCompanies();
  const { home } = useSiteContent();

  const stats = [
    { value: jobs.length.toLocaleString("en-IN"), label: home.stats[0] },
    { value: companies.length.toLocaleString("en-IN"), label: home.stats[1] },
    { value: jobs.filter((j) => /internship/i.test(j.type)).length.toLocaleString("en-IN"), label: home.stats[2] },
    { value: jobs.filter((j) => j.applicationUrl).length.toLocaleString("en-IN"), label: home.stats[3] },
  ];

  return (
    <section className="py-12 bg-card border-y border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-3xl md:text-4xl font-bold text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
