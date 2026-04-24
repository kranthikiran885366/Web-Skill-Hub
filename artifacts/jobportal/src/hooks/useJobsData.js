import { useEffect, useState, useCallback } from "react";
import { listJobs } from "@/services/jobService.js";
import { getSavedJobIds, isSaved, toggleSavedJob, hasApplied, applyToJob, listApplicationsForUser } from "@/services/applicationService.js";

export function useJobs() {
  const [jobs, setJobs] = useState(() => listJobs());

  useEffect(() => {
    function handler(e) {
      if (!e.detail || e.detail.key === "jobs:user") {
        setJobs(listJobs());
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, []);

  return jobs;
}

export function useSavedJobs(userId) {
  const [ids, setIds] = useState(() => getSavedJobIds(userId));

  useEffect(() => {
    setIds(getSavedJobIds(userId));
    function handler(e) {
      if (!e.detail || e.detail.key === "savedJobs") {
        setIds(getSavedJobIds(userId));
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, [userId]);

  const toggle = useCallback((jobId) => toggleSavedJob(jobId, userId), [userId]);

  return { ids, toggle, isSaved: (id) => ids.includes(id) };
}

export function useApplications(userId) {
  const [apps, setApps] = useState(() => listApplicationsForUser(userId));

  useEffect(() => {
    setApps(listApplicationsForUser(userId));
    function handler(e) {
      if (!e.detail || e.detail.key === "applications") {
        setApps(listApplicationsForUser(userId));
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, [userId]);

  const apply = useCallback((jobId) => applyToJob(jobId, userId), [userId]);
  const has = useCallback((jobId) => hasApplied(jobId, userId), [userId]);

  return { apps, apply, hasApplied: has };
}
