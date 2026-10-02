import { useEffect, useState, useCallback } from "react";
import { listJobs, loadJobs } from "@/services/jobService.js";
import { getSavedJobIds, isSaved, toggleSavedJob } from "@/services/applicationService.js";

export function useJobs() {
  const [jobs, setJobs] = useState(() => listJobs());

  useEffect(() => {
    const refresh = () => loadJobs().then(setJobs);
    refresh();

    // Poll every 30s but pause when the tab is hidden to avoid wasted requests
    let interval = window.setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);

    function onVisibility() {
      if (!document.hidden) refresh();
    }
    document.addEventListener("visibilitychange", onVisibility);

    function handler(e) {
      if (!e.detail || e.detail.key === "jobs:user") {
        setJobs(listJobs());
      }
    }
    window.addEventListener("jobportal:storage", handler);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("jobportal:storage", handler);
    };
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
