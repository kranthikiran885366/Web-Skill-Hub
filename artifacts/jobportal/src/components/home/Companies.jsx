import { Link } from "wouter";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { useCompanies } from "@/hooks/useCompanies.js";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Companies() {
  const companies = useCompanies();
  const { home } = useSiteContent();
  const content = home.companies;
  const featured = companies.slice(0, 12);

  return (
    <section className="py-16 md:py-20 bg-muted/30 border-y border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wide">{content.eyebrow}</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">{content.title}</h2>
          <p className="mt-3 text-muted-foreground">{content.description}</p>
        </div>

        {featured.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground text-sm">No companies listed yet. Check back soon.</p>
        ) : (
          <div className="mt-10 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {featured.map((c) => (
              <Link key={c.id} href={`/companies/${c.id}`}>
                <article className="group hover-elevate rounded-xl border border-border bg-card p-4 flex flex-col items-center justify-center transition-all hover:border-primary/30 hover:shadow-md aspect-square">
                  <CompanyLogo company={c} size="lg" />
                  <p className="mt-3 text-sm font-medium text-center group-hover:text-primary transition-colors line-clamp-1">{c.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.openJobs ?? 0} listing{(c.openJobs ?? 0) !== 1 ? "s" : ""}</p>
                </article>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/companies" className="text-sm font-semibold text-primary hover:underline">
            Browse all companies →
          </Link>
        </div>
      </div>
    </section>
  );
}
