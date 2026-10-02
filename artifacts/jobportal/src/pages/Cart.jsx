import { Link, useLocation } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { useCart } from "@/hooks/useCart.js";
import { useJobs } from "@/hooks/useJobsData.js";
import { useAuth } from "@/hooks/useAuth.js";
import { useCompanies } from "@/hooks/useCompanies.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { ShoppingCart, Trash2, Tag, IndianRupee, ArrowRight, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function formatINR(n) {
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

export default function Cart() {
  const { user } = useAuth();
  const { ids, remove } = useCart(user?.id);
  const allJobs = useJobs();
  const companies = useCompanies();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const items = ids.map((id) => allJobs.find((j) => j.id === id)).filter(Boolean);
  const subtotal = items.reduce((acc, j) => acc + (j.salary?.max || 0), 0);
  const discount = subtotal > 5000 ? Math.round(subtotal * 0.15) : 0;
  const tax = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + tax;

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Sign in to view your cart</h1>
          <p className="mt-2 text-muted-foreground">Your cart is tied to your account so you can pick up where you left off.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Sign up</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Your cart"
        title={`${items.length} ${items.length === 1 ? "course" : "courses"} ready to go`}
        subtitle="Review your selection and check out securely."
      />

      <div className="mx-auto max-w-6xl px-4 md:px-8 py-12">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-muted grid place-items-center">
              <BookOpen className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">Your cart is empty</h3>
            <p className="mt-1 text-sm text-muted-foreground">Browse courses and add a few to get started.</p>
            <Link href="/courses"><Button className="mt-5 bg-primary text-primary-foreground">Browse courses</Button></Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            <div className="space-y-3">
              {items.map((j) => {
                const company = companies.find((c) => c.id === j.companyId);
                const price = j.salary?.max || 0;
                return (
                  <article key={j.id} className="rounded-xl border border-border bg-card p-4 flex items-start gap-4">
                    <CompanyLogo company={company} size="md" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/courses/${j.id}`} className="font-semibold hover:text-primary line-clamp-1">{j.title}</Link>
                      <p className="text-sm text-muted-foreground">{j.company} · {j.workMode} · {j.level}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">{j.type}</Badge>
                        <Badge variant="outline" className="text-xs">{j.experience.max} weeks</Badge>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="font-bold text-lg">{price === 0 ? "Free" : formatINR(price)}</span>
                      <button
                        onClick={() => {
                          remove(j.id);
                          toast({ title: "Removed from cart" });
                        }}
                        className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="font-semibold">Order summary</h3>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <dt className="inline-flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Bundle discount (15%)</dt>
                      <dd>− {formatINR(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between"><dt className="text-muted-foreground">GST (18%)</dt><dd>{formatINR(tax)}</dd></div>
                  <div className="border-t border-border pt-3 flex justify-between font-bold text-base">
                    <dt>Total</dt><dd className="inline-flex items-center"><IndianRupee className="h-4 w-4" />{(total).toLocaleString("en-IN")}</dd>
                  </div>
                </dl>
                <Button onClick={() => setLocation("/checkout")} size="lg" className="mt-5 w-full bg-primary text-primary-foreground gap-2">
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="mt-3 text-xs text-muted-foreground text-center">7-day no-questions-asked refund · Secure payments</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </PageShell>
  );
}
