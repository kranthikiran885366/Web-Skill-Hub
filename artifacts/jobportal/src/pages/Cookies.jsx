import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Cookies() {
  const { legal } = useSiteContent();
  const content = legal.cookies;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Cookies and browser storage"
        subtitle={content.intro}
      />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12 space-y-8">
        <section>
          <h2 className="text-lg font-bold">What is a cookie?</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {content.sections[0]?.body}
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold">Browser storage used in this demo</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium">Purpose</th>
                  <th className="px-4 py-2.5 font-medium">Duration</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {content.inventory.map((c) => (
                  <tr key={c.name}>
                    <td className="px-4 py-3 font-mono text-xs">{c.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.purpose}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.duration}</td>
                    <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">{c.type}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {content.sections.slice(1).map((section) => <section key={section.title}><h2 className="text-lg font-bold">{section.title}</h2><p className="mt-2 text-sm text-muted-foreground leading-relaxed">{section.body}</p></section>)}
      </article>
    </PageShell>
  );
}
