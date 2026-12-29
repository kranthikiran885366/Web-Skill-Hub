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
cd artifacts/jobportal && corepack pnpm dlx wrangler@4.177.0 deploy
```

Set `VITE_API_URL` to the public API origin plus `/api` in the build environment before deployment. If it is not set, the UI can load but API-backed features will request `/api` from the static Worker and fail.

For CLI deployments, use a Cloudflare API token scoped to the target account and Worker deployment. Export it as `CLOUDFLARE_API_TOKEN` in the local environment; do not put it in a repository file or paste it into chat. Avoid Wrangler's broad OAuth login when a narrowly scoped API token is available.

From the repository root, build and deploy with:

```sh
VITE_API_URL=https://<your-api-host>/api corepack pnpm --filter @workspace/jobportal build
cd artifacts/jobportal
corepack pnpm dlx wrangler@4.177.0 deploy
```

## API host configuration

Deploy `artifacts/api-server` to a Node.js service. From the repository root, build with:

```sh
corepack pnpm --filter @workspace/api-server build
```

Start the service from `artifacts/api-server` with:

```sh
node --enable-source-maps ./dist/index.mjs
```

Configure the API host with `PORT`, `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`, `FRONTEND_URL`, `API_PUBLIC_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` as applicable. For email delivery, add `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and optionally `BREVO_SENDER_NAME`; the sender address must be verified in Brevo. Set optional `CONTACT_NOTIFICATION_EMAIL` to receive contact-form submissions. For SMS, use the same API key and add `BREVO_SMS_SENDER` with a sender ID accepted by Brevo for your destination countries. SMS is sent only to phone-verified accounts that explicitly enable it. New job emails go only to active newsletter subscribers and include an unsubscribe link. Set `FRONTEND_URL` to the deployed Pages origin and `API_PUBLIC_URL` to the public API origin. The Google OAuth redirect URI must match `${API_PUBLIC_URL}/api/auth/google/callback` in Google Cloud Console.

SMS setup is server-side: authenticated users request a code at `POST /api/auth/phone/request-verification`, confirm it at `POST /api/auth/phone/confirm-verification`, then enable or disable SMS with `PATCH /api/auth/notification-preferences` (`{ "smsOptIn": true|false }`). Read the current state with `GET /api/auth/notification-preferences`. SMS password reset is available at `POST /api/auth/forgot-password/sms` with an E.164 `phone` value.

Store secrets only in the hosting provider's environment settings. Do not commit `.env`.
