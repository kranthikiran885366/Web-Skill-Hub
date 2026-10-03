# Cloudflare Pages Deployment

The frontend can be deployed to Cloudflare Pages as a static site. The current API is an Express 5 server using the MongoDB Node.js driver; it is not a Cloudflare Pages Function and must run on a Node-capable host unless the API is migrated to a Worker-compatible architecture.

## Pages configuration

- Repository root: `/`
- Install command: `corepack pnpm install --frozen-lockfile`
- Build command: `corepack pnpm --filter @workspace/jobportal build`
- Build output directory: `artifacts/jobportal/dist/public`

Set this Pages build environment variable for both Production and Preview:

- `VITE_API_URL=https://<your-api-host>/api`

`VITE_API_URL` is embedded in the frontend at build time. It must point to the deployed API, not `localhost` or `/api` on the Pages domain.
The Vite config defaults `PORT` to `5173` and `BASE_PATH` to `/`, so Cloudflare Pages does not need either variable for its static build.

## Workers static-assets deployment

If you are using the Cloudflare Workers Git integration instead of Pages, deploy only the built frontend as static assets. The Worker config is `artifacts/jobportal/wrangler.jsonc` and serves `dist/public` with single-page-app routing. Keep the Express API on a separate Node.js host.

Keep the install and Vite build commands above. Set the Worker deploy command to run from the frontend package directory so Wrangler reads its config instead of trying to detect the monorepo root:

```sh
cd artifacts/jobportal && npx wrangler deploy
```

Set `VITE_API_URL` to the public API origin plus `/api` in the build environment before deployment. If it is not set, the UI can load but API-backed features will request `/api` from the static Worker and fail.

## API host configuration

Deploy `artifacts/api-server` to a Node.js service. From the repository root, build with:

```sh
corepack pnpm --filter @workspace/api-server build
```

Start the service from `artifacts/api-server` with:

```sh
node --enable-source-maps ./dist/index.mjs
```

Configure the API host with `PORT`, `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, `FRONTEND_URL`, `API_PUBLIC_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` as applicable. For account welcome messages, newsletter welcome/job alerts, and password reset email, add `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and optionally `BREVO_SENDER_NAME` to the API host environment. The sender address must be verified in Brevo. New job alerts go only to active newsletter subscribers and include an unsubscribe link. Set `FRONTEND_URL` to the deployed Pages origin and `API_PUBLIC_URL` to the public API origin. The Google OAuth redirect URI must match `${API_PUBLIC_URL}/api/auth/google/callback` in Google Cloud Console.

Store secrets only in the hosting provider's environment settings. Do not commit `.env`.
