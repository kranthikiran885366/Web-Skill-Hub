import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth.js";
import { startGoogleLogin, safeRedirectPath } from "@/services/authService.js";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import Logo from "@/components/common/Logo.jsx";
import FieldError from "@/components/common/FieldError.jsx";
import { loginSchema } from "@/utils/validation.js";
import { useSiteContent } from "@/services/siteContentService.js";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

export default function Login({ adminOnly = false } = {}) {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { pageHeaders } = useSiteContent();
  const pageCopy = pageHeaders[adminOnly ? "/admin/login" : "/login"] || {};
  const next = safeRedirectPath(new URLSearchParams(search).get("next") || (adminOnly ? "/admin" : "/"));
  const { user, loading, login, logout } = useAuth();
  const { toast } = useToast();
  const [showPw, setShowPw] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!loading && user && (!adminOnly || user.role === "admin")) {
      setLocation(adminOnly ? next : "/");
    }
  }, [adminOnly, loading, next, user, setLocation]);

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

  async function onSubmit(values) {
    try {
      const u = await login(values);
      if (adminOnly && u.role !== "admin") {
        await logout();
        toast({ title: "Admin access required", description: "This account is not authorized to access the admin workspace.", variant: "destructive" });
        return;
      }
      toast({ title: `Welcome back, ${u.name?.split(" ")[0] || "there"}!` });
      setLocation(next);
    } catch (err) {
      setError("password", { message: err.message });
      toast({ title: "Couldn't sign in", description: err.message, variant: "destructive" });
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await startGoogleLogin();
    } catch (err) {
      toast({ title: "Google sign-in unavailable", description: err.message, variant: "destructive" });
      setGoogleLoading(false);
    }
  }

  if (loading || (user && (!adminOnly || user.role === "admin"))) return null;

  if (adminOnly && user) {
    return (
      <PageShell footer={false}>
        <div className="grid min-h-[calc(100vh-68px)] place-items-center px-6 text-center">
          <div className="max-w-md">
            <h1 className="text-2xl font-bold">Admin account required</h1>
            <p className="mt-2 text-sm text-muted-foreground">You are signed in as {user.email}. Sign out to use an administrator account.</p>
            <Button className="mt-6" onClick={logout}>Sign out</Button>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell footer={false}>
      <div className="grid lg:grid-cols-2 min-h-[calc(100vh-68px)]">
        <div className="flex items-center justify-center p-6 md:p-10">
          <div className="w-full max-w-md">
            <Logo size="md" />
            <h1 className="mt-8 text-3xl font-bold">{pageCopy.title || (adminOnly ? "Administrator sign in" : "Welcome back")}</h1>
            <p className="mt-2 text-muted-foreground text-sm">{pageCopy.subtitle || (adminOnly ? "Sign in with an authorized administrator account." : "Sign in to your account to continue.")}</p>

            {!adminOnly && <Button
              type="button"
              variant="outline"
              className="mt-6 w-full gap-3 h-11"
              onClick={handleGoogle}
              disabled={googleLoading}
            >
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Continue with Google
            </Button>}

            {!adminOnly && <div className="mt-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or sign in with email</span>
              <span className="h-px flex-1 bg-border" />
            </div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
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
              <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2 h-11">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sign in <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>

            {!adminOnly && <p className="mt-6 text-sm text-muted-foreground text-center">
              Don't have an account?{" "}
              <Link href="/signup" className="font-semibold text-primary hover:underline">Create one</Link>
            </p>}
          </div>
        </div>

        <div className="relative hidden lg:flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 p-10 overflow-hidden">
          <div aria-hidden className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div aria-hidden className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div className="relative max-w-md text-center">
            <Logo size="xl" showText={false} className="justify-center" />
            <h2 className="mt-6 text-2xl font-bold">Your next opportunity is one click away</h2>
            <p className="mt-3 text-muted-foreground">Explore listings and apply directly through employers when an official link is available.</p>
            <div className="mt-8 grid grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl border border-border bg-card/80 p-4">
                <p className="text-2xl font-bold text-primary">10+</p>
                <p className="text-muted-foreground text-xs mt-1">Career areas</p>
              </div>
              <div className="rounded-xl border border-border bg-card/80 p-4">
                <p className="text-2xl font-bold text-primary">India</p>
                <p className="text-muted-foreground text-xs mt-1">Focused</p>
              </div>
              <div className="rounded-xl border border-border bg-card/80 p-4">
                <p className="text-2xl font-bold text-primary">Free</p>
                <p className="text-muted-foreground text-xs mt-1">Always</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export function AdminLogin() {
  return <Login adminOnly />;
}
