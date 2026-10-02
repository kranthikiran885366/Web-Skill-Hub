import { seedJobs } from "@/data/jobs.js";
import { read, write } from "./storage.js";

const KEY_USER_JOBS = "jobs:user";
const API_URL = import.meta.env.VITE_API_URL || "/api";
const allowDemoData = import.meta.env.VITE_ALLOW_DEMO_DATA === "true";

function getUserJobs() {
  return read(KEY_USER_JOBS, []);
}

export function listJobs() {
  return allowDemoData ? [...getUserJobs(), ...seedJobs] : [];
}

export async function loadJobs() {
  try {
    const response = await fetch(`${API_URL}/jobs`);
    if (response.ok) {
      const { jobs } = await response.json();
      if (Array.isArray(jobs) && jobs.length) return jobs;
    }
  } catch {
    // Fall through to local fallback
  }
  // In production never fall back to seed data — return empty array
  if (!allowDemoData) return [];
  return listJobs();
}

export function getJob(id, jobs = listJobs()) {
  return jobs.find((j) => j.id === id) || null;
}

export function createJob(job) {
  const userJobs = getUserJobs();
  const newJob = {
    ...job,
    id: "u_" + Date.now().toString(36),
    postedAt: null,
    applicants: null,
  };
  write(KEY_USER_JOBS, [newJob, ...userJobs]);
  return newJob;
}

export function getJobsByRecruiter(recruiterId) {
  return getUserJobs().filter((j) => j.postedBy === recruiterId);
}

export function searchJobs(jobs, query) {
  if (!query) return jobs;
  const q = query.toLowerCase().trim();
  return jobs.filter((j) =>
    String(j.title || "").toLowerCase().includes(q) ||
    String(j.company || "").toLowerCase().includes(q) ||
    (Array.isArray(j.skills) && j.skills.some((s) => String(s).toLowerCase().includes(q))) ||
    String(j.location || "").toLowerCase().includes(q)
  );
}

export function filterJobs(jobs, filters) {
  return jobs.filter((j) => {
    if (filters.locations?.length && !filters.locations.includes(j.location)) return false;
    if (filters.workModes?.length && !filters.workModes.includes(j.workMode)) return false;
    if (filters.types?.length && !filters.types.includes(j.type)) return false;
    if (filters.levels?.length && !filters.levels.includes(j.level)) return false;
    if (filters.categories?.length && !filters.categories.includes(j.category)) return false;
    if (filters.companies?.length && !filters.companies.includes(j.companyId)) return false;
    if (filters.duration != null) {
      const [minYears, maxYears] = filters.duration;
      const constrained = minYears > 0 || maxYears < 24;
      if (constrained && (!j.experience || j.experience.max < minYears || j.experience.min > maxYears)) return false;
    }
    if (filters.salarySpecifiedOnly && !j.salary?.max) return false;
    if (filters.salaryMax != null && j.salary?.min > filters.salaryMax) return false;
    return true;
  });
}

export function sortJobs(jobs, sortBy) {
  const sorted = [...jobs];
  if (sortBy === "recent") {
    sorted.sort((a, b) => {
      if (!a.postedAt && !b.postedAt) return 0;
      if (!a.postedAt) return 1;
      if (!b.postedAt) return -1;
      return new Date(b.postedAt) - new Date(a.postedAt);
    });
  } else if (sortBy === "price_low") {
    sorted.sort((a, b) => a.salary.min - b.salary.min);
  } else if (sortBy === "price_high") {
    sorted.sort((a, b) => b.salary.max - a.salary.max);
  } else if (sortBy === "popular") {
    sorted.sort((a, b) => (b.applicants ?? -1) - (a.applicants ?? -1));
  } else if (sortBy === "deadline") {
    sorted.sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  } else if (sortBy === "salary_high") {
    sorted.sort((a, b) => (b.salary?.max || -1) - (a.salary?.max || -1));
  }
  return sorted;
}
