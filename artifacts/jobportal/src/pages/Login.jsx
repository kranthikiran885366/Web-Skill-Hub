import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth.js";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const next = new URLSearchParams(search).get("next") || "/";
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const u = login({ email, password });
      toast({ title: `Welcome back, ${u.name.split(" ")[0]}` });
      setLocation(next);
    } catch (err) {
      toast({ title: "Couldn't sign in", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell footer={false}>
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md">
            <h1 className="text-3xl font-bold">Welcome back</h1>
            <p className="mt-2 text-muted-foreground text-sm">Sign in to continue learning on Connect2Code.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a href="#" className="text-xs text-primary hover:underline">Forgot?</a>
                </div>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="mt-1.5" />
              </div>
              <Button type="submit" disabled={submitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
                {submitting ? "Signing in..." : <>Sign in <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            <p className="mt-6 text-sm text-muted-foreground text-center">
              Don't have an account?{" "}
              <Link href="/signup" className="font-semibold text-primary hover:underline">Create one</Link>
            </p>
          </div>
        </div>

        <div className="relative hidden lg:flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 p-10 overflow-hidden">
          <div aria-hidden className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div aria-hidden className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div className="relative max-w-md text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-card shadow-lg">
              <img src={import.meta.env.BASE_URL + "connect2code-logo.png"} alt="Connect2Code" className="h-10 w-10 object-contain" />
            </div>
            <h2 className="mt-6 text-2xl font-bold">Your next skill is one click away</h2>
            <p className="mt-3 text-muted-foreground">Save courses, track your enrolments, and get matched with tracks built for your goals.</p>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm">
              <div><p className="text-2xl font-bold text-primary">900+</p><p className="text-muted-foreground">Courses</p></div>
              <div><p className="text-2xl font-bold text-primary">180+</p><p className="text-muted-foreground">Providers</p></div>
              <div><p className="text-2xl font-bold text-primary">1.2M</p><p className="text-muted-foreground">Learners</p></div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
