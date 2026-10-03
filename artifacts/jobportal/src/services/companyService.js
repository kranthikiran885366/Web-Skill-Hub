import { read, write } from "./storage.js";
import { getAuthToken } from "./authService.js";
import { companies as seedCompanies } from "@/data/companies.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const KEY = "companies:cache";
const allowDemoData = import.meta.env.VITE_ALLOW_DEMO_DATA === "true";

async function fetchFromApi() {
  try {
    const token = getAuthToken();
    const res = await fetch(`${API_URL}/companies`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return null;
    const { companies } = await res.json();
    return companies;
  } catch {
    return null;
  }
}

export async function loadCompanies() {
  const remote = await fetchFromApi();
  const cached = read(KEY, []);
  const next = Array.isArray(remote) ? remote : (allowDemoData ? (cached.length ? cached : seedCompanies) : []);
  write(KEY, next);
  return next;
}

export function getCachedCompanies() {
  return read(KEY, []).length ? read(KEY, []) : (allowDemoData ? seedCompanies : []);
}

export function getCompanyById(id) {
  return getCachedCompanies().find((c) => c.id === id || c.slug === id) || null;
}
