import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth.js";
import { startGoogleLogin } from "@/services/authService.js";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Logo from "@/components/common/Logo.jsx";
import FieldError from "@/components/common/FieldError.jsx";
import { loginSchema } from "@/utils/validation.js";

export default function Login() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const next = new URLSearchParams(search).get("next") || "/";
  const { login } = useAuth();
  const { toast } = useToast();
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values) {
    try {
      const u = login(values);
      toast({ title: `Welcome back, ${u.name.split(" ")[0]}` });
      setLocation(next);
    } catch (err) {
      setError("password", { message: err.message });
      toast({ title: "Couldn't sign in", description: err.message, variant: "destructive" });
    }
  }

  return (
    <PageShell footer={false}>
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-68px)]">
        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md">
            <Logo size="md" />
            <h1 className="mt-8 text-3xl font-bold">Welcome back</h1>
            <p className="mt-2 text-muted-foreground text-sm">Sign in to save opportunities or manage employer demo listings.</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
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
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
                {isSubmitting ? "Signing in..." : <>Sign in <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <Button type="button" variant="outline" className="mt-6 w-full" onClick={() => startGoogleLogin().catch((error) => toast({ title: "Google sign-in unavailable", description: error.message, variant: "destructive" }))}>Continue with Google</Button>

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
            <Logo size="xl" showText={false} className="justify-center" />
            <h2 className="mt-6 text-2xl font-bold">Your next skill is one click away</h2>
            <p className="mt-3 text-muted-foreground">Explore illustrative listings and apply directly through employers when an official link is available.</p>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm">
              <div><p className="text-2xl font-bold text-primary">18</p><p className="text-muted-foreground">Sample listings</p></div>
              <div><p className="text-2xl font-bold text-primary">0</p><p className="text-muted-foreground">Verified listings</p></div>
              <div><p className="text-2xl font-bold text-primary">0</p><p className="text-muted-foreground">Application links supplied</p></div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
