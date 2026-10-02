import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import Logo from "@/components/common/Logo.jsx";
import { ArrowRight, GraduationCap, Users } from "lucide-react";
import * as Icons from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function About() {
  const { about } = useSiteContent();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Every Opportunity. One Grid."
        title="Find a clearer path to your next opportunity."
        subtitle="LaunchGrid helps students, graduates and early-career professionals discover jobs, internships and campus opportunities across India."
      >
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/jobs"><Button size="lg" className="bg-primary text-primary-foreground">Browse opportunities</Button></Link>
          <Link href="/contact"><Button size="lg" variant="outline">Talk to us</Button></Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">{about.introEyebrow}</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">{about.introTitle}</h2>
            {about.introParagraphs.map((paragraph, index) => <p key={index} className={`${index ? "mt-3" : "mt-4"} text-muted-foreground leading-relaxed`}>{paragraph}</p>)}
          </div>
          <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-secondary/10 p-8 text-center">
            <Logo size="xl" showText={false} className="justify-center" />
            <p className="mt-5 text-lg font-bold">Every Opportunity. One Grid.</p>
            <p className="text-sm text-muted-foreground mt-1">Discover here. Apply with the employer.</p>
          </div>
        </div>
      </section>

      <section className="bg-muted/30 border-y border-border py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">{about.valuesEyebrow}</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">{about.valuesTitle}</h2>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {about.values.map((v) => {
              const Icon = Icons[v.icon] || Icons.Circle;
              return (
              <article key={v.title} className="rounded-xl border border-border bg-card p-6">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{v.body}</p>
              </article>
            );})}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">{about.stepsEyebrow}</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">{about.stepsTitle}</h2>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {about.steps.map((s) => (
            <article key={s.num} className="rounded-xl border border-border bg-card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">{s.num}</span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 md:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-primary via-primary to-orange-600 p-10 md:p-14 text-primary-foreground text-center relative overflow-hidden">
          <div aria-hidden className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div aria-hidden className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <Users className="relative mx-auto h-10 w-10" />
          <h2 className="relative mt-4 text-2xl md:text-3xl font-bold">{about.ctaTitle}</h2>
          <p className="relative mt-3 text-base opacity-90">{about.ctaDescription}</p>
          <div className="relative mt-7 flex items-center justify-center gap-3 flex-wrap">
            <Link href="/jobs"><Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2">Browse Opportunities <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/signup"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white gap-2"><GraduationCap className="h-4 w-4" /> Create account</Button></Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
