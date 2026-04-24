import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";

const tiers = [
  {
    name: "Free",
    price: "₹0",
    cadence: "forever",
    description: "Perfect for getting started and exploring the catalogue.",
    highlight: false,
    cta: { label: "Create free account", href: "/signup" },
    features: [
      "Browse all 900+ courses",
      "Enrol in any free course",
      "Save courses to a wishlist",
      "Track up to 5 enrolments",
      "Community access",
    ],
  },
  {
    name: "Pro Learner",
    price: "₹499",
    cadence: "/month",
    description: "For ambitious learners juggling multiple tracks.",
    highlight: true,
    badge: "Most popular",
    cta: { label: "Start 7-day free trial", href: "/signup" },
    features: [
      "Everything in Free",
      "Unlimited concurrent enrolments",
      "Priority Q&A response (under 12 hours)",
      "Downloadable certificates",
      "Career mentor matching",
      "Resume & LinkedIn review",
    ],
  },
  {
    name: "Teams",
    price: "₹1,999",
    cadence: "/seat / month",
    description: "Upskill your engineering org at scale.",
    highlight: false,
    cta: { label: "Talk to sales", href: "/contact" },
    features: [
      "Everything in Pro Learner",
      "Centralised billing & seat management",
      "Custom learning paths for your team",
      "Manager dashboards & reporting",
      "Dedicated success manager",
      "SSO and audit logs",
    ],
  },
];

const faqs = [
  { q: "Can I cancel anytime?", a: "Yes. Cancel from your profile in one click. We'll prorate any unused time." },
  { q: "Do you offer student discounts?", a: "Verified students get 50% off Pro Learner. Email us with your .edu address." },
  { q: "Is my payment information secure?", a: "All payments are processed by PCI-compliant gateways. We never store card numbers on our servers." },
  { q: "Can I switch between plans?", a: "Yes — upgrade or downgrade at any time. Changes take effect at the next billing cycle." },
];

export default function Pricing() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Pricing"
        title="Simple plans. Real outcomes."
        subtitle="Start free. Upgrade when you're ready. Pay only for what you actually use."
      />

      <section className="mx-auto max-w-7xl px-4 md:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <article
              key={t.name}
              className={`relative rounded-2xl border p-6 md:p-8 flex flex-col ${
                t.highlight
                  ? "border-primary bg-gradient-to-b from-primary/5 to-card shadow-xl shadow-primary/10 scale-[1.02]"
                  : "border-border bg-card"
              }`}
            >
              {t.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  <Sparkles className="h-3 w-3" /> {t.badge}
                </span>
              )}
              <h3 className="text-lg font-bold">{t.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">{t.price}</span>
                <span className="text-sm text-muted-foreground">{t.cadence}</span>
              </div>

              <Link href={t.cta.href} className="mt-6">
                <Button
                  size="lg"
                  className={`w-full ${
                    t.highlight ? "bg-primary text-primary-foreground hover:opacity-90" : ""
                  }`}
                  variant={t.highlight ? "default" : "outline"}
                >
                  {t.cta.label}
                </Button>
              </Link>

              <ul className="mt-6 space-y-2.5 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-foreground/80">{f}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-muted/30 border-y border-border py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-center">Pricing FAQs</h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border bg-card p-5">
                <summary className="cursor-pointer list-none flex items-center justify-between font-semibold text-sm">
                  {f.q}
                  <span className="text-primary group-open:rotate-45 transition-transform text-lg leading-none">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
