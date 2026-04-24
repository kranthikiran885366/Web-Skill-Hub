import { seedJobs } from "@/data/jobs.js";
import { read, write } from "./storage.js";

const KEY_USER_JOBS = "jobs:user";

function getUserJobs() {
  return read(KEY_USER_JOBS, []);
}

export function listJobs() {
  return [...getUserJobs(), ...seedJobs];
}

export function getJob(id) {
  return listJobs().find((j) => j.id === id) || null;
}

export function createJob(job) {
  const userJobs = getUserJobs();
  const newJob = {
    ...job,
    id: "u_" + Date.now().toString(36),
    postedAt: new Date().toISOString(),
    applicants: 0,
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
    j.title.toLowerCase().includes(q) ||
    j.company.toLowerCase().includes(q) ||
    j.skills.some((s) => s.toLowerCase().includes(q)) ||
    j.location.toLowerCase().includes(q)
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
      const d = filters.duration;
      if (j.experience.max < d[0] || j.experience.min > d[1]) return false;
    }
    if (filters.freeOnly && j.salary.max > 0) return false;
    if (filters.priceMax != null && j.salary.min > filters.priceMax) return false;
    return true;
  });
}

export function sortJobs(jobs, sortBy) {
  const sorted = [...jobs];
  if (sortBy === "recent") {
    sorted.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
  } else if (sortBy === "price_low") {
    sorted.sort((a, b) => a.salary.min - b.salary.min);
  } else if (sortBy === "price_high") {
    sorted.sort((a, b) => b.salary.max - a.salary.max);
  } else if (sortBy === "popular") {
    sorted.sort((a, b) => b.applicants - a.applicants);
  }
  return sorted;
}
