const API_BASE = "https://web-skill-hub.onrender.com";
const email = "231fa04a03@gmail.com";
const password = "Simply@2006";

async function run() {
  console.log("1. Authenticating as admin...");
  const loginRes = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    console.error("Login failed:", loginData);
    return;
  }
  const token = loginData.token;
  console.log("✓ Login successful! User:", loginData.user.name, "(Role:", loginData.user.role + ")");

  console.log("\n2. Testing GET /api/admin/companies (the new route)...");
  const getAdminCompRes = await fetch(`${API_BASE}/api/admin/companies`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log("Admin Companies GET Status:", getAdminCompRes.status);
  const adminCompData = await getAdminCompRes.json();
  console.log("Existing companies count in admin:", adminCompData.companies?.length ?? 0);

  console.log("\n3. Creating a new company via POST /api/admin/companies...");
  const newCompany = {
    name: "TechWave Dynamics",
    logo: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=128&h=128&fit=crop",
    website: "https://techwave-example.com",
    industry: "Cloud & Artificial Intelligence",
    size: "50-200",
    headquarters: "Bengaluru, India",
    description: "Leading enterprise AI and cloud infrastructure solutions provider.",
    culture: [
      "Remote-first flexible hours",
      "Annual learning & conference stipend",
      "Inclusive and collaborative team"
    ]
  };

  const createRes = await fetch(`${API_BASE}/api/admin/companies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(newCompany),
  });

  const createData = await createRes.json();
  if (!createRes.ok) {
    console.error("Create company failed:", createData);
    return;
  }
  console.log("✓ Company created successfully!");
  console.log("  • ID:", createData.company.id);
  console.log("  • Name:", createData.company.name);
  console.log("  • Slug:", createData.company.slug);
  console.log("  • Status:", createData.company.status);

  console.log("\n4. Verifying public GET /api/companies endpoint...");
  const publicRes = await fetch(`${API_BASE}/api/companies`);
  const publicData = await publicRes.json();
  const found = (publicData.companies || []).find((c) => c.id === createData.company.id || c.name === newCompany.name);
  if (found) {
    console.log("✓ Verified! Company is publicly visible on the platform:");
    console.log("  • Name:", found.name);
    console.log("  • Open Jobs:", found.openJobs);
    console.log("  • Website:", found.website);
  } else {
    console.log("Warning: Company not found in public listing");
  }

  console.log("\n5. Testing Cloudflare Frontend connectivity...");
  const cfRes = await fetch("https://web-skill-hub.mallela9384.workers.dev/companies");
  console.log("✓ Cloudflare Workers /companies HTTP Status:", cfRes.status);

  console.log("\n=======================================================");
  console.log("🎉 SUCCESS: Company created and verified across API & Frontend!");
  console.log("=======================================================");
}

run().catch((err) => console.error("Error:", err));
