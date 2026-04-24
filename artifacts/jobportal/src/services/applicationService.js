import { read, write } from "./storage.js";

const KEY_APPS = "applications";
const KEY_SAVED = "savedJobs";

function allApps() {
  return read(KEY_APPS, []);
}

export function listApplicationsForUser(userId) {
  return allApps().filter((a) => a.userId === userId);
}

export function listApplicationsForJob(jobId) {
  return allApps().filter((a) => a.jobId === jobId);
}

export function applyToJob(jobId, userId) {
  const apps = allApps();
  if (apps.find((a) => a.jobId === jobId && a.userId === userId)) {
    throw new Error("You have already applied to this job");
  }
  const app = {
    id: "a_" + Date.now().toString(36),
    jobId,
    userId,
    appliedAt: new Date().toISOString(),
    status: "applied",
  };
  write(KEY_APPS, [app, ...apps]);
  return app;
}

export function hasApplied(jobId, userId) {
  return allApps().some((a) => a.jobId === jobId && a.userId === userId);
}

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
  if (!userId) throw new Error("Sign in to save jobs");
  const saved = allSaved();
  const list = saved[userId] || [];
  const next = list.includes(jobId) ? list.filter((id) => id !== jobId) : [jobId, ...list];
  write(KEY_SAVED, { ...saved, [userId]: next });
  return next;
}
