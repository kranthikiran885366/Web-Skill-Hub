import { Link } from "wouter";
import { companies } from "@/data/companies.js";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";

export default function Companies() {
  const featured = companies.slice(0, 12);
  return (
    <section className="py-16 md:py-20 bg-muted/30 border-y border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wide">Our partner providers</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">Learn from India's best educators</h2>
          <p className="mt-3 text-muted-foreground">Bootcamps, self-paced tracks and live cohorts — all in one place.</p>
        </div>

        <div className="mt-10 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {featured.map((c) => (
            <Link key={c.id} href={`/providers/${c.id}`}>
              <article className="group hover-elevate rounded-xl border border-border bg-card p-4 flex flex-col items-center justify-center transition-all hover:border-primary/30 hover:shadow-md aspect-square">
                <CompanyLogo company={c} size="lg" />
                <p className="mt-3 text-sm font-medium text-center group-hover:text-primary transition-colors line-clamp-1">{c.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.openJobs} courses</p>
              </article>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link href="/providers" className="text-sm font-semibold text-primary hover:underline">
            Browse all providers →
          </Link>
        </div>
      </div>
    </section>
  );
}
