import { seedReviews } from "@/data/reviews.js";
import { read, write } from "./storage.js";

const KEY_REVIEWS = "reviews";

function userReviews() {
  return read(KEY_REVIEWS, []);
}

export function getReviewsForCourse(courseId) {
  return [
    ...userReviews().filter((r) => r.courseId === courseId),
    ...(seedReviews[courseId] || []),
  ];
}

export function getCourseRating(courseId) {
  const list = getReviewsForCourse(courseId);
  if (!list.length) return { average: 0, count: 0 };
  const total = list.reduce((acc, r) => acc + r.rating, 0);
  return { average: Math.round((total / list.length) * 10) / 10, count: list.length };
}

export function addReview({ courseId, userId, userName, rating, title, body }) {
  const all = userReviews();
  if (all.find((r) => r.courseId === courseId && r.userId === userId)) {
    throw new Error("You've already reviewed this course");
  }
  const review = {
    id: "r_" + Date.now().toString(36),
    courseId,
    userId,
    userName,
    rating,
    title,
    body,
    createdAt: new Date().toISOString(),
  };
  write(KEY_REVIEWS, [review, ...all]);
  return review;
}

export function userHasReviewed(courseId, userId) {
  return userReviews().some((r) => r.courseId === courseId && r.userId === userId);
}
