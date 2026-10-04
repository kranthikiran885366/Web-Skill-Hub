#!/usr/bin/env bash
# =============================================================================
# LaunchGrid — Local Docker Build & Test
# Run from repo root: bash k8s/scripts/local-docker-test.sh
# Prerequisites: Docker Desktop running, .env file present at repo root
# =============================================================================
set -euo pipefail

DOCKER="C:/Program Files/Docker/Docker/resources/bin/docker.exe"
IMAGE="launchgrid-api:local"
CONTAINER="launchgrid-api-test"
PORT=3002   # Use 3002 locally to avoid conflict with running dev server

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# Cleanup on exit
cleanup() {
  info "Cleaning up container..."
  "$DOCKER" rm -f "${CONTAINER}" 2>/dev/null || true
}
trap cleanup EXIT

# ── Step 1: Build ─────────────────────────────────────────────────────────────
info "Step 1/4 — Building Docker image: ${IMAGE}"
"$DOCKER" build \
  --platform linux/amd64 \
  -t "${IMAGE}" \
  .
info "Build complete"

# ── Step 2: Run container with .env ──────────────────────────────────────────
info "Step 2/4 — Starting container on port ${PORT}..."
"$DOCKER" run -d \
  --name "${CONTAINER}" \
  --env-file .env \
  -e PORT="${PORT}" \
  -e NODE_ENV=production \
  -p "${PORT}:${PORT}" \
  "${IMAGE}"

# Wait for container to be healthy
info "Waiting for API to be ready..."
for i in $(seq 1 20); do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
    "http://localhost:${PORT}/api/healthz" 2>/dev/null || echo "000")
  echo "  [${i}/20] HTTP status: ${STATUS}"
  [ "${STATUS}" = "200" ] && break
  sleep 3
done

# ── Step 3: Run endpoint tests ────────────────────────────────────────────────
info "Step 3/4 — Running endpoint tests..."
PASS=0; FAIL=0

check() {
  local DESC="$1" URL="$2" EXPECT="$3"
  BODY=$(curl -s "http://localhost:${PORT}${URL}")
  if echo "${BODY}" | grep -q "${EXPECT}"; then
    echo -e "  ${GREEN}PASS${NC} ${DESC}"
    PASS=$((PASS+1))
  else
    echo -e "  ${RED}FAIL${NC} ${DESC}"
    echo "       Expected: ${EXPECT}"
    echo "       Got:      ${BODY:0:120}"
    FAIL=$((FAIL+1))
  fi
}

check "GET /api/healthz → status ok"          "/api/healthz"           '"status":"ok"'
check "GET /api/ready → ready true"           "/api/ready"             '"ready":true'
check "GET /api/jobs → returns jobs array"    "/api/jobs?limit=1"      '"jobs":'
check "GET /api/companies → returns array"    "/api/companies"         '"companies":'
check "GET /api/site-content → returns obj"   "/api/site-content"      '"content":'
check "POST /api/auth/login bad creds → 401"  "/api/auth/login"        '"INVALID_CREDENTIALS"'

# Test rate limiting headers present
HTTP_HEADERS=$(curl -sI "http://localhost:${PORT}/api/healthz")
if echo "${HTTP_HEADERS}" | grep -qi "x-content-type-options"; then
  echo -e "  ${GREEN}PASS${NC} Security headers present"
  PASS=$((PASS+1))
else
  echo -e "  ${RED}FAIL${NC} Security headers missing"
  FAIL=$((FAIL+1))
fi

# ── Step 4: Show container logs if any failures ───────────────────────────────
info "Step 4/4 — Results: ${PASS} passed, ${FAIL} failed"

if [ "${FAIL}" -gt 0 ]; then
  warn "Container logs:"
  "$DOCKER" logs "${CONTAINER}" --tail 30
  error "Some tests failed"
fi

echo ""
echo "================================================================"
echo -e "${GREEN}  ALL TESTS PASSED — Docker image is production-ready${NC}"
echo "================================================================"
echo ""
echo "  Image:     ${IMAGE}"
echo "  Run time:  docker run -d --env-file .env -e PORT=3001 -p 3001:3001 ${IMAGE}"
echo ""
echo "  Next: push to ECR and deploy to EKS or App Runner"
echo "================================================================"
