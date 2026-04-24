import { testimonials } from "@/data/testimonials.js";
import { Quote, Star } from "lucide-react";

export default function Testimonials() {
  return (
    <section className="bg-muted/30 border-y border-border py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Loved by learners</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight">
            Real careers. Real outcomes. Real fast.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Hear from learners and instructors who built something they're proud of on Connect2Code.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <article
              key={t.id}
              className="rounded-2xl border border-border bg-card p-6 relative hover:shadow-lg transition-shadow"
              style={{ transform: i % 2 === 0 ? "none" : "translateY(8px)" }}
            >
              <Quote className="absolute top-5 right-5 h-6 w-6 text-primary/15" />
              <div className="flex items-center gap-0.5">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <p className="mt-4 text-sm text-foreground/90 leading-relaxed">"{t.quote}"</p>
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
