import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const sections = [
  {
    title: "1. Acceptance of terms",
    body:
      "Official terms for LaunchGrid have not been provided. This draft must be reviewed and completed by the service operator before launch.",
  },
  {
    title: "2. Eligibility",
    body:
      "You must be at least 13 years old to create an account. If you are under 18, you confirm that a parent or guardian has reviewed and consented to these terms.",
  },
  {
    title: "3. Accounts & security",
    body:
      "Account responsibilities, security contact details and account recovery procedures have not been specified for this demo.",
  },
  {
    title: "4. Opportunity listings",
    body:
      "Listings are illustrative and may not represent current vacancies. Check details with the employer's official source before acting.",
  },
  {
    title: "5. Applications",
    body:
      "LaunchGrid does not accept or track applications. Application terms and decisions belong to the employer.",
  },
  {
    title: "6. Intellectual property",
    body:
      "Ownership and permitted use terms for LaunchGrid content have not been specified. Complete this section before launch.",
  },
  {
    title: "7. Content & conduct",
    body:
      "Be respectful in community spaces. Hate speech, harassment, or sharing personal information without consent is grounds for immediate suspension.",
  },
  {
    title: "8. Employer-submitted listings",
    body:
      "The employer listing process and its verification rules have not been specified. Listings added in this demo are saved only in the current browser.",
  },
  {
    title: "9. Limitation of liability",
    body:
      "No legal liability terms have been supplied. This placeholder is not a substitute for reviewed terms of service.",
  },
  {
    title: "10. Termination",
    body:
      "We may suspend or terminate accounts that violate these terms. You may delete your account at any time from your profile settings.",
  },
  {
    title: "11. Governing law",
    body:
      "These terms are governed by the laws of India. Any disputes shall be resolved in the courts of Bangalore, Karnataka.",
  },
  {
    title: "12. Contact",
    body:
      "A verified legal contact has not been provided. Add the service operator's contact before launch.",
  },
];

export default function Terms() {
  return (
    <PageShell>
      <PageHeader eyebrow="Legal" title="Terms of Service" subtitle="Last updated April 1, 2026" />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12 prose prose-sm prose-neutral max-w-none">
        <p className="text-muted-foreground leading-relaxed">
          Official LaunchGrid terms have not been supplied. This page is a placeholder and needs legal review before the service is published.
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
