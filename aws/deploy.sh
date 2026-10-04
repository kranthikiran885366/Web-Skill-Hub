#!/usr/bin/env bash
# =============================================================================
# LaunchGrid — Complete AWS Deployment Script
# Usage: bash aws/deploy.sh
# Run from the repository root.
# Prerequisites: aws CLI v2, docker, jq
# =============================================================================
set -euo pipefail

# ── Config ────────────────────────────────────────────────────────────────────
AWS_REGION="${AWS_REGION:-us-east-1}"
APP_NAME="launchgrid"
ECR_REPO="${APP_NAME}-api"
STACK_NAME="${APP_NAME}-infra"

# ── Colors ────────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ── Validate prerequisites ────────────────────────────────────────────────────
command -v aws    >/dev/null 2>&1 || error "aws CLI v2 not found — https://aws.amazon.com/cli/"
command -v docker >/dev/null 2>&1 || error "docker not found"
command -v jq     >/dev/null 2>&1 || error "jq not found — brew install jq / apt install jq"

AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
info "AWS Account: ${AWS_ACCOUNT_ID} | Region: ${AWS_REGION}"

ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}"

# ── Step 1: ECR repository (idempotent) ───────────────────────────────────────
info "Step 1/8 — Ensuring ECR repository exists..."
aws ecr describe-repositories \
  --repository-names "${ECR_REPO}" \
  --region "${AWS_REGION}" >/dev/null 2>&1 || \
aws ecr create-repository \
  --repository-name "${ECR_REPO}" \
  --image-scanning-configuration scanOnPush=true \
  --region "${AWS_REGION}" >/dev/null
info "ECR: ${ECR_URI}"

# ── Step 2: Build and push Docker image ───────────────────────────────────────
info "Step 2/8 — Building Docker image (linux/amd64)..."
aws ecr get-login-password --region "${AWS_REGION}" | \
  docker login --username AWS --password-stdin \
  "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

IMAGE_TAG=$(git rev-parse --short HEAD 2>/dev/null || echo "latest")
docker build \
  --platform linux/amd64 \
  -t "${ECR_URI}:${IMAGE_TAG}" \
  -t "${ECR_URI}:latest" \
  .
docker push "${ECR_URI}:${IMAGE_TAG}"
docker push "${ECR_URI}:latest"
info "Pushed: ${ECR_URI}:${IMAGE_TAG}"

# ── Step 3: Collect secrets ───────────────────────────────────────────────────
info "Step 3/8 — Collecting secrets..."
echo ""
warn "Enter production secrets (sensitive values are hidden):"
echo ""

read -rp  "  GitHub repo (org/repo):          " GITHUB_REPO
read -rp  "  MongoDB URI (mongodb+srv://...):  " MONGODB_URI
read -rp  "  MongoDB DB name [launchgrid]:     " MONGODB_DB
MONGODB_DB="${MONGODB_DB:-launchgrid}"
read -rsp "  Session Secret (min 32 chars):   " SESSION_SECRET; echo
read -rp  "  Google Client ID:                " GOOGLE_CLIENT_ID
read -rsp "  Google Client Secret:            " GOOGLE_CLIENT_SECRET; echo
read -rsp "  Brevo API Key:                   " BREVO_API_KEY; echo
read -rp  "  Brevo Sender Email:              " BREVO_SENDER_EMAIL
read -rp  "  Brevo Sender Name [LaunchGrid]:  " BREVO_SENDER_NAME
BREVO_SENDER_NAME="${BREVO_SENDER_NAME:-LaunchGrid}"
read -rp  "  Brevo SMS Sender (blank=off):    " BREVO_SMS_SENDER
read -rp  "  Contact Notification Email:      " CONTACT_NOTIFICATION_EMAIL
echo ""
warn "Admin bootstrap account (first admin user):"
read -rp  "  Admin Name [Administrator]:      " ADMIN_NAME
ADMIN_NAME="${ADMIN_NAME:-Administrator}"
read -rp  "  Admin Email:                     " ADMIN_EMAIL
read -rsp "  Admin Password (min 12 chars):   " ADMIN_PASSWORD; echo

# Validate session secret length
if [ "${#SESSION_SECRET}" -lt 32 ]; then
  error "SESSION_SECRET must be at least 32 characters"
fi
if [ "${#ADMIN_PASSWORD}" -lt 12 ]; then
  error "ADMIN_PASSWORD must be at least 12 characters"
fi

# ── Step 4: Deploy CloudFormation stack ───────────────────────────────────────
info "Step 4/8 — Deploying CloudFormation stack..."
aws cloudformation deploy \
  --template-file aws/cloudformation.yml \
  --stack-name "${STACK_NAME}" \
  --region "${AWS_REGION}" \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    AppName="${APP_NAME}" \
    ImageUri="${ECR_URI}:latest" \
    GitHubRepo="${GITHUB_REPO}" \
    MongodbUri="${MONGODB_URI}" \
    MongodbDb="${MONGODB_DB}" \
    SessionSecret="${SESSION_SECRET}" \
    GoogleClientId="${GOOGLE_CLIENT_ID}" \
    GoogleClientSecret="${GOOGLE_CLIENT_SECRET}" \
    BrevoApiKey="${BREVO_API_KEY}" \
    BrevoSenderEmail="${BREVO_SENDER_EMAIL}" \
    BrevoSenderName="${BREVO_SENDER_NAME}" \
    BrevoSmsSender="${BREVO_SMS_SENDER}" \
    ContactNotificationEmail="${CONTACT_NOTIFICATION_EMAIL}" \
    AdminBootstrapName="${ADMIN_NAME}" \
    AdminBootstrapEmail="${ADMIN_EMAIL}" \
    AdminBootstrapPassword="${ADMIN_PASSWORD}"

# ── Step 5: Get stack outputs ─────────────────────────────────────────────────
info "Step 5/8 — Reading stack outputs..."

get_output() {
  aws cloudformation describe-stacks \
    --stack-name "${STACK_NAME}" \
    --region "${AWS_REGION}" \
    --query "Stacks[0].Outputs[?OutputKey=='${1}'].OutputValue" \
    --output text
}

APPRUNNER_URL=$(get_output AppRunnerServiceUrl)
APPRUNNER_ARN=$(get_output AppRunnerServiceArn)
GITHUB_ROLE_ARN=$(get_output GitHubActionsRoleArn)
SECRETS_ARN=$(get_output SecretsArn)

info "App Runner URL: ${APPRUNNER_URL}"

# ── Step 6: Update API_PUBLIC_URL in Secrets Manager ─────────────────────────
info "Step 6/8 — Updating API_PUBLIC_URL = ${APPRUNNER_URL}..."
CURRENT=$(aws secretsmanager get-secret-value \
  --secret-id "${SECRETS_ARN}" \
  --region "${AWS_REGION}" \
  --query SecretString --output text)

UPDATED=$(echo "${CURRENT}" | jq --arg v "${APPRUNNER_URL}" '.API_PUBLIC_URL = $v')

aws secretsmanager update-secret \
  --secret-id "${SECRETS_ARN}" \
  --region "${AWS_REGION}" \
  --secret-string "${UPDATED}" >/dev/null

info "API_PUBLIC_URL updated in Secrets Manager"

# ── Step 7: Redeploy App Runner to pick up new secret ─────────────────────────
info "Step 7/8 — Redeploying App Runner..."
aws apprunner start-deployment \
  --service-arn "${APPRUNNER_ARN}" \
  --region "${AWS_REGION}" >/dev/null

info "Waiting for App Runner to reach RUNNING state..."
for i in $(seq 1 40); do
  STATUS=$(aws apprunner describe-service \
    --service-arn "${APPRUNNER_ARN}" \
    --region "${AWS_REGION}" \
    --query 'Service.Status' --output text)
  echo "  [${i}/40] Status: ${STATUS}"
  [ "${STATUS}" = "RUNNING" ] && break
  [ "${STATUS}" = "CREATE_FAILED" ] || [ "${STATUS}" = "DELETE_FAILED" ] && \
    error "App Runner deployment failed with status: ${STATUS}"
  sleep 15
done

# ── Step 8: Bootstrap admin account ──────────────────────────────────────────
info "Step 8/8 — Bootstrapping admin account in MongoDB..."
MONGODB_URI_VAL=$(echo "${CURRENT}" | jq -r '.MONGODB_URI')
MONGODB_DB_VAL=$(echo "${CURRENT}" | jq -r '.MONGODB_DB')

MONGODB_URI="${MONGODB_URI_VAL}" \
MONGODB_DB="${MONGODB_DB_VAL}" \
ADMIN_BOOTSTRAP_EMAIL="${ADMIN_EMAIL}" \
ADMIN_BOOTSTRAP_PASSWORD="${ADMIN_PASSWORD}" \
ADMIN_BOOTSTRAP_NAME="${ADMIN_NAME}" \
  node --env-file=/dev/null \
  artifacts/api-server/scripts/bootstrap-admin.mjs 2>&1 || \
  warn "Admin bootstrap skipped (account may already exist)"

# ── Verify health ─────────────────────────────────────────────────────────────
info "Verifying health endpoint..."
sleep 5
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${APPRUNNER_URL}/api/healthz" || echo "000")
if [ "${HTTP_STATUS}" = "200" ]; then
  info "Health check passed (HTTP 200)"
else
  warn "Health check returned HTTP ${HTTP_STATUS} — service may still be starting"
fi

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo "================================================================"
echo -e "${GREEN}  DEPLOYMENT COMPLETE${NC}"
echo "================================================================"
echo ""
echo "  API URL:             ${APPRUNNER_URL}"
echo "  App Runner ARN:      ${APPRUNNER_ARN}"
echo "  GitHub Actions Role: ${GITHUB_ROLE_ARN}"
echo "  Secrets ARN:         ${SECRETS_ARN}"
echo ""
echo -e "${YELLOW}  REQUIRED NEXT STEPS:${NC}"
echo ""
echo "  1. AWS Amplify Console → New app → Host web app"
echo "     Connect GitHub repo: ${GITHUB_REPO} (branch: main)"
echo "     Add env var: VITE_API_URL=${APPRUNNER_URL}/api"
echo "     Deploy → note your Amplify domain"
echo ""
echo "  2. Update FRONTEND_URL with your Amplify domain:"
echo "     bash aws/update-frontend-url.sh https://YOUR_AMPLIFY_DOMAIN"
echo ""
echo "  3. Update Google OAuth redirect URI:"
echo "     ${APPRUNNER_URL}/api/auth/google/callback"
echo ""
echo "  4. Add GitHub Actions secrets:"
echo "     AWS_DEPLOY_ROLE_ARN    = ${GITHUB_ROLE_ARN}"
echo "     APP_RUNNER_SERVICE_ARN = ${APPRUNNER_ARN}"
echo "     AMPLIFY_APP_ID         = (from Amplify Console)"
echo ""
echo "  5. Smoke test admin:"
echo "     MONGODB_URI='...' MONGODB_DB='${MONGODB_DB}' \\"
echo "     ADMIN_BOOTSTRAP_EMAIL='${ADMIN_EMAIL}' \\"
echo "     ADMIN_BOOTSTRAP_PASSWORD='...' \\"
echo "     API_PUBLIC_URL='${APPRUNNER_URL}' \\"
echo "     node artifacts/api-server/scripts/smoke-admin-crud.mjs"
echo ""
echo "  6. Health check:"
echo "     curl ${APPRUNNER_URL}/api/healthz"
echo "================================================================"
