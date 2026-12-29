# Web Skill Hub / LaunchGrid

LaunchGrid helps students and early-career candidates find jobs and internships, and lets employers submit opportunities. The frontend is a React/Vite single-page app; the API is an Express service backed by MongoDB.

## Workspace

- `artifacts/jobportal` — React frontend, routes, forms, and static-site build.
- `artifacts/api-server` — Express API, authentication, and MongoDB access.
- `lib` — shared API and database packages.
- `aws`, `k8s`, and `*_DEPLOYMENT.md` — deployment configuration and guidance.

## Requirements and local setup

- Node.js 24 (see the API's Node runtime requirements).
- Corepack and pnpm 10.11.1 (the version declared in the root `package.json`).
- A MongoDB instance for API-backed functionality.

Install dependencies from the repository root:

```sh
corepack pnpm install --frozen-lockfile
```

Copy `.env.example` to `.env` and set the MongoDB connection, a strong `SESSION_SECRET`, and the frontend/API URLs. Configure OAuth and email credentials only when those features are needed. Keep `.env` out of version control.

Run the API and frontend in separate terminals:

```sh
corepack pnpm --filter @workspace/api-server dev
corepack pnpm --filter @workspace/jobportal dev
```

The API reads the root `.env`; the Vite frontend defaults to port `5173` and proxies `/api` to the configured API target. The API defaults to port `8080`.

## Routes and access

The home page (`/`), signup/login, job and company browsing, and informational pages are public. Profile, dashboard, admin, saved opportunities, and opportunity posting require authentication. Opening `/` as a signed-out visitor must display the public landing page, not redirect to sign-in.

Signup supports job-seeker and employer roles, email/password validation, terms acceptance, and Google sign-up when OAuth is configured. Tests do not create real user accounts; verify account creation only against a local or staging API with test data.

## Checks

Run from the repository root:

```sh
corepack pnpm run typecheck
corepack pnpm --filter @workspace/jobportal test
corepack pnpm --filter @workspace/api-server run test:security
corepack pnpm --filter @workspace/jobportal run build
corepack pnpm --filter @workspace/api-server run build
```

The frontend tests cover public landing/browsing routes, protected account routes, and signup validation including consent and password confirmation. API security tests cover URL/redirect validation, request-field filtering, token helpers, and transactional messaging.

## Deployment

The frontend is a static SPA. Set `VITE_API_URL` to the public API origin plus `/api` at frontend build time, then deploy `artifacts/jobportal/dist/public`. The Express API must run separately on a Node.js host with MongoDB and its required environment variables.

For the EKS workflow, provision the `launchgrid-secrets` Kubernetes Secret in the `launchgrid` namespace from a trusted secret source before deploying. The workflow fails before applying application manifests if the Secret is missing; no placeholder Secret is included in Kustomize.

See [Cloudflare deployment](./CLOUDFLARE_DEPLOYMENT.md) and [AWS deployment](./AWS_DEPLOYMENT.md) for provider-specific steps. For Cloudflare Workers, `artifacts/jobportal/wrangler.jsonc` enables SPA route fallback.
