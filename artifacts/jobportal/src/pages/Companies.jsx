import { useState } from "react";
import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { useCompanies } from "@/hooks/useCompanies.js";
import { Star, MapPin, Search, BookOpen } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Companies() {
  const [q, setQ] = useState("");
  const companies = useCompanies();
  const { pageHeaders } = useSiteContent();
  const heading = pageHeaders["/companies"] || {};
  const filtered = companies.filter((c) => String(c.name || "").toLowerCase().includes(q.toLowerCase()) || String(c.industry || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
          <h1 className="text-3xl md:text-4xl font-bold">{heading.title || "Browse companies"}</h1>
          <p className="mt-2 text-muted-foreground">{heading.subtitle || "Explore organizations represented in current LaunchGrid listings."}</p>
          <div className="mt-6 max-w-xl">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a company"
                className="flex-1 bg-transparent outline-none text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <Link key={c.id} href={`/companies/${c.id}`}>
              <article className="hover-elevate rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md h-full">
                <div className="flex items-start gap-4">
                  <CompanyLogo company={c} size="lg" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg leading-tight">{c.name}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{c.industry || "Industry not specified"}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {c.rating}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {c.headquarters}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground line-clamp-2">{c.description || c.about || "Company information has not been added yet."}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  <BookOpen className="h-4 w-4" /> {c.openJobs} sample listing
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
