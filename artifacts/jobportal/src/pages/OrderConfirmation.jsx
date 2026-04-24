import { Link, useSearch } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth.js";
import { getOrders } from "@/services/cartService.js";
import { CheckCircle2, Calendar, Mail, ArrowRight } from "lucide-react";

export default function OrderConfirmation() {
  const search = useSearch();
  const orderId = new URLSearchParams(search).get("id");
  const { user } = useAuth();
  const order = user ? getOrders(user.id).find((o) => o.id === orderId) : null;

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-4 md:px-8 py-16 text-center">
        <div className="mx-auto h-20 w-20 rounded-full bg-emerald-100 grid place-items-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>
        <h1 className="mt-6 text-3xl md:text-4xl font-bold">Order confirmed!</h1>
        <p className="mt-3 text-muted-foreground">
          You're enrolled in all your courses. We've emailed a receipt to <span className="font-medium text-foreground">{user?.email}</span>.
        </p>

        {order && (
          <div className="mt-8 rounded-xl border border-border bg-card p-6 text-left">
            <div className="flex justify-between items-start gap-4 flex-wrap pb-4 border-b border-border">
              <div>
                <p className="text-xs uppercase font-semibold text-muted-foreground">Order ID</p>
                <p className="font-mono text-sm">{order.id}</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase font-semibold text-muted-foreground">Total paid</p>
                <p className="font-bold text-lg">₹{order.total.toLocaleString("en-IN")}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {order.items.map((it) => (
                <li key={it.id} className="flex justify-between gap-3 text-sm">
                  <Link href={`/courses/${it.id}`} className="hover:text-primary line-clamp-1 flex-1">{it.title}</Link>
                  <span className="font-medium flex-shrink-0">{it.price === 0 ? "Free" : `₹${it.price.toLocaleString("en-IN")}`}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-4 border-t border-border grid sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Placed {new Date(order.placedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
              <p className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Receipt sent to {user.email}</p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/my-learning"><Button size="lg" className="bg-primary text-primary-foreground gap-2">Go to My Learning <ArrowRight className="h-4 w-4" /></Button></Link>
          <Link href="/courses"><Button size="lg" variant="outline">Keep browsing</Button></Link>
        </div>
      </div>
    </PageShell>
  );
}
