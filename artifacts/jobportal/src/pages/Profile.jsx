import { useState } from "react";
import { Link, useLocation } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useApplications, useSavedJobs, useJobs } from "@/hooks/useJobsData.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Mail, MapPin, Pencil, Save, X, GraduationCap, Bookmark, FileText } from "lucide-react";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const allJobs = useJobs();
  const { ids: savedIds } = useSavedJobs(user?.id);
  const { apps } = useApplications(user?.id);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => ({
    name: user?.name || "",
    headline: user?.headline || "",
    location: user?.location || "",
    skills: (user?.skills || []).join(", "),
    summary: user?.summary || "",
  }));

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Sign in to view your profile</h1>
          <p className="mt-2 text-muted-foreground">Create a free account to track enrolments and save courses.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Sign up</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const savedJobs = allJobs.filter((j) => savedIds.includes(j.id));
  const appliedJobs = apps.map((a) => ({ app: a, job: allJobs.find((j) => j.id === a.jobId) })).filter((x) => x.job);

  function initials(name) {
    return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  }

  function handleSave() {
    const skills = draft.skills.split(",").map((s) => s.trim()).filter(Boolean);
    updateProfile({
      name: draft.name,
      headline: draft.headline,
      location: draft.location,
      skills,
      summary: draft.summary,
    });
    toast({ title: "Profile updated" });
    setEditing(false);
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-5xl px-4 md:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-5">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{user.name}</h1>
                <p className="mt-1 text-muted-foreground">{user.headline || (user.role === "recruiter" ? "Instructor" : "Lifelong learner")}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Mail className="h-4 w-4" />{user.email}</span>
                  {user.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{user.location}</span>}
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={() => setEditing((v) => !v)} className="gap-2">
              {editing ? <><X className="h-4 w-4" /> Cancel</> : <><Pencil className="h-4 w-4" /> Edit profile</>}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 md:px-8 py-10">
        {editing && (
          <div className="rounded-xl border border-border bg-card p-6 mb-8">
            <h2 className="text-lg font-semibold">Edit your profile</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="headline">Headline</Label>
                <Input id="headline" value={draft.headline} onChange={(e) => setDraft({ ...draft, headline: e.target.value })} placeholder="Aspiring full-stack developer" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="Bangalore" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="skills">Topics of interest (comma separated)</Label>
                <Input id="skills" value={draft.skills} onChange={(e) => setDraft({ ...draft, skills: e.target.value })} placeholder="React, System Design, Product" className="mt-1.5" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="summary">About</Label>
                <Textarea id="summary" rows={4} value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} placeholder="Tell instructors a little about your goals..." className="mt-1.5" />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-primary text-primary-foreground gap-2"><Save className="h-4 w-4" /> Save changes</Button>
            </div>
          </div>
        )}

        <Tabs defaultValue={user.role === "recruiter" ? "about" : "applied"} className="w-full">
          <TabsList>
            <TabsTrigger value="about" className="gap-2"><FileText className="h-4 w-4" /> About</TabsTrigger>
            <TabsTrigger value="applied" className="gap-2"><GraduationCap className="h-4 w-4" /> Enrolled ({appliedJobs.length})</TabsTrigger>
            <TabsTrigger value="saved" className="gap-2"><Bookmark className="h-4 w-4" /> Saved ({savedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="mt-6 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-semibold">About</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{user.summary || "Add a short summary about yourself so instructors can recommend the right courses for you."}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-semibold">Topics of interest</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(user.skills && user.skills.length > 0) ? user.skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-sm font-normal py-1.5 px-3">{s}</Badge>
                )) : (
                  <p className="text-sm text-muted-foreground">Add your topics of interest so we can recommend the right courses.</p>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="applied" className="mt-6">
            {appliedJobs.length === 0 ? (
              <EmptyState
                title="No enrolments yet"
                hint="Browse courses and enrol in tracks you love. Your enrolments will appear here."
                cta={{ href: "/courses", label: "Browse courses" }}
              />
            ) : (
              <div className="space-y-4">
                {appliedJobs.map(({ app, job }) => (
                  <div key={app.id} className="rounded-xl border border-border bg-card p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <Link href={`/courses/${job.id}`} className="font-medium hover:text-primary">{job.title}</Link>
                      <p className="text-sm text-muted-foreground">{job.company} · {job.location}</p>
                      <p className="text-xs text-muted-foreground mt-1">Enrolled on {new Date(app.appliedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
                    </div>
                    <Badge className="bg-secondary text-secondary-foreground capitalize">{app.status === "applied" ? "enrolled" : app.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="saved" className="mt-6">
            {savedJobs.length === 0 ? (
              <EmptyState
                title="No saved courses yet"
                hint="Tap the bookmark on any course to save it for later."
                cta={{ href: "/courses", label: "Find courses" }}
              />
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {savedJobs.map((j) => <JobCard key={j.id} job={j} compact />)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageShell>
  );
}

function EmptyState({ title, hint, cta }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">{hint}</p>
      {cta && (
        <Link href={cta.href}>
          <Button className="mt-5 bg-primary text-primary-foreground">{cta.label}</Button>
        </Link>
      )}
    </div>
  );
}
