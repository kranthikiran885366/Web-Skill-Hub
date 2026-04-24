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

### `jobportal` — Connect2Code (React + Vite, JS-only)

Connect2Code is a courses marketplace inspired by Naukri's UX. The directory and file names retain the original `jobportal` / `JobCard` / `jobService` naming for backwards compatibility, but everything in the UI is rebranded around courses, providers, and learners. Slug `jobportal`, previewPath `/`, port 24231.

App code is **JavaScript** (.jsx/.js); only the vendored shadcn/ui primitives in `src/components/ui/*` remain TSX.

Java-style layered structure under `src/`:
- `data/` — seed data (jobs/courses, companies/providers, categories, locations) plus `reviews.js`, `testimonials.js`, `faqs.js`, `curriculum.js`
- `services/` — all data flows through `localStorage` (prefix `jobportal:`, broadcasts `jobportal:storage` CustomEvent for live updates)
  - `storage.js`, `jobService.js`, `authService.js`, `applicationService.js`
  - `cartService.js` (cart + orders), `reviewService.js` (reviews + ratings), `notificationService.js`, `progressService.js` (lesson progress)
- `hooks/` — `useAuth`, `useJobsData` (`useJobs`, `useSavedJobs`, `useApplications`), `useCart`, `useReviews`, `useNotifications`
- `components/`
  - `layout/` — Navbar (cart/notification/profile menus), Footer, PageShell
  - `home/` — Hero, Categories, Companies, FeaturedJobs, Stats, RecruiterCTA, **Testimonials**, **NewsletterBand**
  - `jobs/` — JobCard, JobFilters, SearchBar, **Curriculum**, **Reviews**, **CourseFAQ**, **WhatYoullLearn**
  - `common/` — CompanyLogo, **Logo** (sm/md/lg/xl branded with gradient backdrop), **NewsletterForm**, **PageHeader**, **FieldError**, **PasswordStrength**
- `pages/` — Home, Jobs, JobDetail, Companies, CompanyDetail, Login, Signup, Profile, PostJob, Dashboard, **About, Contact, Pricing, Faq, Terms, Privacy, Cookies, ForgotPassword, Cart, Checkout, OrderConfirmation, Wishlist, MyLearning, LearnCourse**
- `utils/helpers.js` — `cn`, `formatPrice` (INR), `formatDuration`, `formatDate`, `slugify`
- `utils/validation.js` — Zod schemas for **all** forms (login, signup, profile, course, contact, newsletter, forgot-password, review, checkout) with `passwordStrength()` helper

Routing via `wouter` in `App.jsx` with `<ScrollToTop>` on every navigation. Auth has two roles (`seeker`/learner, `recruiter`/instructor); recruiters see Create-Course + Dashboard, learners see My Learning + Wishlist.

**Strict form validation** — every form uses `react-hook-form` + `zod` resolver and renders inline `FieldError` messages with `aria-invalid`, plus a live `PasswordStrength` meter on signup.

**Cart & checkout** — paid courses can be added to cart; checkout applies a 15% bundle discount (subtotal > ₹5,000) and 18% GST, then creates an order via `createOrder` and auto-enrols the learner in every purchased course.

**Course detail** — Tabs for Overview / Curriculum / Reviews / FAQ. Curriculum is generated from each course's skills + duration; Reviews show rating histogram + write-review form; FAQ is per-course.

**LearnCourse** (`/learn/:id`) — gated by enrolment; mock video player, sidebar with module/lesson tree, lesson-level completion toggles, percent progress bar, certificate CTA on 100%.

**Logo** (`public/connect2code-logo.png`) is shown via the reusable `<Logo>` component (sizes: sm/md/lg/xl) with a gradient backdrop for visibility — used in Navbar (md), Footer (lg), Login/Signup right panel (xl).

Palette: vibrant purple primary (`262 83% 58%` — `#7c3aed`), soft lavender secondary (`264 60% 96%`), white background. Single source of truth lives in `src/index.css` CSS custom properties; every page consumes Tailwind tokens (`bg-primary`, `text-primary`, `bg-secondary`, `border-border`, `bg-muted`) so palette changes propagate globally.
