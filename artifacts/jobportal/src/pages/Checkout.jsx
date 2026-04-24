import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/hooks/useCart.js";
import { useJobs, useApplications } from "@/hooks/useJobsData.js";
import { useAuth } from "@/hooks/useAuth.js";
import FieldError from "@/components/common/FieldError.jsx";
import { checkoutSchema } from "@/utils/validation.js";
import { createOrder } from "@/services/cartService.js";
import { CreditCard, Lock, ShieldCheck, IndianRupee } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function formatINR(n) {
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

export default function Checkout() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { ids, clear } = useCart(user?.id);
  const allJobs = useJobs();
  const { apply } = useApplications(user?.id);
  const { toast } = useToast();
  const items = ids.map((id) => allJobs.find((j) => j.id === id)).filter(Boolean);
  const subtotal = items.reduce((acc, j) => acc + (j.salary?.max || 0), 0);
  const discount = subtotal > 5000 ? Math.round(subtotal * 0.15) : 0;
  const tax = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + tax;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: user?.name || "",
      email: user?.email || "",
      phone: "",
      address: "",
      city: "",
      pincode: "",
      cardNumber: "",
      expiry: "",
      cvv: "",
      nameOnCard: user?.name || "",
    },
  });

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to check out</h1>
          <Link href="/login"><Button className="mt-5 bg-primary text-primary-foreground">Sign in</Button></Link>
        </div>
      </PageShell>
    );
  }
  if (items.length === 0) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">Add a course to your cart before checking out.</p>
          <Link href="/courses"><Button className="mt-5 bg-primary text-primary-foreground">Browse courses</Button></Link>
        </div>
      </PageShell>
    );
  }

  function onSubmit(data) {
    const order = createOrder(
      user.id,
      items.map((j) => ({ id: j.id, title: j.title, price: j.salary?.max || 0, company: j.company })),
      total,
      { ...data, cardNumber: "**** **** **** " + data.cardNumber.slice(-4) }
    );
    items.forEach((j) => {
      try { apply(j.id); } catch { /* already enrolled */ }
    });
    clear();
    toast({ title: "Order placed!", description: "You're enrolled in all courses." });
    setLocation(`/order-confirmation?id=${order.id}`);
  }

  function onInvalid() {
    toast({ title: "Please fix the highlighted fields", variant: "destructive" });
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-6xl px-4 md:px-8 py-8">
          <h1 className="text-3xl font-bold">Checkout</h1>
          <p className="mt-1 text-muted-foreground inline-flex items-center gap-1.5 text-sm">
            <Lock className="h-3.5 w-3.5" /> Secure checkout · 256-bit encryption
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="mx-auto max-w-6xl px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-8">
          <Section title="Billing details">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" error={errors.fullName?.message}>
                <Input aria-invalid={errors.fullName ? "true" : undefined} {...register("fullName")} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <Input type="email" aria-invalid={errors.email ? "true" : undefined} {...register("email")} />
              </Field>
              <Field label="Phone" error={errors.phone?.message}>
                <Input placeholder="+91 98765 43210" aria-invalid={errors.phone ? "true" : undefined} {...register("phone")} />
              </Field>
              <Field label="PIN code" error={errors.pincode?.message}>
                <Input placeholder="560034" maxLength={6} aria-invalid={errors.pincode ? "true" : undefined} {...register("pincode")} />
              </Field>
              <Field label="Address" className="sm:col-span-2" error={errors.address?.message}>
                <Input placeholder="House number, street, area" aria-invalid={errors.address ? "true" : undefined} {...register("address")} />
              </Field>
              <Field label="City" error={errors.city?.message}>
                <Input placeholder="Bangalore" aria-invalid={errors.city ? "true" : undefined} {...register("city")} />
              </Field>
            </div>
          </Section>

          <Section title="Payment">
            <div className="rounded-lg border border-border bg-muted/30 p-3 mb-4 inline-flex items-center gap-2 text-sm">
              <CreditCard className="h-4 w-4 text-primary" /> Card payment (Test mode — no real charges)
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Card number" className="sm:col-span-2" error={errors.cardNumber?.message}>
                <Input placeholder="4242 4242 4242 4242" maxLength={19} aria-invalid={errors.cardNumber ? "true" : undefined} {...register("cardNumber")} />
              </Field>
              <Field label="Expiry (MM/YY)" error={errors.expiry?.message}>
                <Input placeholder="12/28" maxLength={5} aria-invalid={errors.expiry ? "true" : undefined} {...register("expiry")} />
              </Field>
              <Field label="CVV" error={errors.cvv?.message}>
                <Input placeholder="123" maxLength={4} aria-invalid={errors.cvv ? "true" : undefined} {...register("cvv")} />
              </Field>
              <Field label="Name on card" className="sm:col-span-2" error={errors.nameOnCard?.message}>
                <Input aria-invalid={errors.nameOnCard ? "true" : undefined} {...register("nameOnCard")} />
              </Field>
            </div>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold">Order summary</h3>
            <ul className="mt-4 space-y-3 text-sm max-h-64 overflow-y-auto">
              {items.map((j) => (
                <li key={j.id} className="flex justify-between gap-3">
                  <span className="line-clamp-2 flex-1">{j.title}</span>
                  <span className="font-medium flex-shrink-0">{(j.salary?.max || 0) === 0 ? "Free" : formatINR(j.salary.max)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 pt-4 border-t border-border space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Bundle discount</dt><dd>− {formatINR(discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">GST (18%)</dt><dd>{formatINR(tax)}</dd></div>
              <div className="pt-2 border-t border-border flex justify-between font-bold text-base">
                <dt>Total</dt><dd className="inline-flex items-center"><IndianRupee className="h-4 w-4" />{total.toLocaleString("en-IN")}</dd>
              </div>
            </dl>
            <Button type="submit" disabled={isSubmitting} size="lg" className="w-full mt-5 bg-primary text-primary-foreground gap-2">
              <Lock className="h-4 w-4" /> {isSubmitting ? "Processing..." : `Pay ${formatINR(total)}`}
            </Button>
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> 7-day no-questions-asked refund
            </div>
          </div>
        </aside>
      </form>
    </PageShell>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold border-b border-border pb-2">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, error, children, className = "" }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="mt-1.5">{children}</div>
      <FieldError message={error} />
    </div>
  );
}
