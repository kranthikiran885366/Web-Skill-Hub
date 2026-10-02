import { useState } from "react";
import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Input } from "@/components/ui/input";
import { Search, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/services/siteContentService.js";

export default function Faq() {
  const [q, setQ] = useState("");
  const { faqs } = useSiteContent();
  const filtered = faqs.filter(
    (f) => f.q.toLowerCase().includes(q.toLowerCase()) || f.a.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <PageShell>
      <PageHeader
        eyebrow="Help center"
        title="Got a question? We probably have an answer."
        subtitle="Search through the most common questions or get in touch — we usually reply within a few hours."
      >
        <div className="max-w-xl mx-auto">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the help center..."
              className="border-0 shadow-none focus-visible:ring-0 px-0 text-base bg-transparent"
            />
          </div>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <h3 className="font-semibold">No matching questions</h3>
            <p className="mt-2 text-sm text-muted-foreground">Try different keywords or contact us directly.</p>
            <Link href="/contact"><Button className="mt-5 bg-primary text-primary-foreground">Contact support</Button></Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border bg-card p-5 open:shadow-md transition-shadow">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-semibold">
                  <span>{f.q}</span>
                  <span className="text-primary group-open:rotate-45 transition-transform text-xl leading-none flex-shrink-0">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-3xl px-4 md:px-8 pb-16">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-secondary/10 p-8 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-xl font-bold">Still need help?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Our support team typically responds in under 4 hours during business days.</p>
          <Link href="/contact"><Button className="mt-5 bg-primary text-primary-foreground">Contact support</Button></Link>
        </div>
      </section>
    </PageShell>
  );
}
