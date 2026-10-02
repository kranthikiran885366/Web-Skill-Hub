import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useApplications, useJobs } from "@/hooks/useJobsData.js";
import { useCompanies } from "@/hooks/useCompanies.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CompanyLogo from "@/components/common/CompanyLogo.jsx";
import { getProgress, getOverallProgress } from "@/services/progressService.js";
import { GraduationCap, Play, BookOpen, Clock, TrendingUp, Award } from "lucide-react";

export default function MyLearning() {
  const { user } = useAuth();
  const allJobs = useJobs();
  const companies = useCompanies();
  const { apps } = useApplications(user?.id);
  const courses = apps.map((a) => allJobs.find((j) => j.id === a.jobId)).filter(Boolean);

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Sign in to see your learning</h1>
          <p className="mt-2 text-muted-foreground">Track every course you've enrolled in, in one place.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Sign up</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const overall = getOverallProgress(user.id, courses.map((c) => c.id));
  const inProgress = courses.filter((c) => {
    const p = getProgress(user.id, c.id);
    return p.percent > 0 && p.percent < 100;
  });
  const completed = courses.filter((c) => getProgress(user.id, c.id).percent >= 100);
  const notStarted = courses.filter((c) => getProgress(user.id, c.id).percent === 0);

  const stats = [
    { label: "Enrolled courses", value: courses.length, icon: BookOpen },
    { label: "In progress", value: inProgress.length, icon: Play },
    { label: "Completed", value: completed.length, icon: Award },
    { label: "Overall progress", value: `${overall}%`, icon: TrendingUp },
  ];

  return (
    <PageShell>
      <PageHeader
        eyebrow="My learning"
        title={`Welcome back, ${user.name.split(" ")[0]}!`}
        subtitle={courses.length === 0 ? "You haven't enrolled in any courses yet — find your first one below." : "Pick up where you left off."}
      />

      {courses.length === 0 ? (
        <div className="mx-auto max-w-3xl px-4 md:px-8 py-12">
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 font-semibold">Find your first course</h3>
            <p className="mt-1 text-sm text-muted-foreground">Browse 900+ courses across 8 categories.</p>
            <Link href="/courses"><Button className="mt-5 bg-primary text-primary-foreground">Browse courses</Button></Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-12 space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
                    <s.icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold">{s.value}</p>
              </div>
            ))}
          </div>

          {inProgress.length > 0 && (
            <Section title="Continue learning" subtitle="Pick up exactly where you left off.">
              <div className="grid md:grid-cols-2 gap-4">
                {inProgress.map((c) => <CourseProgressCard key={c.id} course={c} userId={user.id} />)}
              </div>
            </Section>
          )}

          {notStarted.length > 0 && (
            <Section title="Not started yet" subtitle="Kick off when you're ready.">
              <div className="grid md:grid-cols-2 gap-4">
                {notStarted.map((c) => <CourseProgressCard key={c.id} course={c} userId={user.id} />)}
              </div>
            </Section>
          )}

          {completed.length > 0 && (
            <Section title="Completed" subtitle="Look at you, knowledge collector.">
              <div className="grid md:grid-cols-2 gap-4">
                {completed.map((c) => <CourseProgressCard key={c.id} course={c} userId={user.id} />)}
              </div>
            </Section>
          )}
        </div>
      )}
    </PageShell>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function CourseProgressCard({ course, userId }) {
  const company = companies.find((c) => c.id === course.companyId);
  const p = getProgress(userId, course.id);
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <CompanyLogo company={company} size="md" />
        <div className="flex-1 min-w-0">
          <Link href={`/courses/${course.id}`} className="font-semibold hover:text-primary line-clamp-1">{course.title}</Link>
          <p className="text-sm text-muted-foreground">{course.company}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="text-xs">{course.workMode}</Badge>
            <Badge variant="outline" className="text-xs inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {course.experience.max} weeks</Badge>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium">{p.percent}% complete</span>
          <span className="text-muted-foreground">{p.completed.length} lessons</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary transition-all" style={{ width: `${p.percent}%` }} />
        </div>
      </div>
      <Link href={`/learn/${course.id}`}>
        <Button className="mt-4 w-full bg-primary text-primary-foreground gap-2">
          <Play className="h-4 w-4" /> {p.percent === 0 ? "Start course" : p.percent === 100 ? "Revisit course" : "Continue"}
        </Button>
      </Link>
    </article>
  );
}
