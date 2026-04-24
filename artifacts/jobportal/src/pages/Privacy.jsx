import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const sections = [
  {
    title: "What we collect",
    body:
      "Account info (name, email, password — hashed), profile details you choose to share, enrolment and progress data, payment metadata (we never store card numbers), and standard analytics like device type and pages visited.",
  },
  {
    title: "How we use it",
    body:
      "To run the service, recommend relevant courses, communicate updates, process payments, and improve the platform. We never sell your personal data to third parties.",
  },
  {
    title: "Who we share with",
    body:
      "Course providers receive your name and progress when you enrol in their course. Trusted infrastructure partners (hosting, email, analytics) handle data on our behalf under strict data-protection contracts.",
  },
  {
    title: "Your rights",
    body:
      "You can access, correct, export or delete your personal data at any time from your profile settings or by emailing privacy@connect2code.in. We respond within 30 days.",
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
      "Connect2Code is not intended for children under 13. Accounts found to belong to children under 13 will be removed.",
  },
  {
    title: "Updates",
    body:
      "We'll notify you by email if we make material changes to this policy. Continued use after changes constitutes acceptance.",
  },
  {
    title: "Contact us",
    body:
      "Privacy questions? Email privacy@connect2code.in or write to our DPO at Connect2Code, Indiqube Wilshire, Koramangala, Bangalore 560034.",
  },
];

export default function Privacy() {
  return (
    <PageShell>
      <PageHeader eyebrow="Legal" title="Privacy Policy" subtitle="Last updated April 1, 2026" />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <p className="text-muted-foreground leading-relaxed">
          Your trust is the foundation of Connect2Code. This policy explains what we collect, how we use it, and the choices you have.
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
