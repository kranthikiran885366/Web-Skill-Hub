import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const cookies = [
  { name: "Saved opportunities", purpose: "This demo stores saved-list identifiers in the current browser.", duration: "Until browser data is cleared", type: "Browser storage" },
];

export default function Cookies() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Cookies and browser storage"
        subtitle="The complete production cookie inventory has not been provided. This demo stores saved opportunities in browser storage."
      />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12 space-y-8">
        <section>
          <h2 className="text-lg font-bold">What is a cookie?</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Cookies and browser storage are different mechanisms for keeping information in your browser. This demo's saved-opportunity list uses browser storage, not a configured email or marketing service.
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
                {cookies.map((c) => (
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
        <section>
          <h2 className="text-lg font-bold">Managing cookies</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            You can clear browser storage in your browser settings. A production cookie and storage inventory should be reviewed and documented before launch.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold">Questions?</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            A privacy contact address has not been provided. Add a verified contact before launch.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
