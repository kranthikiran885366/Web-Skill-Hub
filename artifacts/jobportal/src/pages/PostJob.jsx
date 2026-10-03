import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { getAuthToken } from "@/services/authService.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2 } from "lucide-react";
import FieldError from "@/components/common/FieldError.jsx";
import { opportunitySchema } from "@/utils/validation.js";
import { useSiteContent } from "@/services/siteContentService.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export default function PostJob() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { locations, categories, pageHeaders } = useSiteContent();
  const pageCopy = pageHeaders["/post-opportunity"] || {};

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(opportunitySchema),
    mode: "onTouched",
    defaultValues: {
      title: "",
      company: user?.company || "",
      companyId: "",
      location: "",
      workMode: "",
      type: "",
      level: "Not specified",
      category: "",
      durationMin: 0,
      durationMax: 0,
      graduationYears: "",
      degreeBranch: "",
      cgpaBacklogs: "",
      priceMin: 0,
      priceMax: 0,
      skills: "",
      description: "",
      requirements: "",
      applicationUrl: "",
      sourceUrl: "",
      deadline: "",
    },
  });

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Employer access required</h1>
          <p className="mt-2 text-muted-foreground">Sign in with an employer account to submit an opportunity.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create employer account</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (user.role !== "recruiter" && user.role !== "admin") {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Employer access required</h1>
          <p className="mt-2 text-muted-foreground">Opportunity publishing is reserved for employer accounts.</p>
          <Link href="/jobs"><Button className="mt-6 bg-primary text-primary-foreground">Browse opportunities</Button></Link>
        </div>
      </PageShell>
    );
  }

  const w = watch();

  async function onSubmit(form) {
    const token = getAuthToken();
    try {
      const res = await fetch(`${API_URL}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: form.title,
          companyId: form.companyId || undefined,
          location: form.location,
          workMode: form.workMode,
          type: form.type,
          level: form.level,
          category: form.category,
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
          description: form.description,
          requirements: form.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
          experience: form.durationMin === 0 && form.durationMax === 0
            ? null
            : { min: form.durationMin, max: form.durationMax },
          graduationYears: form.graduationYears.split(",").map((year) => year.trim()).filter(Boolean).map(Number),
          degreeBranch: form.degreeBranch,
          cgpaBacklogs: form.cgpaBacklogs,
          applicationUrl: form.applicationUrl.trim(),
          sourceUrl: form.sourceUrl.trim() || undefined,
          deadline: form.deadline || undefined,
          compensationLabel: form.priceMin || form.priceMax
            ? `₹${Number(form.priceMin).toLocaleString("en-IN")}–₹${Number(form.priceMax).toLocaleString("en-IN")} per year`
            : "Not specified",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error?.message || "Failed to post opportunity.";
        toast({ title: "Couldn't post opportunity", description: msg, variant: "destructive" });
        return;
      }
      toast({
        title: user.role === "admin" ? "Opportunity published" : "Opportunity submitted",
        description: user.role === "admin" ? "It is now live on LaunchGrid." : "It will appear on LaunchGrid after admin review.",
      });
      setLocation("/jobs");
    } catch {
      toast({ title: "Network error", description: "Check your connection and try again.", variant: "destructive" });
    }
  }

  function onInvalid() {
    toast({ title: "Please fix the highlighted fields", description: "We've highlighted what needs your attention.", variant: "destructive" });
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-3xl px-4 md:px-8 py-10">
          <h1 className="text-3xl font-bold">{pageCopy.title || "Post an opportunity"}</h1>
          <p className="mt-2 text-muted-foreground">{pageCopy.subtitle || "Add clear role details, eligibility and the employer's official application link."}</p>
          <p className="mt-2 text-xs text-muted-foreground">{user.role === "admin" ? "Administrator submissions publish immediately." : "Opportunities require admin review before going live."}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="mx-auto max-w-3xl px-4 md:px-8 py-10 space-y-8">
        <Section title="Basic information">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field className="sm:col-span-2" label="Job or opportunity title" required error={errors.title?.message}>
              <Input placeholder="Software Engineer — New Graduate" aria-invalid={errors.title ? "true" : undefined} {...register("title")} />
            </Field>
            <Field label="Company or organization" required error={errors.company?.message}>
              <Input placeholder="Employer name" aria-invalid={errors.company ? "true" : undefined} {...register("company")} />
            </Field>
          </div>
        </Section>

        <Section title="Opportunity details">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Location" required error={errors.location?.message}>
              <Select value={w.location} onValueChange={(v) => setValue("location", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Pick a location" /></SelectTrigger>
                <SelectContent>{locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Work mode" required error={errors.workMode?.message}>
              <Select value={w.workMode} onValueChange={(v) => setValue("workMode", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Pick a work mode" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="On-site">On-site</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Opportunity type" required error={errors.type?.message}>
              <Select value={w.type} onValueChange={(v) => setValue("type", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Pick a type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                  <SelectItem value="Graduate Program">Graduate program</SelectItem>
                  <SelectItem value="Apprenticeship">Apprenticeship</SelectItem>
                  <SelectItem value="Hackathon">Hackathon</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Experience or candidate group" required error={errors.level?.message}>
              <Select value={w.level} onValueChange={(v) => setValue("level", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Freshers">Freshers</SelectItem>
                  <SelectItem value="Students">Students</SelectItem>
                  <SelectItem value="0–2 years">0–2 years</SelectItem>
                  <SelectItem value="Not specified">Not specified</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Category" required className="sm:col-span-2" error={errors.category?.message}>
              <Select value={w.category} onValueChange={(v) => setValue("category", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Pick a career area" /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Experience and compensation">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Minimum experience (years; 0 = not specified)" error={errors.durationMin?.message}>
              <Input type="number" min={0} max={50} aria-invalid={errors.durationMin ? "true" : undefined} {...register("durationMin", { valueAsNumber: true })} />
            </Field>
            <Field label="Maximum experience (years; 0 = not specified)" error={errors.durationMax?.message}>
              <Input type="number" min={0} max={50} aria-invalid={errors.durationMax ? "true" : undefined} {...register("durationMax", { valueAsNumber: true })} />
            </Field>
            <Field label="Graduation batch years (comma-separated)" error={errors.graduationYears?.message}>
              <Input placeholder="2025, 2026" aria-invalid={errors.graduationYears ? "true" : undefined} {...register("graduationYears")} />
            </Field>
            <Field label="Eligible degree and branch" error={errors.degreeBranch?.message}>
              <Input placeholder="B.Tech, Computer Science or related branch" aria-invalid={errors.degreeBranch ? "true" : undefined} {...register("degreeBranch")} />
            </Field>
            <Field label="CGPA and backlog criteria" error={errors.cgpaBacklogs?.message}>
              <Input placeholder="Minimum CGPA; active or history of backlogs" aria-invalid={errors.cgpaBacklogs ? "true" : undefined} {...register("cgpaBacklogs")} />
            </Field>
            <Field label="Minimum annual salary (INR; 0 = not specified)" error={errors.priceMin?.message}>
              <Input type="number" min={0} max={100000000} aria-invalid={errors.priceMin ? "true" : undefined} {...register("priceMin", { valueAsNumber: true })} />
            </Field>
            <Field label="Maximum annual salary (INR; 0 = not specified)" error={errors.priceMax?.message}>
              <Input type="number" min={0} max={100000000} aria-invalid={errors.priceMax ? "true" : undefined} {...register("priceMax", { valueAsNumber: true })} />
            </Field>
          </div>
        </Section>

        <Section title="Role description and eligibility">
          <Field label="Skills or qualifications (comma separated)" required error={errors.skills?.message}>
            <Input placeholder="Python, SQL, data analysis" aria-invalid={errors.skills ? "true" : undefined} {...register("skills")} />
          </Field>
          <Field label="Role overview" required error={errors.description?.message}>
            <Textarea rows={5} placeholder="Describe the role and responsibilities. Do not add information that is not confirmed." aria-invalid={errors.description ? "true" : undefined} {...register("description")} />
            <p className="mt-1 text-xs text-muted-foreground">{(w.description || "").length}/2000 characters</p>
          </Field>
          <Field label="Eligibility and requirements (one per line)" required error={errors.requirements?.message}>
            <Textarea
              rows={5}
              placeholder={"Degree and branch: Not specified\nGraduation batch: Not specified\nCGPA and backlog criteria: Not specified"}
              aria-invalid={errors.requirements ? "true" : undefined}
              {...register("requirements")}
            />
          </Field>
        </Section>

        <Section title="Application and important dates">
          <Field label="Official application URL" required error={errors.applicationUrl?.message}>
            <Input type="url" placeholder="https://company.com/careers/role" aria-invalid={errors.applicationUrl ? "true" : undefined} {...register("applicationUrl")} />
          </Field>
          <Field label="Source URL (if different from application page)" error={errors.sourceUrl?.message}>
            <Input type="url" placeholder="https://company.com/careers" aria-invalid={errors.sourceUrl ? "true" : undefined} {...register("sourceUrl")} />
          </Field>
          <Field label="Application deadline" error={errors.deadline?.message}>
            <Input type="date" aria-invalid={errors.deadline ? "true" : undefined} {...register("deadline")} />
          </Field>
        </Section>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Direct employer application link required
          </p>
          <Button type="submit" size="lg" disabled={isSubmitting} className="bg-primary text-primary-foreground hover:opacity-90 px-8">
            {isSubmitting ? "Posting..." : "Post opportunity"}
          </Button>
        </div>
      </form>
    </PageShell>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold border-b border-border pb-2">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children, required, className = "", error }) {
  return (
    <div className={className}>
      <Label>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      <div className="mt-1.5">{children}</div>
      <FieldError message={error} />
    </div>
  );
}
