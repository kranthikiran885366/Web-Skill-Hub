import { courseFaqs } from "@/data/faqs.js";

export default function CourseFAQ({ course }) {
  const faqs = courseFaqs(course);
  return (
    <section>
      <h2 className="text-lg font-semibold">Frequently asked questions</h2>
      <div className="mt-4 space-y-2">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-xl border border-border bg-card p-5">
            <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-semibold text-sm">
              {f.q}
              <span className="text-primary text-xl leading-none flex-shrink-0 group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
