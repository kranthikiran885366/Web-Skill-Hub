# LaunchGrid

LaunchGrid is a job and internship discovery platform for students and early-career candidates. It brings public opportunity browsing, candidate and employer accounts, company profiles, and application workflows together in one web app.

<p align="center">
  <a href="https://web-skill-hub.mallela9384.workers.dev"><strong>Open the live app</strong></a>
  ·
  <a href="https://web-skill-hub.onrender.com/api/healthz">Check API health</a>
  ·
  <a href="https://github.com/kranthikiran885366/Web-Skill-Hub">Browse the source</a>
</p>

[![CI](https://github.com/kranthikiran885366/Web-Skill-Hub/actions/workflows/ci.yml/badge.svg)](https://github.com/kranthikiran885366/Web-Skill-Hub/actions/workflows/ci.yml)

## Project showcase

- **Find opportunities:** browse jobs, internships, graduate programs, and campus roles; search and filter the listings.
- **Explore employers:** view company profiles and the opportunities they publish.
- **Candidate accounts:** sign up, manage a profile, save opportunities, and track applications.
- **Employer tools:** create an employer account and submit opportunities for candidates.
- **Operations:** administrators manage listings and site content through protected pages.
- **Notifications:** account and job notifications are handled by the API; SMS requires phone verification and explicit opt-in.

The public landing page and opportunity browsing work without signing in. Account, application, employer, and administration features require authentication and the appropriate role.

### Routes and signup

The homepage (`/`), signup/login, job and company browsing, and informational pages are public. Profiles, dashboards, saved opportunities, applications, posting, and administration are protected. A signed-out visitor opening `/` should see the public landing page.

Signup supports candidate and employer accounts, password confirmation, and terms acceptance. Google signup is available only when OAuth is configured. Tests validate signup without creating real accounts; test account creation only against a local or staging API.

## Architecture

```text
Browser
  └── React/Vite single-page app ── Cloudflare Worker (static assets)
              │
              └── HTTPS API ── Express 5 service ── MongoDB
                                      ├── Google OAuth (optional)
                                      └── Brevo email/SMS (optional)
```

The production frontend is served from Cloudflare Workers. The Express API is deployed separately; the current live API is on Render. The API is not a Cloudflare Pages Function or Worker.

## Technology

- **Frontend:** React, TypeScript/JavaScript, Vite, Tailwind CSS, React Query, Wouter
- **API:** Node.js 24, Express 5, MongoDB Node.js driver
- **Shared code:** workspace packages under `lib/`
- **Package manager:** pnpm 10.11.1
- **Production hosting:** Cloudflare Workers static assets and a Node.js API host

## Repository layout

| Path | Purpose |
|---|---|
| `artifacts/jobportal/` | React frontend, routes, forms, tests, and static build |
| `artifacts/api-server/` | Express API, authentication, MongoDB access, and security tests |
| `lib/` | Shared API schemas, clients, and database packages |
| `.github/workflows/` | CI, CodeQL, and optional AWS deployment workflows |
| `k8s/` | Kubernetes manifests and overlays |
| `aws/` | AWS deployment scripts and infrastructure |
| `CLOUDFLARE_DEPLOYMENT.md` | Cloudflare frontend and API hosting instructions |
| `AWS_DEPLOYMENT.md` | AWS deployment guide |
| `.env.example` | Local environment variable template; contains placeholders, not credentials |

## Run locally

### Requirements

- Node.js 24
- Corepack with pnpm 10.11.1
- MongoDB for API-backed features

Install dependencies from the repository root:

```sh
corepack pnpm install --frozen-lockfile
```

Create a local environment file. In PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS/Linux:

```sh
cp .env.example .env
```

Set at least `MONGODB_URI`, `MONGODB_DB`, and a unique, randomly generated `SESSION_SECRET` in `.env`. For a local-only setup, the template uses the API at `http://localhost:8080` and the frontend at `http://localhost:5173`. Configure Google OAuth and Brevo credentials only when testing those integrations. Never commit `.env` or put secrets in frontend `VITE_*` variables.

Generate a production-quality session secret with Node.js:

```sh
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Start the API and frontend in separate terminals:

```sh
corepack pnpm --filter @workspace/api-server dev
corepack pnpm --filter @workspace/jobportal dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` to `API_PUBLIC_URL` from the root `.env`; the API listens on port `8080` by default.

## Environment configuration

Use `.env.example` as the complete variable template.

| Variable | Required | Purpose |
|---|---:|---|
| `MONGODB_URI` | Yes for API | MongoDB connection string |
| `MONGODB_DB` | Yes for API | Database name |
| `SESSION_SECRET` | Yes for production | Secret used to sign authentication and notification tokens |
| `PORT` | No | API port; defaults to `8080` |
| `API_PUBLIC_URL` | Production | Public API origin, used for OAuth callbacks and API links |
| `FRONTEND_URL` | Production | Allowed frontend origin, used by CORS and outbound links |
| `VITE_API_URL` | Build-time | Frontend API base URL; use `/api` locally or the public API origin plus `/api` in production |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` | Optional | Transactional email |
| `BREVO_SMS_SENDER` | Optional | SMS sender ID; SMS also requires verified phone numbers and user opt-in |
| `ADMIN_BOOTSTRAP_*` | Bootstrap only | One-time first-admin setup; do not retain these values after bootstrap |

Only public configuration belongs in the built frontend. Anything prefixed `VITE_` is included in client-side assets and must not contain credentials.

## Checks

Run from the repository root:

```sh
corepack pnpm run build
corepack pnpm --filter @workspace/jobportal test
corepack pnpm --filter @workspace/api-server run test:security
corepack pnpm audit --audit-level low
```

The build runs workspace type checks and builds the packages. Frontend tests cover public/protected route access and signup validation. API security tests cover request validation, redirects, token helpers, and messaging-related safeguards. GitHub Actions runs these checks for pushes and pull requests to `main`.

## Deploy

### Live services

- **Frontend:** [web-skill-hub.mallela9384.workers.dev](https://web-skill-hub.mallela9384.workers.dev)
- **API health:** [Render health endpoint](https://web-skill-hub.onrender.com/api/healthz)
- **API readiness:** [Render readiness endpoint](https://web-skill-hub.onrender.com/api/ready)

### Cloudflare Workers frontend

Build the frontend with its public API URL, then deploy the static assets using the Worker config:

```powershell
$env:VITE_API_URL = "https://web-skill-hub.onrender.com/api"
corepack pnpm --filter @workspace/jobportal build
Push-Location .\artifacts\jobportal
corepack pnpm dlx wrangler@4.177.0 deploy
Pop-Location
```

The Unix shell equivalent is:

```sh
VITE_API_URL=https://web-skill-hub.onrender.com/api \
  corepack pnpm --filter @workspace/jobportal build
cd artifacts/jobportal
corepack pnpm dlx wrangler@4.177.0 deploy
```

Set `CLOUDFLARE_API_TOKEN` locally before deploying. Prefer a token scoped to the target account and Worker deployment; do not use broad OAuth access or commit the token. See [Cloudflare deployment](./CLOUDFLARE_DEPLOYMENT.md) for details.

### API and alternative hosting

The API requires a Node.js host, MongoDB, and server-side environment variables. Render is the current live API host. The repository also contains optional AWS Amplify, App Runner, and EKS workflows; they run only when their required GitHub secrets and AWS OIDC role are configured. See [AWS deployment](./AWS_DEPLOYMENT.md) and the EKS secret preflight in `.github/workflows/deploy-eks.yml`.

## GitHub security

- `.github/SECURITY.md` explains private vulnerability reporting.
- `.github/dependabot.yml` schedules dependency and GitHub Actions update pull requests.
- CI runs builds, tests, and the dependency audit. CodeQL is configured for JavaScript/TypeScript and runs when the repository is public.
- Third-party GitHub Actions are pinned to full commit SHAs; Dependabot tracks updates.
- Deployment workflows use least-privilege job permissions and AWS OIDC instead of long-lived AWS access keys.
- Keep runtime credentials in the hosting provider's secret store. Do not commit `.env`, API tokens, private keys, or production credentials.

The workflows do not themselves enforce branch protection. In GitHub repository settings, protect `main`, require the `CI / validate` check before merging, and disable force pushes and branch deletion. Code scanning and secret-scanning availability depends on the repository visibility and GitHub plan.

## Security reports

Please do not report vulnerabilities in a public issue. Follow the private reporting instructions in [`.github/SECURITY.md`](./.github/SECURITY.md).
