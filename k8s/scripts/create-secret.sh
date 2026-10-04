#!/usr/bin/env bash
# =============================================================================
# Creates the launchgrid-secrets Kubernetes Secret from your .env file.
# Run: bash k8s/scripts/create-secret.sh
# Prerequisites: kubectl configured and pointing at your EKS cluster
# =============================================================================
set -euo pipefail

ENV_FILE="${1:-.env}"
NAMESPACE="launchgrid"
SECRET_NAME="launchgrid-secrets"

[ -f "${ENV_FILE}" ] || { echo "ERROR: ${ENV_FILE} not found"; exit 1; }

GREEN='\033[0;32m'; NC='\033[0m'
info() { echo -e "${GREEN}[INFO]${NC}  $*"; }

# Ensure namespace exists
kubectl get namespace "${NAMESPACE}" >/dev/null 2>&1 || \
  kubectl create namespace "${NAMESPACE}"

# Delete existing secret if present (for rotation)
kubectl delete secret "${SECRET_NAME}" -n "${NAMESPACE}" 2>/dev/null || true

# Build --from-literal args from .env (skip comments and blank lines)
ARGS=()
while IFS= read -r line || [ -n "$line" ]; do
  [[ "$line" =~ ^#.*$ || -z "$line" ]] && continue
  KEY="${line%%=*}"
  VALUE="${line#*=}"
  ARGS+=("--from-literal=${KEY}=${VALUE}")
done < "${ENV_FILE}"

kubectl create secret generic "${SECRET_NAME}" \
  -n "${NAMESPACE}" \
  "${ARGS[@]}"

info "Secret '${SECRET_NAME}' created in namespace '${NAMESPACE}'"
info "Verify: kubectl get secret ${SECRET_NAME} -n ${NAMESPACE}"
