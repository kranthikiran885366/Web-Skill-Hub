import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import Logo from "@/components/common/Logo.jsx";
import { GraduationCap, Heart, Rocket, Shield, Target, Users, ArrowRight } from "lucide-react";

const values = [
  { icon: Heart, title: "Find opportunities", body: "Search jobs, internships and early-career roles in one place." },
  { icon: Shield, title: "Show what is known", body: "Eligibility, salary and deadlines stay unspecified unless the source provides them." },
  { icon: Rocket, title: "Apply with the employer", body: "LaunchGrid discovery does not submit applications; the employer's original page does." },
  { icon: Target, title: "Clear source status", body: "Sample listings are labelled illustrative and unverified until checked." },
];

const team = [
  { name: "Discover", role: "Search opportunities", bio: "Browse job and internship listings by role, company and location.", color: "bg-orange-500", initials: "01" },
  { name: "Review", role: "Check the details", bio: "See known requirements and clearly marked information gaps.", color: "bg-indigo-600", initials: "02" },
  { name: "Verify", role: "Use the source", bio: "Confirm listing status and eligibility on the employer's official page.", color: "bg-emerald-600", initials: "03" },
  { name: "Apply", role: "Continue with employer", bio: "Applications are handled on the employer's original page, not in LaunchGrid.", color: "bg-rose-600", initials: "04" },
];

const milestones = [
  { year: "01", text: "Discover job, internship and early-career opportunities." },
  { year: "02", text: "Review the listed role, location and eligibility information." },
  { year: "03", text: "Check current details on the employer's official source." },
  { year: "04", text: "Apply directly on the employer's original page." },
];

export default function About() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Every Opportunity. One Grid."
        title="Find a clearer path to your next opportunity."
        subtitle="LaunchGrid helps people discover jobs, internships and early-career roles. This demo uses illustrative listings that have not been independently verified."
      >
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/jobs"><Button size="lg" className="bg-primary text-primary-foreground">Browse opportunities</Button></Link>
          <Link href="/contact"><Button size="lg" variant="outline">Talk to us</Button></Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">What LaunchGrid does</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">Opportunity discovery, not application processing.</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              LaunchGrid is designed to bring jobs, internships and early-career openings into one place. Listings should make eligibility, deadlines, compensation and source information clear—and say when a detail has not been supplied.
            </p>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              This app is a demo. Its sample listings and company details are unverified, and employer application links have not been configured. No application is submitted or tracked here.
            </p>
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
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">What we believe</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">Our values guide every decision.</h2>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v) => (
              <article key={v.title} className="rounded-xl border border-border bg-card p-6">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                  <v.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{v.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">By the numbers</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">What this demo contains.</h2>
        </div>
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: "18", label: "Illustrative listings" },
            { value: "18", label: "Company names shown" },
            { value: "0", label: "Verified live roles" },
            { value: "0", label: "Official application links configured" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-6 text-center">
              <p className="text-3xl md:text-4xl font-extrabold text-primary">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted/30 border-y border-border py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Our journey</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">How it works.</h2>
          </div>
          <ol className="mt-12 max-w-2xl mx-auto space-y-6">
            {milestones.map((m) => (
              <li key={m.year} className="flex items-start gap-5">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground font-bold text-sm flex-shrink-0">{m.year}</span>
                <p className="text-base text-foreground/90 mt-2 leading-relaxed">{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">Using LaunchGrid</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">From search to the employer's page.</h2>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {team.map((m) => (
            <article key={m.name} className="rounded-xl border border-border bg-card p-6 text-center">
              <div className={`mx-auto h-16 w-16 rounded-2xl ${m.color} text-white grid place-items-center text-lg font-bold`}>{m.initials}</div>
              <h3 className="mt-4 font-semibold">{m.name}</h3>
              <p className="text-xs font-medium text-primary mt-0.5">{m.role}</p>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{m.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 md:px-8 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-primary via-primary to-orange-600 p-10 md:p-14 text-primary-foreground text-center relative overflow-hidden">
          <div aria-hidden className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div aria-hidden className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <Users className="relative mx-auto h-10 w-10" />
          <h2 className="relative mt-4 text-2xl md:text-3xl font-bold">Ready to explore opportunities?</h2>
          <p className="relative mt-3 text-base opacity-90">Browse illustrative listings. Confirm details with the employer.</p>
          <div className="relative mt-7 flex items-center justify-center gap-3 flex-wrap">
            <Link href="/jobs"><Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2">Browse Opportunities <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/signup"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white gap-2"><GraduationCap className="h-4 w-4" /> Create account</Button></Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
