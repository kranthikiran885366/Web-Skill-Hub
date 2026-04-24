import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";

const sections = [
  {
    title: "1. Acceptance of terms",
    body:
      "By using Connect2Code, you agree to be bound by these Terms of Service. If you do not agree, you may not use the platform. We may update these terms occasionally; continued use of the platform after changes constitutes acceptance.",
  },
  {
    title: "2. Eligibility",
    body:
      "You must be at least 13 years old to create an account. If you are under 18, you confirm that a parent or guardian has reviewed and consented to these terms.",
  },
  {
    title: "3. Accounts & security",
    body:
      "You're responsible for the activity on your account, including keeping your password safe. Notify us immediately at security@connect2code.in if you suspect unauthorised access.",
  },
  {
    title: "4. Course access",
    body:
      "Enrolment grants you a personal, non-transferable license to access course materials. You may not share, resell, or redistribute course content.",
  },
  {
    title: "5. Payments & refunds",
    body:
      "Most paid courses are eligible for a 7-day no-questions-asked refund. After day 7, refunds are reviewed case-by-case based on your progress.",
  },
  {
    title: "6. Intellectual property",
    body:
      "Course materials, including text, video, code samples and graphics, remain the property of the providers or Connect2Code. Unauthorised reproduction is prohibited.",
  },
  {
    title: "7. Content & conduct",
    body:
      "Be respectful in community spaces. Hate speech, harassment, or sharing personal information without consent is grounds for immediate suspension.",
  },
  {
    title: "8. Instructor responsibilities",
    body:
      "Instructors agree to keep course content accurate, respond to learner questions in a reasonable time, and follow Connect2Code's quality standards.",
  },
  {
    title: "9. Limitation of liability",
    body:
      "Connect2Code is provided 'as is'. We don't guarantee specific career outcomes. To the fullest extent permitted by law, we limit our liability to the amount you paid us in the last 12 months.",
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
      "Questions about these terms? Email legal@connect2code.in or visit our contact page.",
  },
];

export default function Terms() {
  return (
    <PageShell>
      <PageHeader eyebrow="Legal" title="Terms of Service" subtitle="Last updated April 1, 2026" />
      <article className="mx-auto max-w-3xl px-4 md:px-8 py-12 prose prose-sm prose-neutral max-w-none">
        <p className="text-muted-foreground leading-relaxed">
          Welcome to Connect2Code. These Terms of Service govern your use of our platform, including the website, mobile apps, and any related services. Please read them carefully.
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
