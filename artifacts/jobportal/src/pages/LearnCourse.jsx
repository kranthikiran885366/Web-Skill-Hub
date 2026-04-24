import { useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useApplications } from "@/hooks/useJobsData.js";
import { getJob } from "@/services/jobService.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { buildCurriculum } from "@/data/curriculum.js";
import { getProgress, toggleLesson } from "@/services/progressService.js";
import { ArrowLeft, CheckCircle2, Circle, Play, Award, Lock } from "lucide-react";

export default function LearnCourse() {
  const [, params] = useRoute("/learn/:id");
  const id = params?.id;
  const job = useMemo(() => getJob(id), [id]);
  const { user } = useAuth();
  const { hasApplied } = useApplications(user?.id);
  const modules = useMemo(() => (job ? buildCurriculum(job) : []), [job]);
  const allLessons = useMemo(() => modules.flatMap((m) => m.lessons), [modules]);
  const [progress, setProgress] = useState(() => (user ? getProgress(user.id, id) : { completed: [], percent: 0 }));
  const [active, setActive] = useState(allLessons[0]?.id || null);

  if (!job) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Course not found</h1>
          <Link href="/courses"><Button className="mt-5">Browse courses</Button></Link>
        </div>
      </PageShell>
    );
  }
  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <Lock className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Sign in to start learning</h1>
          <Link href={`/login?next=${encodeURIComponent(`/learn/${id}`)}`}>
            <Button className="mt-5 bg-primary text-primary-foreground">Sign in</Button>
          </Link>
        </div>
      </PageShell>
    );
  }
  if (!hasApplied(id)) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <Lock className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Enrol to access this course</h1>
          <p className="mt-2 text-muted-foreground">You need to enrol in {job.title} before you can start learning.</p>
          <Link href={`/courses/${id}`}><Button className="mt-5 bg-primary text-primary-foreground">Go to course page</Button></Link>
        </div>
      </PageShell>
    );
  }

  function toggle(lessonId) {
    const next = toggleLesson(user.id, id, lessonId, allLessons.length);
    setProgress(next);
  }

  const activeLesson = allLessons.find((l) => l.id === active) || allLessons[0];

  return (
    <PageShell footer={false}>
      <div className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={`/courses/${id}`} className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{job.company}</p>
              <h1 className="font-bold line-clamp-1">{job.title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Your progress</p>
              <p className="font-bold text-lg">{progress.percent}%</p>
            </div>
            <div className="w-32 h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-6 grid lg:grid-cols-[1fr_360px] gap-6">
        <div>
          <div className="aspect-video rounded-xl bg-gradient-to-br from-foreground/90 to-foreground grid place-items-center text-background relative overflow-hidden">
            <div aria-hidden className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, white 2px, transparent 3px)", backgroundSize: "30px 30px" }} />
            <div className="relative text-center px-6">
              <button className="mx-auto h-16 w-16 rounded-full bg-primary text-primary-foreground grid place-items-center hover:scale-105 transition-transform">
                <Play className="h-7 w-7" fill="currentColor" />
              </button>
              <p className="mt-4 font-semibold">{activeLesson?.title}</p>
              <p className="text-sm opacity-80 mt-1">{activeLesson?.duration}</p>
            </div>
          </div>

          <div className="mt-6">
            <Badge variant="secondary" className="mb-2">Lesson</Badge>
            <h2 className="text-2xl font-bold">{activeLesson?.title}</h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              In this lesson you'll work through the concepts hands-on. Mark it complete once you've watched the video and finished the practice exercise. Your progress is saved automatically.
            </p>
            <div className="mt-5 flex gap-3">
              <Button onClick={() => toggle(activeLesson.id)} className="bg-primary text-primary-foreground gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {progress.completed.includes(activeLesson.id) ? "Mark as incomplete" : "Mark as complete"}
              </Button>
              {progress.percent >= 100 && (
                <Button variant="outline" className="gap-2"><Award className="h-4 w-4" /> Get certificate</Button>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto rounded-xl border border-border bg-card">
          <div className="p-4 border-b border-border">
            <p className="text-sm font-semibold">Course content</p>
            <p className="text-xs text-muted-foreground mt-0.5">{modules.length} modules · {allLessons.length} lessons</p>
          </div>
          <div className="p-2 space-y-1">
            {modules.map((m, mi) => (
              <details key={m.id} open={mi === 0} className="group">
                <summary className="cursor-pointer list-none px-3 py-2.5 rounded-md hover-elevate">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold line-clamp-1">{m.title}</p>
                    <span className="text-xs text-muted-foreground">{m.lessons.length} ·</span>
                  </div>
                </summary>
                <ul className="ml-2 mt-1 space-y-0.5">
                  {m.lessons.map((l) => {
                    const done = progress.completed.includes(l.id);
                    return (
                      <li key={l.id}>
                        <button
                          onClick={() => setActive(l.id)}
                          className={`w-full flex items-start gap-2 text-left px-3 py-2 rounded-md text-sm hover-elevate ${active === l.id ? "bg-primary/10 text-primary font-medium" : ""}`}
                        >
                          <button
                            onClick={(e) => { e.stopPropagation(); toggle(l.id); }}
                            aria-label={done ? "Mark incomplete" : "Mark complete"}
                            className="mt-0.5 flex-shrink-0"
                          >
                            {done ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                          </button>
                          <span className={`flex-1 line-clamp-2 ${done ? "line-through text-muted-foreground" : ""}`}>{l.title}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">{l.duration}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </details>
            ))}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
