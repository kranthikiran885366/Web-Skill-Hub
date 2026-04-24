import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const cookies = [
  { name: "session_id", purpose: "Keeps you signed in across pages", duration: "Session", type: "Essential" },
  { name: "c2c_csrf", purpose: "Protects against cross-site request forgery", duration: "1 year", type: "Essential" },
  { name: "c2c_prefs", purpose: "Remembers your UI preferences (theme, view density)", duration: "1 year", type: "Functional" },
  { name: "_ga / _ga_*", purpose: "Anonymous analytics — page views and aggregate trends", duration: "2 years", type: "Analytics" },
  { name: "c2c_attribution", purpose: "Tracks which provider partner referred you", duration: "30 days", type: "Marketing" },
];

export default function Cookies() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Cookie Policy"
        subtitle="We use cookies to keep the platform fast, secure, and tailored to you."
      />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12 space-y-8">
        <section>
          <h2 className="text-lg font-bold">What is a cookie?</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            A cookie is a small text file placed on your device when you visit a website. Cookies are widely used to make websites work efficiently and to provide information to the site owners.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold">Cookies we use</h2>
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
            You can clear or block cookies at any time using your browser settings. Note that essential cookies are required for the platform to function — disabling them may break features like signing in.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold">Questions?</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Reach out at privacy@connect2code.in.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
