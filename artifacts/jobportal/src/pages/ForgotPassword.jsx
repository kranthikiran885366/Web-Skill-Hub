import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Logo from "@/components/common/Logo.jsx";
import FieldError from "@/components/common/FieldError.jsx";
import { forgotPasswordSchema } from "@/utils/validation.js";
import { forgotPassword } from "@/services/authService.js";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

export default function ForgotPassword() {
  const { pageHeaders } = useSiteContent();
  const pageCopy = pageHeaders["/forgot-password"] || {};
  const [sent, setSent] = useState(false);
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  });

  async function onSubmit(values) {
    setApiError("");
    try {
      await forgotPassword(values.email);
      setSent(true);
    } catch (err) {
      setApiError(err.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <PageShell footer={false}>
      <div className="min-h-[calc(100vh-68px)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Logo size="md" />
          <h1 className="mt-8 text-3xl font-bold">{sent ? "Check your email" : pageCopy.title || "Reset your password"}</h1>
          {sent ? (
            <>
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-emerald-900">Reset link sent!</p>
                    <p className="mt-1 text-sm text-emerald-800">
                      If an account exists for <span className="font-medium">{getValues("email")}</span>, you'll receive a password reset link shortly.
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Didn't get it? Check your spam folder or <button onClick={() => setSent(false)} className="text-primary font-medium hover:underline">try a different email</button>.
              </p>
              <Link href="/login" className="mt-8 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-muted-foreground text-sm">{pageCopy.subtitle || "Enter the email tied to your account and we'll send you a link to reset your password."}</p>
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1.5">
                    <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="pl-9"
                      aria-invalid={errors.email ? "true" : undefined}
                      {...register("email")}
                    />
                  </div>
                  <FieldError message={errors.email?.message} />
                </div>
                {apiError && <p role="alert" className="text-sm text-destructive">{apiError}</p>}
                <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
                  Send reset link <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
              <p className="mt-6 text-sm text-muted-foreground text-center">
                Remembered your password? <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
