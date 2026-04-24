import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

const points = [
  "Reach 1.2M+ active learners across India",
  "Smart matching across cohorts, levels and topics",
  "Free to publish your first course · share revenue when learners enrol",
];

export default function RecruiterCTA() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-orange-600 p-8 md:p-14 text-primary-foreground">
          <div aria-hidden className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide opacity-80">For Instructors</p>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold leading-tight">
                Teach what you know. Inspire who's next.
              </h2>
              <p className="mt-3 text-base opacity-90 leading-relaxed">
                Publish a course in minutes, get matched with motivated learners, and grow a teaching practice you love.
              </p>
              <ul className="mt-6 space-y-2.5">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-white/20 flex-shrink-0">
                      <Check className="h-3 w-3" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/create-course">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2">
                    Create a Course <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white">
                    Become an instructor
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl bg-white text-foreground shadow-2xl p-6 max-w-sm md:ml-auto">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground font-bold">C2</div>
                  <div>
                    <p className="text-sm font-semibold">Connect2Code Academy</p>
                    <p className="text-xs text-muted-foreground">Launched 3 cohorts this week</p>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-sm font-medium">Full-Stack Bootcamp · Cohort 14</p>
                    <p className="text-xs text-muted-foreground mt-0.5">324 learners enrolled · 16 weeks</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <p className="text-sm font-medium">Deep Learning with PyTorch</p>
                    <p className="text-xs text-muted-foreground mt-0.5">198 learners enrolled · Live</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
