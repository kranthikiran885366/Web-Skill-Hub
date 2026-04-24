import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useReviews } from "@/hooks/useReviews.js";
import { useAuth } from "@/hooks/useAuth.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, MessageSquare, ThumbsUp } from "lucide-react";
import FieldError from "@/components/common/FieldError.jsx";
import { reviewSchema } from "@/utils/validation.js";
import { useToast } from "@/hooks/use-toast";

function StarDisplay({ value, size = 14 }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= value ? "fill-amber-500 text-amber-500" : "text-muted-foreground/40"}
        />
      ))}
    </div>
  );
}

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5"
          aria-label={`Rate ${i} stars`}
        >
          <Star className={`h-7 w-7 transition-colors ${i <= (hover || value) ? "fill-amber-500 text-amber-500" : "text-muted-foreground/40"}`} />
        </button>
      ))}
    </div>
  );
}

export default function Reviews({ courseId }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { reviews, rating, submit, hasReviewed } = useReviews(courseId, user?.id);
  const [showForm, setShowForm] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    mode: "onTouched",
    defaultValues: { rating: 5, title: "", body: "" },
  });

  const ratingValue = watch("rating");
  const ratingDist = [5, 4, 3, 2, 1].map((r) => ({
    stars: r,
    count: reviews.filter((rv) => rv.rating === r).length,
    pct: reviews.length ? Math.round((reviews.filter((rv) => rv.rating === r).length / reviews.length) * 100) : 0,
  }));

  function onSubmit(values) {
    if (!user) return;
    try {
      submit({ rating: Number(values.rating), title: values.title, body: values.body, userName: user.name });
      toast({ title: "Thanks for your review!" });
      reset({ rating: 5, title: "", body: "" });
      setShowForm(false);
    } catch (e) {
      toast({ title: "Couldn't post review", description: e.message, variant: "destructive" });
    }
  }

  function initials(name) {
    return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  }

  return (
    <section>
      <h2 className="text-lg font-semibold">Learner reviews</h2>

      {reviews.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No reviews yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Be the first to share your experience.</p>
          {user && !hasReviewed() && (
            <Button onClick={() => setShowForm(true)} className="mt-4 bg-primary text-primary-foreground">Write a review</Button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-4 grid sm:grid-cols-[auto_1fr] gap-6 items-start rounded-xl border border-border bg-card p-5">
            <div className="text-center">
              <p className="text-5xl font-extrabold text-primary">{rating.average.toFixed(1)}</p>
              <StarDisplay value={Math.round(rating.average)} size={16} />
              <p className="mt-1 text-xs text-muted-foreground">{rating.count} reviews</p>
            </div>
            <div className="space-y-1.5">
              {ratingDist.map((r) => (
                <div key={r.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-8 text-muted-foreground inline-flex items-center gap-0.5">{r.stars} <Star className="h-3 w-3 fill-amber-500 text-amber-500" /></span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-amber-500 transition-all" style={{ width: `${r.pct}%` }} />
                  </div>
                  <span className="w-10 text-right text-xs text-muted-foreground">{r.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm font-medium">{rating.count} {rating.count === 1 ? "review" : "reviews"}</p>
            {user && !hasReviewed() && !showForm && (
              <Button onClick={() => setShowForm(true)} variant="outline" size="sm" className="gap-2">
                <ThumbsUp className="h-4 w-4" /> Write a review
              </Button>
            )}
          </div>
        </>
      )}

      {showForm && user && (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 rounded-xl border border-border bg-card p-5 space-y-4">
          <div>
            <Label>Your rating</Label>
            <div className="mt-1.5">
              <StarPicker value={ratingValue} onChange={(v) => setValue("rating", v, { shouldValidate: true })} />
              <input type="hidden" {...register("rating", { valueAsNumber: true })} />
            </div>
            <FieldError message={errors.rating?.message} />
          </div>
          <div>
            <Label htmlFor="r-title">Headline</Label>
            <Input id="r-title" placeholder="Sum up your experience" className="mt-1.5" aria-invalid={errors.title ? "true" : undefined} {...register("title")} />
            <FieldError message={errors.title?.message} />
          </div>
          <div>
            <Label htmlFor="r-body">Your review</Label>
            <Textarea id="r-body" rows={4} placeholder="What worked well? What could be better?" className="mt-1.5" aria-invalid={errors.body ? "true" : undefined} {...register("body")} />
            <FieldError message={errors.body?.message} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-primary text-primary-foreground">
              {isSubmitting ? "Posting..." : "Post review"}
            </Button>
          </div>
        </form>
      )}

      {!user && reviews.length > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">Sign in to share your own review.</p>
      )}

      {reviews.length > 0 && (
        <ul className="mt-6 space-y-4">
          {reviews.slice(0, 6).map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">{initials(r.userName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm">{r.userName}</p>
                    <StarDisplay value={r.rating} />
                    <span className="text-xs text-muted-foreground">· {new Date(r.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                  </div>
                  <h4 className="mt-1 font-semibold text-sm">{r.title}</h4>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{r.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
