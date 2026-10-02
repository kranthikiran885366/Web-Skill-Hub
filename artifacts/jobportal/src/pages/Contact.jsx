import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import FieldError from "@/components/common/FieldError.jsx";
import { contactSchema } from "@/utils/validation.js";
import { Mail, MapPin, Phone, MessageSquare, CheckCircle2, Send } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export default function Contact() {
  const { toast } = useToast();
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  async function onSubmit(data) {
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = payload?.error?.message || "Submission failed. Please try again.";
        if (res.status === 429) {
          toast({ title: "Too many submissions", description: "Please wait before sending another message.", variant: "destructive" });
        } else {
          setError("root", { message: msg });
          toast({ title: "Couldn't send message", description: msg, variant: "destructive" });
        }
        return;
      }
      toast({ title: "Message sent", description: "We've received your message and will be in touch." });
      setDone(true);
      reset();
    } catch {
      toast({ title: "Network error", description: "Check your connection and try again.", variant: "destructive" });
    }
  }

  const message = watch("message", "");

  return (
    <PageShell>
      <PageHeader
        eyebrow="Contact"
        title="Contact LaunchGrid"
        subtitle="Questions about opportunities, feedback, or partnership enquiries? We'd love to hear from you."
      />
      <section className="mx-auto max-w-6xl px-4 md:px-8 py-12">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10">
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            {done ? (
              <div className="text-center py-8">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-100 grid place-items-center">
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                </div>
                <h2 className="mt-5 text-2xl font-bold">Message received</h2>
                <p className="mt-2 text-muted-foreground">We'll get back to you as soon as possible.</p>
                <Button className="mt-6" variant="outline" onClick={() => setDone(false)}>Send another message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <h2 className="text-xl font-bold inline-flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" /> Send us a message
                </h2>
                {errors.root && (
                  <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Your name</Label>
                    <Input id="name" placeholder="Aman Verma" className="mt-1.5" aria-invalid={errors.name ? "true" : undefined} {...register("name")} />
                    <FieldError message={errors.name?.message} />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="you@example.com" className="mt-1.5" aria-invalid={errors.email ? "true" : undefined} {...register("email")} />
                    <FieldError message={errors.email?.message} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" placeholder="How can we help?" className="mt-1.5" aria-invalid={errors.subject ? "true" : undefined} {...register("subject")} />
                  <FieldError message={errors.subject?.message} />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" rows={6} placeholder="Tell us a bit about what you need..." className="mt-1.5" aria-invalid={errors.message ? "true" : undefined} {...register("message")} />
                  <div className="mt-1 flex justify-between">
                    <FieldError message={errors.message?.message} />
                    <span className="text-xs text-muted-foreground ml-auto">{(message || "").length}/2000</span>
                  </div>
                </div>
                <Button type="submit" disabled={isSubmitting} size="lg" className="bg-primary text-primary-foreground gap-2">
                  <Send className="h-4 w-4" /> {isSubmitting ? "Sending..." : "Send message"}
                </Button>
              </form>
            )}
          </div>
          <aside className="space-y-4">
            {[
              { icon: Mail, title: "Email", lines: ["hello@launchgrid.in", "We respond within 1–2 business days"] },
              { icon: Phone, title: "Phone", lines: ["Not available", "Use email or the contact form"] },
              { icon: MapPin, title: "Location", lines: ["India", "Remote-first team"] },
            ].map((c) => (
              <div key={c.title} className="rounded-xl border border-border bg-card p-5">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-semibold">{c.title}</h3>
                {c.lines.map((l) => <p key={l} className="text-sm text-muted-foreground mt-1">{l}</p>)}
              </div>
            ))}
            <div className="rounded-xl border border-border bg-gradient-to-br from-primary/10 to-secondary/10 p-5">
              <h3 className="font-semibold">Looking for fast answers?</h3>
              <p className="text-sm text-muted-foreground mt-1">Most questions are already answered in our help center.</p>
              <a href="/faq" className="mt-3 inline-flex items-center text-sm font-semibold text-primary hover:underline">Visit Help & FAQ →</a>
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
