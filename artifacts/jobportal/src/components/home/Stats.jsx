import { useJobs } from "@/hooks/useJobsData.js";
import { companies } from "@/data/companies.js";

export default function Stats() {
  const jobs = useJobs();
  const stats = [
    { value: jobs.length.toLocaleString("en-IN"), label: "Illustrative opportunities" },
    { value: companies.length.toLocaleString("en-IN"), label: "Companies listed" },
    { value: jobs.filter((job) => /internship/i.test(job.type)).length.toLocaleString("en-IN"), label: "Sample internships" },
    { value: "0", label: "Verified live listings" },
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
