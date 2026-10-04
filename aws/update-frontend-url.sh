#!/usr/bin/env bash
# Usage: bash aws/update-frontend-url.sh https://main.XXXXXXX.amplifyapp.com
set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
APP_NAME="launchgrid"
STACK_NAME="${APP_NAME}-infra"
FRONTEND_URL="${1:-}"

[ -z "${FRONTEND_URL}" ] && { echo "Usage: bash aws/update-frontend-url.sh https://YOUR_AMPLIFY_DOMAIN"; exit 1; }

GREEN='\033[0;32m'; NC='\033[0m'
info() { echo -e "${GREEN}[INFO]${NC}  $*"; }

SECRETS_ARN=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" --region "${AWS_REGION}" \
  --query "Stacks[0].Outputs[?OutputKey=='SecretsArn'].OutputValue" --output text)

APPRUNNER_ARN=$(aws cloudformation describe-stacks \
  --stack-name "${STACK_NAME}" --region "${AWS_REGION}" \
  --query "Stacks[0].Outputs[?OutputKey=='AppRunnerServiceArn'].OutputValue" --output text)

CURRENT=$(aws secretsmanager get-secret-value \
  --secret-id "${SECRETS_ARN}" --region "${AWS_REGION}" \
  --query SecretString --output text)

UPDATED=$(echo "${CURRENT}" | jq --arg v "${FRONTEND_URL}" '.FRONTEND_URL = $v')

aws secretsmanager update-secret \
  --secret-id "${SECRETS_ARN}" --region "${AWS_REGION}" \
  --secret-string "${UPDATED}" >/dev/null

info "FRONTEND_URL updated to ${FRONTEND_URL}"

aws apprunner start-deployment \
  --service-arn "${APPRUNNER_ARN}" --region "${AWS_REGION}" >/dev/null

info "App Runner redeployment triggered — CORS will now allow ${FRONTEND_URL}"
