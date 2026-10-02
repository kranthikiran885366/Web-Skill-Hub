import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import { ExternalLink, ShieldQuestion, BriefcaseBusiness } from "lucide-react";

const steps = [
  {
    icon: BriefcaseBusiness,
    title: "Add the opportunity",
    body: "Provide the role, location, type, eligibility and any compensation details you can confirm.",
  },
  {
    icon: ExternalLink,
    title: "Link to your official page",
    body: "Every submission needs a public employer application URL. LaunchGrid does not collect applications.",
  },
  {
    icon: ShieldQuestion,
    title: "Review before sharing",
    body: "Listings created in this demo stay in the current browser and are marked unverified. They are not published to a shared catalog.",
  },
];

export default function Employers() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="For employers"
        title="Bring your next opportunity into focus."
        subtitle="Share a job or internship with early-career candidates. In this demo, submissions are local previews only—not public listings."
      >
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/post-opportunity">
            <Button size="lg" className="bg-primary text-primary-foreground">Post an opportunity</Button>
          </Link>
          <Link href="/signup">
            <Button size="lg" variant="outline">Create an employer account</Button>
          </Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-14">
        <div className="grid md:grid-cols-3 gap-5">
          {steps.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-xl border border-border bg-card p-6">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
          Commercial terms, public publishing, source verification and employer account review are not configured in this demo.
        </div>
      </section>
    </PageShell>
  );
}