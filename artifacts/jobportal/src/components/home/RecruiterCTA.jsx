import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function RecruiterCTA() {
  const { home } = useSiteContent();
  const content = home.recruiter;

  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-violet-700 p-8 md:p-14 text-primary-foreground">
          <div aria-hidden className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide opacity-80">{content.eyebrow}</p>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold leading-tight">
                {content.title}
              </h2>
              <p className="mt-3 text-base opacity-90 leading-relaxed">
                {content.description}
              </p>
              <ul className="mt-6 space-y-2.5">
                {content.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-white/20 flex-shrink-0">
                      <Check className="h-3 w-3" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/post-opportunity">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2">
                    {content.primaryCta} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white">
                    {content.secondaryCta}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl bg-white text-foreground shadow-2xl p-6 max-w-sm md:ml-auto">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground font-bold">LG</div>
                  <div>
                    <p className="text-sm font-semibold">LaunchGrid listing preview</p>
                    <p className="text-xs text-muted-foreground">LaunchGrid listing preview</p>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-sm font-medium">Software Engineer · Early Careers</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Bengaluru · Hybrid · Freshers</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-sm font-medium">Product Design Intern</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Remote · Internship · Apply on employer site</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
