#!/usr/bin/env bash
# =============================================================================
# LaunchGrid — Deploy to AWS EKS
# Run: bash k8s/scripts/deploy-eks.sh
# Prerequisites: aws CLI v2, kubectl, kustomize, docker
# =============================================================================
set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
APP_NAME="launchgrid"
ECR_REPO="${APP_NAME}-api"
ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPO}"
NAMESPACE="${APP_NAME}"
IMAGE_TAG=$(git rev-parse --short HEAD 2>/dev/null || echo "latest")

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ── Step 1: Build & push image ────────────────────────────────────────────────
info "Step 1/5 — Building and pushing Docker image..."
aws ecr get-login-password --region "${AWS_REGION}" | \
  docker login --username AWS --password-stdin \
  "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

docker build --platform linux/amd64 \
  -t "${ECR_URI}:${IMAGE_TAG}" \
  -t "${ECR_URI}:latest" .

docker push "${ECR_URI}:${IMAGE_TAG}"
docker push "${ECR_URI}:latest"
info "Pushed: ${ECR_URI}:${IMAGE_TAG}"

# ── Step 2: Update kubeconfig for EKS ────────────────────────────────────────
info "Step 2/5 — Updating kubeconfig for EKS cluster..."
aws eks update-kubeconfig \
  --name "${APP_NAME}-cluster" \
  --region "${AWS_REGION}"

# ── Step 3: Apply secrets from .env ──────────────────────────────────────────
info "Step 3/5 — Applying Kubernetes secrets..."
bash k8s/scripts/create-secret.sh .env

# ── Step 4: Deploy with kustomize (production overlay) ───────────────────────
info "Step 4/5 — Deploying to EKS with kustomize..."

# Patch the image tag in the production overlay
cd k8s/overlays/production
kustomize edit set image \
  "launchgrid-api=${ECR_URI}:${IMAGE_TAG}"
cd -

kubectl apply -k k8s/overlays/production

# ── Step 5: Wait for rollout ──────────────────────────────────────────────────
info "Step 5/5 — Waiting for rollout to complete..."
kubectl rollout status deployment/launchgrid-api \
  -n "${NAMESPACE}" \
  --timeout=300s

# Get ALB URL
ALB_URL=$(kubectl get ingress launchgrid-api \
  -n "${NAMESPACE}" \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo "pending")

echo ""
echo "================================================================"
echo -e "${GREEN}  EKS DEPLOYMENT COMPLETE${NC}"
echo "================================================================"
echo "  Image:       ${ECR_URI}:${IMAGE_TAG}"
echo "  Namespace:   ${NAMESPACE}"
echo "  ALB URL:     https://${ALB_URL}"
echo ""
echo "  Verify:"
echo "  kubectl get pods -n ${NAMESPACE}"
echo "  kubectl get ingress -n ${NAMESPACE}"
echo "  curl https://${ALB_URL}/api/healthz"
echo "================================================================"
