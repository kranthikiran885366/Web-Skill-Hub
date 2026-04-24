import { useState } from "react";
import { Link, useLocation } from "wouter";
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

export default function PostJob() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [form, setForm] = useState({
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

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function handleSubmit(e) {
    e.preventDefault();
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

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-3xl px-4 md:px-8 py-10">
          <h1 className="text-3xl font-bold">Create a new course</h1>
          <p className="mt-2 text-muted-foreground">Fill in the details below and your course will go live instantly.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 md:px-8 py-10 space-y-8">
        <Section title="Basic information">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field className="sm:col-span-2" label="Course title" required>
              <Input value={form.title} onChange={(e) => update("title", e.target.value)} required placeholder="Full-Stack Web Development with React & Node" />
            </Field>
            <Field label="Provider name" required>
              <Input value={form.company} onChange={(e) => update("company", e.target.value)} required placeholder="Connect2Code Academy" />
            </Field>
            <Field label="Use existing provider">
              <Select value={form.companyId} onValueChange={(v) => {
                const c = companies.find((x) => x.id === v);
                update("companyId", v);
                if (c) update("company", c.name);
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
            <Field label="Location" required>
              <Select value={form.location} onValueChange={(v) => update("location", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Format" required>
              <Select value={form.workMode} onValueChange={(v) => update("workMode", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Live">Live</SelectItem>
                  <SelectItem value="Self-paced">Self-paced</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Program type" required>
              <Select value={form.type} onValueChange={(v) => update("type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Course">Course</SelectItem>
                  <SelectItem value="Bootcamp">Bootcamp</SelectItem>
                  <SelectItem value="Workshop">Workshop</SelectItem>
                  <SelectItem value="Certification">Certification</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Level" required>
              <Select value={form.level} onValueChange={(v) => update("level", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Category" required className="sm:col-span-2">
              <Select value={form.category} onValueChange={(v) => update("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Duration and price">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Min duration (weeks)">
              <Input type="number" min={1} value={form.durationMin} onChange={(e) => update("durationMin", e.target.value)} />
            </Field>
            <Field label="Max duration (weeks)">
              <Input type="number" min={1} value={form.durationMax} onChange={(e) => update("durationMax", e.target.value)} />
            </Field>
            <Field label="Min price (INR)">
              <Input type="number" min={0} value={form.priceMin} onChange={(e) => update("priceMin", e.target.value)} />
            </Field>
            <Field label="Max price (INR) · 0 = free">
              <Input type="number" min={0} value={form.priceMax} onChange={(e) => update("priceMax", e.target.value)} />
            </Field>
          </div>
        </Section>

        <Section title="Curriculum">
          <Field label="Topics covered (comma separated)" required>
            <Input value={form.skills} onChange={(e) => update("skills", e.target.value)} required placeholder="React, Node.js, MongoDB, Tailwind" />
          </Field>
          <Field label="About the course" required>
            <Textarea rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} required placeholder="What will learners build, learn and walk away with?" />
          </Field>
          <Field label="Prerequisites (one per line)" required>
            <Textarea rows={5} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} required placeholder={"Comfortable with HTML, CSS and basic JavaScript\n8-10 hours per week\nA laptop with at least 8GB RAM"} />
          </Field>
        </Section>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Free to publish · Live in seconds
          </p>
          <Button type="submit" size="lg" className="bg-primary text-primary-foreground hover:opacity-90 px-8">
            Publish course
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

function Field({ label, children, required, className = "" }) {
  return (
    <div className={className}>
      <Label>{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
