# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:24-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.11.1 --activate

# Copy workspace root manifests first (layer cache)
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc \
     tsconfig.base.json tsconfig.json ./

# Copy package manifests for all workspace packages the API depends on
COPY lib/api-zod/package.json         ./lib/api-zod/package.json
COPY lib/api-zod/tsconfig.json        ./lib/api-zod/tsconfig.json
COPY lib/db/package.json              ./lib/db/package.json
COPY lib/db/tsconfig.json             ./lib/db/tsconfig.json
COPY lib/api-client-react/package.json ./lib/api-client-react/package.json
COPY lib/api-spec/package.json        ./lib/api-spec/package.json
COPY artifacts/api-server/package.json ./artifacts/api-server/package.json
COPY artifacts/api-server/tsconfig.json ./artifacts/api-server/tsconfig.json

# Force linux/amd64 native binaries (overrides pnpm-workspace.yaml platform exclusions)
ENV npm_config_platform=linux
ENV npm_config_arch=x64
ENV ESBUILD_BINARY_PATH=""

RUN pnpm install --frozen-lockfile

# Copy source files
COPY lib/api-zod/src      ./lib/api-zod/src
COPY lib/db/src           ./lib/db/src
COPY artifacts/api-server/src    ./artifacts/api-server/src
COPY artifacts/api-server/build.mjs ./artifacts/api-server/build.mjs

# Build the API (esbuild bundles everything into dist/index.mjs)
RUN pnpm --filter @workspace/api-server build

# ── Stage 2: Runtime ──────────────────────────────────────────────────────────
FROM node:24-alpine AS runner

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.11.1 --activate

# Only copy manifests needed for runtime prod deps
# lib/db is NOT included — API uses MongoDB directly, not Drizzle/pg
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY lib/api-zod/package.json         ./lib/api-zod/package.json
COPY lib/api-client-react/package.json ./lib/api-client-react/package.json
COPY lib/api-spec/package.json        ./lib/api-spec/package.json
COPY artifacts/api-server/package.json ./artifacts/api-server/package.json

# The esbuild bundle is self-contained — runtime only needs mongodb, bcryptjs, etc.
ENV npm_config_platform=linux
ENV npm_config_arch=x64
RUN pnpm install --frozen-lockfile --prod

# Copy the compiled bundle from builder
COPY --from=builder /app/artifacts/api-server/dist ./artifacts/api-server/dist

# Non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "const p=process.env.PORT||3001;fetch('http://localhost:'+p+'/api/healthz').then(r=>r.ok?process.exit(0):process.exit(1)).catch(()=>process.exit(1))"

CMD ["node", "--enable-source-maps", "./artifacts/api-server/dist/index.mjs"]
