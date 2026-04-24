import { read, write } from "./storage.js";

const KEY_PROGRESS = "progress";

function all() {
  return read(KEY_PROGRESS, {});
}

function key(userId, courseId) {
  return `${userId}:${courseId}`;
}

export function getProgress(userId, courseId) {
  if (!userId) return { completed: [], percent: 0 };
  return all()[key(userId, courseId)] || { completed: [], percent: 0 };
}

export function toggleLesson(userId, courseId, lessonId, totalLessons) {
  if (!userId) throw new Error("Sign in to track progress");
  const map = all();
  const k = key(userId, courseId);
  const current = map[k] || { completed: [], percent: 0 };
  const set = new Set(current.completed);
  if (set.has(lessonId)) set.delete(lessonId);
  else set.add(lessonId);
  const completed = [...set];
  const percent = totalLessons ? Math.round((completed.length / totalLessons) * 100) : 0;
  map[k] = { completed, percent };
  write(KEY_PROGRESS, map);
  return map[k];
}

export function getOverallProgress(userId, courseIds) {
  if (!userId) return 0;
  const map = all();
  const list = courseIds
    .map((id) => map[key(userId, id)])
    .filter(Boolean)
    .map((p) => p.percent);
  if (!list.length) return 0;
  return Math.round(list.reduce((a, b) => a + b, 0) / list.length);
}
