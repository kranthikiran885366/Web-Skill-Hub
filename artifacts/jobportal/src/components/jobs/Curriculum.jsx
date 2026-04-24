import { useState } from "react";
import { ChevronDown, ChevronUp, PlayCircle, BookOpen } from "lucide-react";

export default function Curriculum({ modules }) {
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const totalHours = modules.reduce((acc, m) => acc + m.hours, 0);
  const [allOpen, setAllOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Course curriculum</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {modules.length} modules · {totalLessons} lessons · ~{totalHours} hours of content
          </p>
        </div>
        <button onClick={() => setAllOpen((v) => !v)} className="text-sm font-medium text-primary hover:underline">
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {modules.map((m, i) => (
          <Module key={m.id} index={i} mod={m} forceOpen={allOpen} />
        ))}
      </div>
    </section>
  );
}

function Module({ mod, index, forceOpen }) {
  const [open, setOpen] = useState(index === 0);
  const isOpen = forceOpen || open;
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover-elevate"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary font-bold text-sm flex-shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{mod.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5 inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1"><BookOpen className="h-3 w-3" /> {mod.lessons.length} lessons</span>
              <span>·</span>
              <span>~{mod.hours} hrs</span>
            </p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
      </button>
      {isOpen && (
        <div className="px-5 pb-4 space-y-1 border-t border-border/60 pt-3">
          <p className="text-sm text-muted-foreground mb-3 italic">{mod.summary}</p>
          {mod.lessons.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <PlayCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{l.title}</span>
              </div>
              <span className="text-xs text-muted-foreground flex-shrink-0">{l.duration}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
