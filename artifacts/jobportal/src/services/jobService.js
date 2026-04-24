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
    if (filters.categories?.length && !filters.categories.includes(j.category)) return false;
    if (filters.companies?.length && !filters.companies.includes(j.companyId)) return false;
    if (filters.experience != null) {
      const exp = filters.experience;
      if (j.experience.max < exp[0] || j.experience.min > exp[1]) return false;
    }
    if (filters.salaryMin != null && j.salary.max < filters.salaryMin * 100000) return false;
    return true;
  });
}

export function sortJobs(jobs, sortBy) {
  const sorted = [...jobs];
  if (sortBy === "recent") {
    sorted.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
  } else if (sortBy === "salary") {
    sorted.sort((a, b) => b.salary.max - a.salary.max);
  } else if (sortBy === "applicants") {
    sorted.sort((a, b) => a.applicants - b.applicants);
  }
  return sorted;
}
