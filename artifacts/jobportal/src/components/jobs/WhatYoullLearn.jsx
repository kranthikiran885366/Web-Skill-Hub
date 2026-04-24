import { CheckCircle2 } from "lucide-react";
import { whatYoullLearn } from "@/data/curriculum.js";

export default function WhatYoullLearn({ course }) {
  const items = whatYoullLearn(course);
  return (
    <section>
      <h2 className="text-lg font-semibold">What you'll learn</h2>
      <div className="mt-4 rounded-xl border border-border bg-card p-5">
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((it) => (
            <div key={it} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <span>{it}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
