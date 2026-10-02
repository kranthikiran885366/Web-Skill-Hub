import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth.js";
import { startGoogleLogin } from "@/services/authService.js";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Presentation, ArrowRight, Eye, EyeOff } from "lucide-react";
import Logo from "@/components/common/Logo.jsx";
import FieldError from "@/components/common/FieldError.jsx";
import PasswordStrength from "@/components/common/PasswordStrength.jsx";
import { signupSchema } from "@/utils/validation.js";

export default function Signup() {
  const [, setLocation] = useLocation();
  const { signup } = useAuth();
  const { toast } = useToast();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", role: "seeker", agree: false },
  });

  const role = watch("role");
  const password = watch("password");
  const agree = watch("agree");

  function onSubmit(values) {
    try {
      const u = signup({ name: values.name, email: values.email, password: values.password, role: values.role });
      toast({ title: `Welcome, ${u.name.split(" ")[0]}!`, description: "Your account is ready." });
      setLocation(values.role === "recruiter" ? "/dashboard" : "/jobs");
    } catch (err) {
      setError("email", { message: err.message });
      toast({ title: "Couldn't sign up", description: err.message, variant: "destructive" });
    }
  }

  return (
    <PageShell footer={false}>
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-68px)]">
        <div className="relative hidden lg:flex items-center justify-center bg-gradient-to-br from-secondary/15 via-primary/10 to-secondary/5 p-10 overflow-hidden">
          <div aria-hidden className="absolute top-10 left-10 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div aria-hidden className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative max-w-md">
            <Logo size="xl" showText={false} />
            <h2 className="mt-6 text-3xl font-bold">Join LaunchGrid</h2>
            <p className="mt-3 text-muted-foreground">Save opportunities or access the employer demo. Applications always go to the employer’s original page.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "Explore jobs, internships and early-career roles",
                "Save opportunities to revisit them later",
                "Check eligibility and source details",
                "Employers: add a role with its official application URL",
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
            <div className="lg:hidden mb-4">
              <Logo size="md" />
            </div>
            <h1 className="text-3xl font-bold">Create your account</h1>
            <p className="mt-2 text-muted-foreground text-sm">Create a LaunchGrid account.</p>

            <div className="mt-8 grid grid-cols-2 gap-2 rounded-xl border border-border bg-muted/40 p-1.5">
              <button
                type="button"
                onClick={() => setValue("role", "seeker", { shouldValidate: true })}
                className={`rounded-lg py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "seeker" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <GraduationCap className="h-4 w-4" /> Job seeker
              </button>
              <button
                type="button"
                onClick={() => setValue("role", "recruiter", { shouldValidate: true })}
                className={`rounded-lg py-3 text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "recruiter" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Presentation className="h-4 w-4" /> Employer
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder={role === "recruiter" ? "Priya Sharma" : "Aman Verma"}
                  className="mt-1.5"
                  aria-invalid={errors.name ? "true" : undefined}
                  {...register("name")}
                />
                <FieldError message={errors.name?.message} />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-1.5"
                  aria-invalid={errors.email ? "true" : undefined}
                  {...register("email")}
                />
                <FieldError message={errors.email?.message} />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    aria-invalid={errors.password ? "true" : undefined}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError message={errors.password?.message} />
                <PasswordStrength value={password} />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className="mt-1.5"
                  aria-invalid={errors.confirmPassword ? "true" : undefined}
                  {...register("confirmPassword")}
                />
                <FieldError message={errors.confirmPassword?.message} />
              </div>

              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <Checkbox
                  checked={agree}
                  onCheckedChange={(v) => setValue("agree", !!v, { shouldValidate: true })}
                  aria-invalid={errors.agree ? "true" : undefined}
                  className="mt-0.5"
                />
                <span className="text-muted-foreground">
                  I agree to the{" "}
                  <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link> and{" "}
                  <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                </span>
              </label>
              <FieldError message={errors.agree?.message} />

              <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
                {isSubmitting ? "Creating..." : <>Create account <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            <Button type="button" variant="outline" className="mt-6 w-full" onClick={() => startGoogleLogin().catch((error) => toast({ title: "Google sign-up unavailable", description: error.message, variant: "destructive" }))}>Continue with Google</Button>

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
