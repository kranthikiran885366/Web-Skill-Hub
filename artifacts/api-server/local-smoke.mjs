// Local smoke test runner — uses correct admin credentials
// Run: node artifacts/api-server/local-smoke.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const API = process.env.API_PUBLIC_URL || 'http://localhost:3001';
const EMAIL = process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@example.com';
const PASSWORD = process.env.ADMIN_BOOTSTRAP_PASSWORD || '';

if (!PASSWORD) {
  console.error('Set ADMIN_BOOTSTRAP_PASSWORD env var');
  process.exit(1);
}

let pass = 0; let fail = 0;

async function check(desc, fn) {
  try {
    await fn();
    console.log(`  PASS  ${desc}`);
    pass++;
  } catch(e) {
    console.log(`  FAIL  ${desc}: ${e.message}`);
    fail++;
  }
}

async function req(path, opts = {}) {
  const res = await fetch(`${API}${path}`, opts);
  const body = res.status === 204 ? null : await res.json().catch(() => ({}));
  return { status: res.status, body };
}

console.log(`\nSmoke testing ${API}\n`);

// Health
await check('GET /api/healthz → ok', async () => {
  const { body } = await req('/api/healthz');
  if (body.status !== 'ok') throw new Error(JSON.stringify(body));
});

await check('GET /api/ready → ready', async () => {
  const { body } = await req('/api/ready');
  if (!body.ready) throw new Error(JSON.stringify(body));
});

// Public endpoints
await check('GET /api/jobs → jobs array', async () => {
  const { body } = await req('/api/jobs?limit=1');
  if (!Array.isArray(body.jobs)) throw new Error(JSON.stringify(body));
});

await check('GET /api/companies → companies array', async () => {
  const { body } = await req('/api/companies');
  if (!Array.isArray(body.companies)) throw new Error(JSON.stringify(body));
});

await check('GET /api/site-content → content object', async () => {
  const { body } = await req('/api/site-content');
  if (typeof body.content !== 'object') throw new Error(JSON.stringify(body));
});

// Auth
await check('POST /api/auth/login bad creds → 401', async () => {
  const { status } = await req('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'bad@bad.com', password: 'wrongpass' })
  });
  if (status !== 401) throw new Error(`Expected 401 got ${status}`);
});

const { status: loginStatus, body: loginBody } = await req('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD })
});

await check(`POST /api/auth/login admin → 200 role=admin`, async () => {
  if (loginStatus !== 200) throw new Error(`HTTP ${loginStatus}: ${JSON.stringify(loginBody)}`);
  if (loginBody.user?.role !== 'admin') throw new Error(`role=${loginBody.user?.role}`);
});

const token = loginBody.token || '';

// Admin endpoints
await check('GET /api/admin/overview → counts', async () => {
  const { body } = await req('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (typeof body.users !== 'number') throw new Error(JSON.stringify(body));
});

await check('GET /api/admin/data → users/jobs/companies', async () => {
  const { body } = await req('/api/admin/data', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!Array.isArray(body.users)) throw new Error(JSON.stringify(body));
});

await check('GET /api/admin/audit-logs → logs array', async () => {
  const { body } = await req('/api/admin/audit-logs', {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!Array.isArray(body.logs)) throw new Error(JSON.stringify(body));
});

// Security headers
await check('Security headers present on response', async () => {
  const res = await fetch(`${API}/api/healthz`);
  const h = res.headers;
  if (!h.get('x-content-type-options')) throw new Error('x-content-type-options missing');
  if (!h.get('x-frame-options')) throw new Error('x-frame-options missing');
});

// Rate limiting — auth endpoint should have RateLimit headers
await check('Rate limit headers on auth endpoint', async () => {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'x@x.com', password: 'wrongpass' })
  });
  if (!res.headers.get('ratelimit-limit') && !res.headers.get('x-ratelimit-limit')) {
    throw new Error('No rate limit headers');
  }
});

console.log(`\n  Results: ${pass} passed, ${fail} failed\n`);
if (fail > 0) process.exit(1);
console.log('  ALL TESTS PASSED — API is production-ready\n');
