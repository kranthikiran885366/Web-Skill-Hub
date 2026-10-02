import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Privacy() {
  const { legal } = useSiteContent();
  const content = legal.privacy;

  return (
    <PageShell>
      <PageHeader eyebrow="Legal" title="Privacy Policy" subtitle="Last updated April 1, 2026" />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <p className="text-muted-foreground leading-relaxed">
          {content.intro}
        </p>
        <div className="mt-8 space-y-6">
          {content.sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </PageShell>
  );
}
