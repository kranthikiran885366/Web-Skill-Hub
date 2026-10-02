import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import * as Icons from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Employers() {
  const { employers } = useSiteContent();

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
          {employers.steps.map(({ icon, title, body }) => {
            const Icon = Icons[icon] || Icons.Circle;
            return <article key={title} className="rounded-xl border border-border bg-card p-6">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
            </article>;
          })}
        </div>
        <div className="mt-8 rounded-xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
          {employers.notice}
        </div>
      </section>
    </PageShell>
  );
}