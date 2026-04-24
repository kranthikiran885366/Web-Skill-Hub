import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createJob } from "@/services/jobService.js";
import { useToast } from "@/hooks/use-toast";
import { locations } from "@/data/locations.js";
import { categories } from "@/data/categories.js";
import { companies } from "@/data/companies.js";
import { CheckCircle2 } from "lucide-react";
import FieldError from "@/components/common/FieldError.jsx";
import { courseSchema } from "@/utils/validation.js";

export default function PostJob() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(courseSchema),
    mode: "onTouched",
    defaultValues: {
      title: "",
      company: user?.company || "",
      companyId: "",
      location: "Online — Live",
      workMode: "Live",
      type: "Course",
      level: "Intermediate",
      category: "web-development",
      durationMin: 8,
      durationMax: 8,
      priceMin: 9999,
      priceMax: 9999,
      skills: "",
      description: "",
      requirements: "",
    },
  });

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to create a course</h1>
          <p className="mt-2 text-muted-foreground">Instructors can publish courses for free in under 2 minutes.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create instructor account</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const w = watch();

  function onSubmit(form) {
    const newJob = createJob({
      title: form.title,
      company: form.company,
      companyId: form.companyId || form.company.toLowerCase().replace(/\s+/g, "-"),
      location: form.location,
      workMode: form.workMode,
      type: form.type,
      level: form.level,
      category: form.category,
      experience: { min: Number(form.durationMin), max: Number(form.durationMax) },
      salary: { min: Number(form.priceMin), max: Number(form.priceMax), currency: "INR" },
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      description: form.description,
      requirements: form.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
      postedBy: user.id,
    });
    toast({ title: "Course published!", description: "Your course is now live and learners can enrol." });
    setLocation(`/courses/${newJob.id}`);
  }

  function onInvalid() {
    toast({
      title: "Please fix the highlighted fields",
      description: "We've highlighted what needs your attention.",
      variant: "destructive",
    });
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-3xl px-4 md:px-8 py-10">
          <h1 className="text-3xl font-bold">Create a new course</h1>
          <p className="mt-2 text-muted-foreground">Fill in the details below and your course will go live instantly.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="mx-auto max-w-3xl px-4 md:px-8 py-10 space-y-8">
        <Section title="Basic information">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field className="sm:col-span-2" label="Course title" required error={errors.title?.message}>
              <Input placeholder="Full-Stack Web Development with React & Node" aria-invalid={errors.title ? "true" : undefined} {...register("title")} />
            </Field>
            <Field label="Provider name" required error={errors.company?.message}>
              <Input placeholder="Connect2Code Academy" aria-invalid={errors.company ? "true" : undefined} {...register("company")} />
            </Field>
            <Field label="Use existing provider">
              <Select value={w.companyId} onValueChange={(v) => {
                const c = companies.find((x) => x.id === v);
                setValue("companyId", v);
                if (c) setValue("company", c.name, { shouldValidate: true });
              }}>
                <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                <SelectContent>
                  {companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Course details">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Location" required error={errors.location?.message}>
              <Select value={w.location} onValueChange={(v) => setValue("location", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Format" required error={errors.workMode?.message}>
              <Select value={w.workMode} onValueChange={(v) => setValue("workMode", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Live">Live</SelectItem>
                  <SelectItem value="Self-paced">Self-paced</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Program type" required error={errors.type?.message}>
              <Select value={w.type} onValueChange={(v) => setValue("type", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Course">Course</SelectItem>
                  <SelectItem value="Bootcamp">Bootcamp</SelectItem>
                  <SelectItem value="Workshop">Workshop</SelectItem>
                  <SelectItem value="Certification">Certification</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Level" required error={errors.level?.message}>
              <Select value={w.level} onValueChange={(v) => setValue("level", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Category" required className="sm:col-span-2" error={errors.category?.message}>
              <Select value={w.category} onValueChange={(v) => setValue("category", v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Duration and price">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Min duration (weeks)" error={errors.durationMin?.message}>
              <Input type="number" min={1} max={104} aria-invalid={errors.durationMin ? "true" : undefined} {...register("durationMin", { valueAsNumber: true })} />
            </Field>
            <Field label="Max duration (weeks)" error={errors.durationMax?.message}>
              <Input type="number" min={1} max={104} aria-invalid={errors.durationMax ? "true" : undefined} {...register("durationMax", { valueAsNumber: true })} />
            </Field>
            <Field label="Min price (INR)" error={errors.priceMin?.message}>
              <Input type="number" min={0} max={500000} aria-invalid={errors.priceMin ? "true" : undefined} {...register("priceMin", { valueAsNumber: true })} />
            </Field>
            <Field label="Max price (INR) · 0 = free" error={errors.priceMax?.message}>
              <Input type="number" min={0} max={500000} aria-invalid={errors.priceMax ? "true" : undefined} {...register("priceMax", { valueAsNumber: true })} />
            </Field>
          </div>
        </Section>

        <Section title="Curriculum">
          <Field label="Topics covered (comma separated)" required error={errors.skills?.message}>
            <Input placeholder="React, Node.js, MongoDB, Tailwind" aria-invalid={errors.skills ? "true" : undefined} {...register("skills")} />
          </Field>
          <Field label="About the course" required error={errors.description?.message}>
            <Textarea rows={5} placeholder="What will learners build, learn and walk away with?" aria-invalid={errors.description ? "true" : undefined} {...register("description")} />
            <p className="mt-1 text-xs text-muted-foreground">{(w.description || "").length}/2000 characters</p>
          </Field>
          <Field label="Prerequisites (one per line)" required error={errors.requirements?.message}>
            <Textarea
              rows={5}
              placeholder={"Comfortable with HTML, CSS and basic JavaScript\n8-10 hours per week\nA laptop with at least 8GB RAM"}
              aria-invalid={errors.requirements ? "true" : undefined}
              {...register("requirements")}
            />
          </Field>
        </Section>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Free to publish · Live in seconds
          </p>
          <Button type="submit" size="lg" disabled={isSubmitting} className="bg-primary text-primary-foreground hover:opacity-90 px-8">
            {isSubmitting ? "Publishing..." : "Publish course"}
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
