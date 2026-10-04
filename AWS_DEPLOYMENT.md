# LaunchGrid — Complete AWS Deployment Guide

## Architecture

```
GitHub push to main
  │
  ├─ API changed ──► GitHub Actions (deploy-api.yml)
  │                       │
  │                  Docker build (linux/amd64)
  │                       │
  │                  Push to Amazon ECR
  │                       │
  │                  AWS App Runner (Express API :3001)
  │                       │
  │                  Secrets Manager (all env vars)
  │                       │
  │                  MongoDB Atlas (existing, unchanged)
  │
  └─ Frontend changed ──► GitHub Actions (deploy-frontend.yml)
                               │
                          AWS Amplify build (pnpm + Vite)
                               │
                          CloudFront CDN (built-in)
                               │
                          React SPA served globally

Users
  │
  ├─ https://YOUR_AMPLIFY_DOMAIN  ──► React SPA (Amplify + CloudFront)
  │                                        │ /api/* proxy
  └─────────────────────────────────────► AWS App Runner (Express API)
                                               │
                                          MongoDB Atlas
                                          Brevo Email/SMS
                                          Google OAuth
```

---

## Database Architecture

### Primary Database — MongoDB Atlas (unchanged)
The API server (`artifacts/api-server`) uses **MongoDB directly** via the
`mongodb` Node.js driver. No migration needed.

Collections managed by the API:
| Collection | Purpose |
|---|---|
| `users` | Accounts (seeker / recruiter / admin) |
| `jobs` | Job/opportunity listings |
| `companies` | Company profiles |
| `applications` | Job applications |
| `newsletter_subscribers` | Email alert subscribers |
| `contact_messages` | Contact form submissions |
| `password_reset_tokens` | TTL-indexed reset tokens (auto-expire 1h) |
| `phone_verification_codes` | TTL-indexed SMS codes (auto-expire 10m) |
| `audit_logs` | Immutable admin action log |
| `analytics_events` | Apply-click events |
| `reports` | User-submitted job reports |
| `site_content` | CMS content (admin editable) |
| `job_attachments.*` | GridFS PDF attachments |

All indexes are created automatically on first API startup via `getDb()` in
`artifacts/api-server/src/lib/mongo.ts`. No manual index creation needed.

### Secondary DB package — `lib/db` (PostgreSQL/Drizzle scaffold)
`lib/db` is a **workspace scaffold** with an empty schema. It is **not used**
by the API server at runtime. The Dockerfile copies its `package.json` and
`tsconfig.json` only for workspace resolution during the build stage — it is
excluded from the production runtime image.

---

## AWS Services Used

| Service | Purpose | Notes |
|---|---|---|
| AWS App Runner | Hosts Express API (Node 24) | Auto-scales, HTTPS built-in |
| Amazon ECR | Docker image registry | Scan on push enabled |
| AWS Amplify | Hosts React SPA + CDN | Auto-builds from GitHub |
| AWS Secrets Manager | All env vars / secrets | Injected into App Runner |
| AWS IAM | OIDC roles for GitHub Actions | No long-lived keys |
| CloudFront | CDN | Built into Amplify |

---

## Prerequisites

- AWS CLI v2: https://aws.amazon.com/cli/
- Docker Desktop
- `jq`: `brew install jq` / `apt install jq`
- Node.js 24 + pnpm (for local admin bootstrap)
- GitHub repository with code pushed

---

## Step 1 — One-Time: Enable GitHub OIDC in AWS (per account)

```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1
```

---

## Step 2 — Run the Deployment Script

```bash
# From repo root
bash aws/deploy.sh
```

The script does all of this automatically:
1. Creates ECR repository
2. Builds Docker image (`linux/amd64`) and pushes to ECR
3. Prompts for all secrets interactively (hidden input)
4. Deploys CloudFormation stack (App Runner + ECR + Secrets Manager + IAM)
5. Updates `API_PUBLIC_URL` in Secrets Manager with the real App Runner URL
6. Redeploys App Runner to pick up the updated secret
7. Bootstraps the first admin account in MongoDB Atlas
8. Verifies `/api/healthz` returns HTTP 200

---

## Step 3 — Set Up AWS Amplify (Frontend)

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
2. **New app → Host web app → GitHub**
3. Select your repo, branch: `main`
4. Amplify auto-detects `amplify.yml` — no manual build settings needed
5. Add environment variable:
   - `VITE_API_URL` = `https://<your-apprunner-url>/api`
6. Click **Save and deploy**
7. Note your Amplify domain: `https://main.XXXXXXX.amplifyapp.com`

### SPA Rewrite Rule (required for React Router)

Amplify Console → **Rewrites and redirects** → Add:

| Source address | Target address | Type |
|---|---|---|
| `</^[^.]+$\|\.(?!(css\|gif\|ico\|jpg\|js\|png\|txt\|svg\|woff\|woff2\|ttf\|map\|json)$)([^.]+$)/>` | `/index.html` | `200 (Rewrite)` |

---

## Step 4 — Update FRONTEND_URL

After Amplify gives you a domain, run:

```bash
bash aws/update-frontend-url.sh https://main.XXXXXXX.amplifyapp.com
```

This updates `FRONTEND_URL` in Secrets Manager and redeploys App Runner so
CORS allows the Amplify domain.

---

## Step 5 — Update Google OAuth Redirect URI

In [Google Cloud Console](https://console.cloud.google.com) →
APIs & Services → Credentials → your OAuth 2.0 Client:

Add to **Authorized redirect URIs**:
```
https://<your-apprunner-url>/api/auth/google/callback
```

---

## Step 6 — Add GitHub Actions Secrets

GitHub repo → Settings → Secrets and variables → Actions:

| Secret | Value | Where to find |
|---|---|---|
| `AWS_DEPLOY_ROLE_ARN` | IAM role ARN | CloudFormation output `GitHubActionsRoleArn` |
| `APP_RUNNER_SERVICE_ARN` | App Runner ARN | CloudFormation output `AppRunnerServiceArn` |
| `AMPLIFY_APP_ID` | Amplify app ID | Amplify Console URL or `aws amplify list-apps` |

---

## Step 7 — Verify Everything

```bash
# API health (expects {"status":"ok","services":{"api":"ok","database":"ok"}})
curl https://<apprunner-url>/api/healthz

# API readiness
curl https://<apprunner-url>/api/ready

# Public jobs endpoint
curl https://<apprunner-url>/api/jobs

# Frontend
open https://main.XXXXXXX.amplifyapp.com
```

---

## Admin Account Management

### Bootstrap first admin (done by deploy.sh automatically)
```bash
MONGODB_URI="..." MONGODB_DB="launchgrid" \
ADMIN_BOOTSTRAP_EMAIL="admin@example.com" \
ADMIN_BOOTSTRAP_PASSWORD="SecurePass@2024" \
ADMIN_BOOTSTRAP_NAME="Admin" \
  node artifacts/api-server/scripts/bootstrap-admin.mjs
```

### Check admin account status
```bash
MONGODB_URI="..." MONGODB_DB="launchgrid" \
  node artifacts/api-server/scripts/bootstrap-admin.mjs --check
```

### Reset admin password
```bash
MONGODB_URI="..." MONGODB_DB="launchgrid" \
ADMIN_BOOTSTRAP_EMAIL="admin@example.com" \
ADMIN_BOOTSTRAP_PASSWORD="NewSecurePass@2024" \
  node artifacts/api-server/scripts/bootstrap-admin.mjs --reset-password
```

### Run smoke test (full admin CRUD)
```bash
MONGODB_URI="..." MONGODB_DB="launchgrid" \
ADMIN_BOOTSTRAP_EMAIL="admin@example.com" \
ADMIN_BOOTSTRAP_PASSWORD="..." \
API_PUBLIC_URL="https://<apprunner-url>" \
  node artifacts/api-server/scripts/smoke-admin-crud.mjs
```

---

## Updating Secrets

```bash
# Get current secret
SECRETS_ARN="arn:aws:secretsmanager:us-east-1:ACCOUNT:secret:/launchgrid/production-XXXXX"
CURRENT=$(aws secretsmanager get-secret-value \
  --secret-id "$SECRETS_ARN" --query SecretString --output text)

# Update a key (e.g. rotate Brevo API key)
UPDATED=$(echo "$CURRENT" | jq '.BREVO_API_KEY = "new-key-here"')
aws secretsmanager update-secret \
  --secret-id "$SECRETS_ARN" \
  --secret-string "$UPDATED"

# Redeploy App Runner to pick up the change
aws apprunner start-deployment \
  --service-arn "arn:aws:apprunner:us-east-1:ACCOUNT:service/launchgrid-api/XXXXX" \
  --region us-east-1
```

---

## All Environment Variables Reference

Stored in Secrets Manager at `/${AppName}/production`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | `3001` — App Runner port |
| `NODE_ENV` | Yes | `production` |
| `MONGODB_URI` | Yes | MongoDB Atlas `mongodb+srv://...` connection string |
| `MONGODB_DB` | Yes | `launchgrid` — database name |
| `SESSION_SECRET` | Yes | 64-char hex — signs JWT tokens + newsletter unsubscribe tokens |
| `FRONTEND_URL` | Yes | Amplify domain — controls CORS + OAuth redirect + email links |
| `API_PUBLIC_URL` | Yes | App Runner URL — OAuth callback URL + email reset links |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth 2.0 client secret |
| `BREVO_API_KEY` | Yes | Brevo transactional email API key |
| `BREVO_SENDER_EMAIL` | Yes | Verified sender email in Brevo |
| `BREVO_SENDER_NAME` | No | Display name — defaults to `LaunchGrid` |
| `BREVO_SMS_SENDER` | No | Brevo SMS sender ID — leave blank to disable SMS |
| `CONTACT_NOTIFICATION_EMAIL` | No | Receives contact form submissions |
| `ADMIN_BOOTSTRAP_NAME` | Bootstrap only | First admin display name |
| `ADMIN_BOOTSTRAP_EMAIL` | Bootstrap only | First admin email |
| `ADMIN_BOOTSTRAP_PASSWORD` | Bootstrap only | First admin password (min 12 chars) |

---

## CI/CD Flow (After Initial Setup)

```
git push origin main
  │
  ├─ API files changed?
  │   └─ deploy-api.yml:
  │       1. Docker build --platform linux/amd64
  │       2. Push to ECR (tagged with git SHA + latest)
  │       3. aws apprunner update-service (new image tag)
  │       4. Poll until RUNNING (max 10 min)
  │       5. curl /api/healthz → must return 200
  │
  └─ Frontend files changed?
      └─ deploy-frontend.yml:
          1. aws amplify start-job --job-type RELEASE
          2. Poll until SUCCEED (max 20 min)
```

---

## Teardown

```bash
# Delete CloudFormation stack (App Runner, Secrets Manager, IAM roles)
# ECR and Secrets Manager have DeletionPolicy: Retain — delete manually if needed
aws cloudformation delete-stack --stack-name launchgrid-infra --region us-east-1

# Delete ECR repository and all images
aws ecr delete-repository --repository-name launchgrid-api --force --region us-east-1

# Delete Secrets Manager secret
aws secretsmanager delete-secret \
  --secret-id /launchgrid/production \
  --force-delete-without-recovery \
  --region us-east-1

# Delete Amplify app
aws amplify delete-app --app-id YOUR_AMPLIFY_APP_ID --region us-east-1
```

---

## Cost Estimate (Low Traffic)

| Service | Monthly Cost |
|---|---|
| App Runner (0.25 vCPU / 0.5 GB / 1 instance) | ~$5–15 |
| ECR (< 1 GB images) | ~$0.10 |
| Amplify (< 1 GB served) | ~$1–5 |
| Secrets Manager (1 secret) | ~$0.40 |
| **Total** | **~$7–21/month** |

Accurate estimate: https://calculator.aws
