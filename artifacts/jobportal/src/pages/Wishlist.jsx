import { Link } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import PageHeader from "@/components/common/PageHeader.jsx";
import { useAuth } from "@/hooks/useAuth.js";
import { useJobs, useSavedJobs } from "@/hooks/useJobsData.js";
import { Button } from "@/components/ui/button";
import JobCard from "@/components/jobs/JobCard.jsx";
import { Heart } from "lucide-react";

export default function Wishlist() {
  const { user } = useAuth();
  const all = useJobs();
  const { ids } = useSavedJobs(user?.id);
  const items = all.filter((j) => ids.includes(j.id));

  if (!user) {
    return (
      <PageShell>
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold">Sign in to save opportunities</h1>
          <p className="mt-2 text-muted-foreground">Keep jobs and internships you want to review in one place.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login"><Button variant="outline">Log in</Button></Link>
            <Link href="/signup"><Button className="bg-primary text-primary-foreground">Sign up</Button></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Saved opportunities"
        title={items.length === 0 ? "No saved opportunities yet" : `${items.length} saved ${items.length === 1 ? "opportunity" : "opportunities"}`}
        subtitle={items.length === 0 ? "Use the bookmark on any job or internship to save it for later." : "Review the opportunities you have saved."}
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
            <Link href="/jobs"><Button className="bg-primary text-primary-foreground">Browse opportunities</Button></Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {items.map((j) => <JobCard key={j.id} job={j} compact />)}
          </div>
        )}
      </div>
    </PageShell>
  );
}
