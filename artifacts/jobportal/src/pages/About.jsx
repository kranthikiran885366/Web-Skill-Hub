import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import Logo from "@/components/common/Logo.jsx";
import { GraduationCap, Heart, Rocket, Shield, Target, Users, ArrowRight } from "lucide-react";

const values = [
  { icon: Heart, title: "Learner-first", body: "Every product decision starts with: does this make a learner's life easier?" },
  { icon: Shield, title: "Vetted quality", body: "We hand-pick providers and review every course before it goes live." },
  { icon: Rocket, title: "Outcomes that compound", body: "Real projects, real mentors, real career outcomes — not certificates collecting dust." },
  { icon: Target, title: "Made for India", body: "Pricing, payments, languages and timings designed for learners across Bharat." },
];

const team = [
  { name: "Aman Verma", role: "Co-founder & CEO", bio: "Ex-Razorpay engineering lead.", color: "bg-orange-500", initials: "AV" },
  { name: "Priya Sharma", role: "Co-founder & CTO", bio: "Ex-Flipkart, ex-Atlassian.", color: "bg-indigo-600", initials: "PS" },
  { name: "Karthik Rao", role: "Head of Curriculum", bio: "20+ years building developer programs.", color: "bg-emerald-600", initials: "KR" },
  { name: "Meera D.", role: "Head of Design", bio: "Built design systems at CRED & Swiggy.", color: "bg-rose-600", initials: "MD" },
];

const milestones = [
  { year: "2022", text: "Connect2Code is born in a Koramangala garage." },
  { year: "2023", text: "First 100 cohorts shipped. 25,000 learners onboarded." },
  { year: "2024", text: "Crossed 1M active learners and 180+ provider partners." },
  { year: "2025", text: "Launched live cohorts across 12 Indian cities." },
];

export default function About() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Our story"
        title="The fastest way to learn the skills that move careers."
        subtitle="Connect2Code is India's most trusted home for developer education — built by engineers, for the next generation of engineers."
      >
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/courses"><Button size="lg" className="bg-primary text-primary-foreground">Browse courses</Button></Link>
          <Link href="/contact"><Button size="lg" variant="outline">Talk to us</Button></Link>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8 items-center">
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">Why we exist</p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">Education that pays you back.</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Most online learning is built around content. Ours is built around outcomes. We obsess over whether learners actually grow — in skill, in confidence, and in their careers — and we're not afraid to remove courses that don't deliver. We started Connect2Code because we believed Indian learners deserved the best of global education at a price that meets them where they are.
            </p>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Today, we work with 180+ providers across India — from indie instructors to industry-leading academies — and over 1.2M active learners trust us with their next move.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-secondary/10 p-8 text-center">
            <Logo size="xl" showText={false} className="justify-center" />
            <p className="mt-5 text-lg font-bold">Made in Bangalore.</p>
            <p className="text-sm text-muted-foreground mt-1">Built for learners across India.</p>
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
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">A community building together.</h2>
        </div>
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: "1.2M+", label: "Active learners" },
            { value: "180+", label: "Provider partners" },
            { value: "900+", label: "Live courses" },
            { value: "96%", label: "Learner satisfaction" },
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
            <h2 className="mt-3 text-3xl md:text-4xl font-bold">From garage to nationwide.</h2>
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
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">The team</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">Built by people who care.</h2>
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
          <h2 className="relative mt-4 text-2xl md:text-3xl font-bold">Ready to find your next course?</h2>
          <p className="relative mt-3 text-base opacity-90">Join 1.2M+ learners building careers on Connect2Code.</p>
          <div className="relative mt-7 flex items-center justify-center gap-3 flex-wrap">
            <Link href="/courses"><Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2">Browse Courses <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link href="/signup"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white gap-2"><GraduationCap className="h-4 w-4" /> Join Free</Button></Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
