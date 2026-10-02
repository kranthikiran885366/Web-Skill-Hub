import { read, write } from "./storage.js";

const KEY_SAVED = "savedJobs";

function allSaved() {
  return read(KEY_SAVED, {});
}

export function getSavedJobIds(userId) {
  if (!userId) return [];
  return allSaved()[userId] || [];
}

export function isSaved(jobId, userId) {
  if (!userId) return false;
  return getSavedJobIds(userId).includes(jobId);
}

export function toggleSavedJob(jobId, userId) {
  if (!userId) throw new Error("Sign in to save opportunities");
  const saved = allSaved();
  const list = saved[userId] || [];
  const next = list.includes(jobId) ? list.filter((id) => id !== jobId) : [jobId, ...list];
  write(KEY_SAVED, { ...saved, [userId]: next });
  return next;
}
