import { useState } from "react";
import { Link, useLocation } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth.js";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Presentation, ArrowRight } from "lucide-react";

export default function Signup() {
  const [, setLocation] = useLocation();
  const { signup } = useAuth();
  const { toast } = useToast();
  const [role, setRole] = useState("seeker");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const u = signup({ ...form, role });
      toast({ title: `Welcome, ${u.name.split(" ")[0]}!`, description: "Your account is ready." });
      setLocation(role === "recruiter" ? "/dashboard" : "/courses");
    } catch (err) {
      toast({ title: "Couldn't sign up", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell footer={false}>
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
        <div className="relative hidden lg:flex items-center justify-center bg-gradient-to-br from-secondary/15 via-primary/10 to-secondary/5 p-10 overflow-hidden">
          <div aria-hidden className="absolute top-10 left-10 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div aria-hidden className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative max-w-md">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-card shadow-lg">
              <img src={import.meta.env.BASE_URL + "connect2code-logo.png"} alt="Connect2Code" className="h-10 w-10 object-contain" />
            </div>
            <h2 className="mt-6 text-3xl font-bold">Join Connect2Code in 30 seconds</h2>
            <p className="mt-3 text-muted-foreground">Create your free account and unlock smart course matches, enrolment tracking and curated provider insights.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "Enrol in hundreds of courses with one profile",
                "Save courses and revisit them anytime",
                "Get notified when providers launch new cohorts",
                "Instructors: publish your first course free",
              ].map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md">
            <h1 className="text-3xl font-bold">Create your account</h1>
            <p className="mt-2 text-muted-foreground text-sm">Free forever for learners.</p>

            <div className="mt-8 grid grid-cols-2 gap-2 rounded-xl border border-border bg-muted/40 p-1.5">
              <button type="button" onClick={() => setRole("seeker")} className={`rounded-lg py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "seeker" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <GraduationCap className="h-4 w-4" /> Learner
              </button>
              <button type="button" onClick={() => setRole("recruiter")} className={`rounded-lg py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "recruiter" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <Presentation className="h-4 w-4" /> Instructor
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder={role === "recruiter" ? "Priya Sharma" : "Aman Verma"} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required minLength={6} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 6 characters" className="mt-1.5" />
              </div>
              <Button type="submit" disabled={submitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
                {submitting ? "Creating..." : <>Create account <ArrowRight className="h-4 w-4" /></>}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                By creating an account, you agree to our <a href="#" className="underline">terms</a> and <a href="#" className="underline">privacy policy</a>.
              </p>
            </form>

            <p className="mt-6 text-sm text-muted-foreground text-center">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
