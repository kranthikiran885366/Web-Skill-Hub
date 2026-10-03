import { useState } from "react";
import { newsletterSchema } from "@/utils/validation.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Mail } from "lucide-react";
import FieldError from "./FieldError.jsx";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export default function NewsletterForm({ variant = "default" }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), source: "website" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message || "Subscription failed. Please try again.");
        return;
      }
      setDone(true);
      setEmail("");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 flex items-center gap-2 text-sm text-emerald-800">
        <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
        <span>You're subscribed. We'll email you when new opportunities are published. Unsubscribe any time.</span>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
              aria-invalid={error ? "true" : undefined}
              className="pl-9"
              disabled={loading}
            />
          </div>
          <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:opacity-90">
            {loading ? "..." : "Subscribe"}
          </Button>
        </div>
        <FieldError message={error} />
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="email"
          placeholder="Email for opportunity updates · you@example.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
          aria-invalid={error ? "true" : undefined}
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:opacity-90 px-6">
          {loading ? "Subscribing..." : "Subscribe"}
        </Button>
      </div>
      <FieldError message={error} />
    </form>
  );
}
