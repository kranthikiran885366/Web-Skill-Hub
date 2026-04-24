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
          <h1 className="mt-4 text-2xl font-bold">Sign in to save courses</h1>
          <p className="mt-2 text-muted-foreground">Your wishlist is tied to your account so it's always with you.</p>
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
        eyebrow="My wishlist"
        title={items.length === 0 ? "Your wishlist is empty" : `${items.length} saved ${items.length === 1 ? "course" : "courses"}`}
        subtitle={items.length === 0 ? "Tap the bookmark on any course to save it for later." : "All the courses you're keeping an eye on, in one place."}
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
            <Link href="/courses"><Button className="bg-primary text-primary-foreground">Browse courses</Button></Link>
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
