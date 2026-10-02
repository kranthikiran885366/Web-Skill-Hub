const apiBase = (process.env.API_PUBLIC_URL || "http://localhost:3001").replace(/\/$/, "");
const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
let token = "";
let companyId = "";
let jobId = "";
let failure = null;
const cleanupFailures = [];

async function request(path, { method = "GET", body, authenticated = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authenticated && token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${method} ${path} failed with HTTP ${response.status}`);
  return payload;
}

try {
  if (!email || !password) throw new Error("Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD in the root .env file.");

  const login = await request("/api/auth/login", {
    method: "POST",
    authenticated: false,
    body: { email, password },
  });
  token = login.token || "";
  if (!token || login.user?.role !== "admin") throw new Error("Configured credentials did not authenticate as an admin.");

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const companyResponse = await request("/api/admin/companies", {
    method: "POST",
    body: {
      name: `LaunchGrid smoke company ${suffix}`,
      logo: "https://example.com/logo.png",
      website: "https://example.com",
      industry: "Software",
      size: "1-10",
      headquarters: "Remote",
      description: "Temporary admin CRUD smoke-test company.",
      culture: ["Temporary smoke-test record"],
    },
  });
  companyId = companyResponse.company?.id || "";
  if (!companyId) throw new Error("Company create response did not include an id.");

  const publicCompanies = await request("/api/companies", { authenticated: false });
  if (!(publicCompanies.companies || []).some((company) => company.id === companyId)) {
    throw new Error("Created company was not returned by the public companies API.");
  }

  const jobTitle = `LaunchGrid smoke opportunity ${suffix}`;
  const jobResponse = await request("/api/admin/jobs", {
    method: "POST",
    body: {
      title: jobTitle,
      companyId,
      location: "Remote",
      type: "Full-time",
      workMode: "Remote",
      level: "Entry level",
      category: "software-engineering",
      skills: ["Testing"],
      requirements: ["Temporary smoke-test record"],
      description: "Temporary admin CRUD smoke-test opportunity.",
      applicationUrl: `https://example.com/apply/${suffix}`,
      sourceUrl: `https://example.com/jobs/${suffix}`,
    },
  });
  jobId = jobResponse.job?.id || "";
  if (!jobId) throw new Error("Job create response did not include an id.");

  const publicJobs = await request(`/api/jobs?q=${encodeURIComponent(jobTitle)}`, { authenticated: false });
  if (!(publicJobs.jobs || []).some((job) => job.id === jobId)) {
    throw new Error("Created job was not returned by the public jobs API.");
  }

  await request(`/api/admin/jobs/${jobId}/verify`, { method: "POST" });
  console.log("ADMIN_LOGIN=PASS");
  console.log("COMPANY_CREATE_AND_PUBLIC_READ=PASS");
  console.log("JOB_CREATE_VERIFY_AND_PUBLIC_READ=PASS");
} catch (error) {
  failure = error;
} finally {
  if (jobId) {
    try { await request(`/api/admin/jobs/${jobId}`, { method: "DELETE" }); }
    catch { cleanupFailures.push("job"); }
  }
  if (companyId) {
    try { await request(`/api/admin/companies/${companyId}`, { method: "DELETE" }); }
    catch { cleanupFailures.push("company"); }
  }
  if (cleanupFailures.length) {
    console.error(`CLEANUP_FAILED=${cleanupFailures.join(",")}`);
    failure ||= new Error("Temporary smoke-test records could not all be archived.");
  } else if (companyId || jobId) {
    console.log("TEMPORARY_RECORDS_ARCHIVED=PASS");
  }
}

if (failure) {
  console.error(`ADMIN_SMOKE_FAILED=${failure.message}`);
  process.exitCode = 1;
}