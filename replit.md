# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### `jobportal` (React + Vite, JS-only)
A Naukri-style job portal serving job seekers and recruiters. Slug `jobportal`, previewPath `/`, port 24231.

Application code is **JavaScript** (.jsx/.js). Only the vendored shadcn/ui primitives in `src/components/ui/*` remain TSX.

Java-style layered structure under `src/`:
- `data/` — seed data (jobs, companies, categories, locations)
- `services/` — `storage.js`, `jobService.js`, `authService.js`, `applicationService.js` (all data flows through localStorage with the `jobportal:` prefix and a `jobportal:storage` custom event for live updates)
- `hooks/` — `useAuth.js`, `useJobsData.js` (`useJobs`, `useSavedJobs`, `useApplications`)
- `components/` — `layout/` (Navbar, Footer, PageShell), `home/` (Hero, Categories, Companies, FeaturedJobs, Stats, RecruiterCTA), `jobs/` (JobCard, JobFilters, SearchBar), `common/` (CompanyLogo)
- `pages/` — Home, Jobs, JobDetail, Companies, CompanyDetail, Login, Signup, Profile, PostJob, Dashboard
- `utils/helpers.js` — `cn`, `formatSalary` (INR/Lakhs), `formatDate`, `slugify`

Routing via `wouter` in `App.jsx`. Auth has two roles (`seeker`, `recruiter`); recruiters see Post-a-Job + Dashboard. Apply/save flows redirect to `/login` when unauthenticated.

Palette: orange primary (`24.6 95% 53.1%`), teal secondary (`175 60% 40%`), light bg.
