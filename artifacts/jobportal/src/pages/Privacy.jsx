import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const sections = [
  {
    title: "What we collect",
    body:
      "This demo's complete personal-data inventory has not been supplied. Confirm all data collected by the deployed app before publishing this policy.",
  },
  {
    title: "How we use it",
    body:
      "Saved opportunities are available in the app. Any other data use, analytics, marketing or sharing purpose must be documented by the service operator.",
  },
  {
    title: "Who we share with",
    body:
      "LaunchGrid does not submit or track job applications. Third-party processors and any data sharing arrangements have not been specified for this demo.",
  },
  {
    title: "Your rights",
    body:
      "Privacy request procedures and contact details have not been provided. Add the service operator's verified process before launch.",
  },
  {
    title: "Data retention",
    body:
      "We keep account data while your account is active. After deletion, we retain anonymised analytics for up to 24 months and remove personal identifiers.",
  },
  {
    title: "Cookies",
    body:
      "We use essential cookies to keep you logged in, plus optional analytics cookies to understand how the platform is used. You can manage preferences from the cookie banner or your browser settings. See our Cookies page for details.",
  },
  {
    title: "Children",
    body:
      "Age requirements and account-removal procedures have not been specified. The service operator should set and publish them before launch.",
  },
  {
    title: "Updates",
    body:
      "We'll notify you by email if we make material changes to this policy. Continued use after changes constitutes acceptance.",
  },
  {
    title: "Contact us",
    body:
      "A privacy contact address has not been provided. Add a verified contact before publishing this page.",
  },
];

export default function Privacy() {
  return (
    <PageShell>
      <PageHeader eyebrow="Legal" title="Privacy Policy" subtitle="Last updated April 1, 2026" />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <p className="text-muted-foreground leading-relaxed">
          Privacy policy details for LaunchGrid have not been provided. This draft is a placeholder and must be completed before launch.
        </p>
        <div className="mt-8 space-y-6">
          {sections.map((s) => (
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
