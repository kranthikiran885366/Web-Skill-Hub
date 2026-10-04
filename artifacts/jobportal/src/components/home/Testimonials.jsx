import { Quote } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Testimonials() {
  const { testimonials, home } = useSiteContent();
  const content = home.steps;

  return (
    <section className="bg-muted/30 border-y border-border py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">{content.eyebrow}</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight">
            {content.title}
          </h2>
          <p className="mt-4 text-muted-foreground">
            {content.description}
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {testimonials.map((t, i) => (
            <article
              key={t.id}
              className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 relative hover:shadow-lg transition-shadow"
              style={{ transform: i % 2 === 0 ? "none" : "translateY(8px)" }}
            >
              <Quote className="absolute top-5 right-5 h-6 w-6 text-primary/15" />
              <p className="mt-4 min-h-[112px] flex-1 text-sm text-foreground/90 leading-relaxed">"{t.quote}"</p>
              <div className="mt-5 pt-5 border-t border-border flex items-center gap-3">
                <div className={`h-10 w-10 rounded-full ${t.color} text-white grid place-items-center text-xs font-bold flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
