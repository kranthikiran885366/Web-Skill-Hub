import { useEffect, useState, useCallback } from "react";
import { getReviewsForCourse, getCourseRating, addReview, userHasReviewed } from "@/services/reviewService.js";

export function useReviews(courseId, userId) {
  const [reviews, setReviews] = useState(() => getReviewsForCourse(courseId));
  const [rating, setRating] = useState(() => getCourseRating(courseId));

  useEffect(() => {
    function refresh() {
      setReviews(getReviewsForCourse(courseId));
      setRating(getCourseRating(courseId));
    }
    refresh();
    function handler(e) {
      if (!e.detail || e.detail.key === "reviews") refresh();
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, [courseId]);

  const submit = useCallback(
    (data) => {
      const r = addReview({ ...data, courseId, userId });
      return r;
    },
    [courseId, userId]
  );

  const hasReviewed = useCallback(() => userHasReviewed(courseId, userId), [courseId, userId, reviews]);

  return { reviews, rating, submit, hasReviewed };
}
