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
    location: "Bangalore",
    workMode: "Hybrid",
    type: "Full-time",
    category: "engineering",
    expMin: 2,
    expMax: 5,
    salaryMin: 800000,
    salaryMax: 1500000,
    skills: "",
    description: "",
    requirements: "",
  });

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to post a job</h1>
          <p className="mt-2 text-muted-foreground">Recruiters can post jobs for free in under 2 minutes.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Create recruiter account</Button></Link>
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
      category: form.category,
      experience: { min: Number(form.expMin), max: Number(form.expMax) },
      salary: { min: Number(form.salaryMin), max: Number(form.salaryMax), currency: "INR" },
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      description: form.description,
      requirements: form.requirements.split("\n").map((r) => r.trim()).filter(Boolean),
      postedBy: user.id,
    });
    toast({ title: "Job posted!", description: "Your job is now live and searchable." });
    setLocation(`/jobs/${newJob.id}`);
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-3xl px-4 md:px-8 py-10">
          <h1 className="text-3xl font-bold">Post a new job</h1>
          <p className="mt-2 text-muted-foreground">Fill in the details below and your job will be live instantly.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 md:px-8 py-10 space-y-8">
        <Section title="Basic information">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field className="sm:col-span-2" label="Job title" required>
              <Input value={form.title} onChange={(e) => update("title", e.target.value)} required placeholder="Senior Software Engineer" />
            </Field>
            <Field label="Company name" required>
              <Input value={form.company} onChange={(e) => update("company", e.target.value)} required placeholder="Acme Inc." />
            </Field>
            <Field label="Use existing company">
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

        <Section title="Role details">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Location" required>
              <Select value={form.location} onValueChange={(v) => update("location", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Work mode" required>
              <Select value={form.workMode} onValueChange={(v) => update("workMode", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Onsite">Onsite</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Job type" required>
              <Select value={form.type} onValueChange={(v) => update("type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Category" required>
              <Select value={form.category} onValueChange={(v) => update("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="Experience and compensation">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Min experience (years)">
              <Input type="number" min={0} value={form.expMin} onChange={(e) => update("expMin", e.target.value)} />
            </Field>
            <Field label="Max experience (years)">
              <Input type="number" min={0} value={form.expMax} onChange={(e) => update("expMax", e.target.value)} />
            </Field>
            <Field label="Min salary (INR per year)">
              <Input type="number" min={0} value={form.salaryMin} onChange={(e) => update("salaryMin", e.target.value)} />
            </Field>
            <Field label="Max salary (INR per year)">
              <Input type="number" min={0} value={form.salaryMax} onChange={(e) => update("salaryMax", e.target.value)} />
            </Field>
          </div>
        </Section>

        <Section title="Description">
          <Field label="Skills (comma separated)" required>
            <Input value={form.skills} onChange={(e) => update("skills", e.target.value)} required placeholder="React, TypeScript, GraphQL" />
          </Field>
          <Field label="About the role" required>
            <Textarea rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} required placeholder="What will the candidate work on? Who will they collaborate with?" />
          </Field>
          <Field label="Requirements (one per line)" required>
            <Textarea rows={5} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} required placeholder={"3+ years of React experience\nStrong CS fundamentals\nGreat communication skills"} />
          </Field>
        </Section>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Free posting · Live in seconds
          </p>
          <Button type="submit" size="lg" className="bg-primary text-primary-foreground hover:opacity-90 px-8">
            Publish job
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
