import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth.js";
import { useToast } from "@/hooks/use-toast";
import { Briefcase, ArrowRight } from "lucide-react";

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
            <p className="mt-2 text-muted-foreground text-sm">Sign in to continue your job search.</p>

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
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <Briefcase className="h-8 w-8" strokeWidth={2.5} />
            </div>
            <h2 className="mt-6 text-2xl font-bold">Your next role is one search away</h2>
            <p className="mt-3 text-muted-foreground">Save jobs, track your applications, and get matched with roles built for your skills.</p>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm">
              <div><p className="text-2xl font-bold text-primary">50K+</p><p className="text-muted-foreground">Jobs</p></div>
              <div><p className="text-2xl font-bold text-primary">12K+</p><p className="text-muted-foreground">Companies</p></div>
              <div><p className="text-2xl font-bold text-primary">2.4M</p><p className="text-muted-foreground">Job seekers</p></div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
