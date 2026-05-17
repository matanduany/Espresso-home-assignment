# Trial Issue Log — High-Level Design (HLD)

**Founding Engineer Home Assignment — Espresso**
**Stack:** Node.js + PostgreSQL + React  ·  **Deploy:** GCP (Cloud Run + Cloud SQL)

---

## 1. Overview

The Trial Issue Log is a lightweight web application that tracks issues discovered during clinical trial site visits. Users can create, edit, resolve, and delete issues, filter and search a list view, ingest a CSV of historical issues, and view a small dashboard summarizing counts by status and severity.

The system is built end-to-end (database + API + UI) with a clear deployment path to Google Cloud Platform free tier. Local development and testing run entirely on Docker Compose, so the reviewer can clone the repo and have a working stack in under two minutes.

### 1.1 Scope

- CRUD for issues (title, description, site, severity, status, timestamps)
- List view with text search, status/severity filters, sort by createdAt desc
- Dashboard with counts by status and severity
- CSV import endpoint to ingest `issues.csv`
- Docker Compose for local dev and testing (single-command up)
- Unit + end-to-end tests in CI
- GCP deployment (Cloud Run + Cloud SQL)

### 1.2 Out of Scope (for this iteration)

- Real authentication / multi-tenancy (stub user only, if time permits)
- Audit trail, role-based access
- Real-time updates, notifications, attachments
- Advanced reporting / BI

---

## 2. High-Level Architecture

Three-tier monolith with clear separation between presentation, application, and data layers. Frontend and backend deploy independently and communicate over HTTPS/JSON. Local and cloud topologies are intentionally similar so behavior matches between the two.

### Logical diagram

```
┌─────────────┐   HTTPS/JSON   ┌──────────────────┐   TCP/SSL   ┌──────────────┐
│  Browser    │ ─────────────> │  Node API        │ ──────────> │  PostgreSQL  │
│  React SPA  │ <───────────── │  Express + Zod   │ <────────── │  (Cloud SQL) │
└─────────────┘                └──────────────────┘             └──────────────┘
       │                              │
       │ static assets                │ CSV import (multipart)
       ▼                              ▼
  Cloud Storage +              Cloud Run (serverless container)
  Cloud CDN (or Cloud Run)
```

### 2.1 Components

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite + TS | Renders issues table, create/edit form, filters, dashboard. Calls API via fetch. |
| Backend API | Node.js + Express | REST endpoints, input validation (Zod), CSV parsing, business rules. |
| Database | PostgreSQL 16 | Persistent storage for issues. Single table with indexes on status/severity/createdAt. |
| ORM / Query | Prisma | Type-safe queries, migrations, schema source-of-truth. |
| Validation | Zod | Shared request schemas + inferred TS types across frontend and backend. |
| Local orchestration | Docker Compose | Brings up API, DB, and frontend with one command. Used in dev and CI. |
| Cloud runtime | Cloud Run | Serverless container hosting for the API (and optionally the frontend). |
| Cloud DB | Cloud SQL (Postgres) | Managed PostgreSQL on GCP. Same engine as local for parity. |

---

## 3. Technology Choices & Justification

Each decision is split into what fits the 3-5 hour assignment vs what would change at production scale.

### 3.1 Framework — Express

**Assignment:** Express.js with TypeScript. Minimal boilerplate, fastest path to a working API. Drop-in ecosystem (multer for CSV upload, cors, helmet, pino-http for logging).

**At scale:** Consider NestJS (opinionated modules + DI scale better past ~30 routes) or Fastify (better perf + first-class schema validation). Express is fine until structure becomes the bottleneck.

### 3.2 Database — PostgreSQL (local) / Cloud SQL (prod)

**Assignment:** PostgreSQL 16 in a Compose service locally; Cloud SQL for Postgres in production. Same engine on both sides means no surprises between dev and prod. Postgres gives me native enums, full-text search, strong constraints, and JSON columns if/when needed.

**At scale:** Stick with Postgres on Cloud SQL. Add a read replica for dashboard / reporting queries, partition by `site_id` or `created_at` if volume grows, and introduce a full-text search index. For cross-trial analytics, ETL into BigQuery — clinical-ops dashboards don't belong in the transactional DB.

### 3.3 Frontend — React + Vite

**Assignment:** React + Vite + TypeScript + TailwindCSS. Vite gives instant HMR and a small prod bundle. TanStack Query for server state — caching, loading states, optimistic updates handled out of the box.

**At scale:** Stay on React. Add a real design system (shadcn or internal), proper routing, feature flags, and a monorepo (pnpm workspaces / Turborepo) once multiple apps share components and types. Next.js only if SSR/SEO become relevant — unlikely for an internal clinical-ops tool.

### 3.4 Shared types & validation — Zod

Zod schemas live in a shared module, used by Express for request validation and by the frontend for forms. Types are inferred (`z.infer`), so the contract stays in sync without code generation.

---

## 4. Local Development — Docker Compose

Every local task — dev, tests, CSV imports, manual exploration — runs through Docker Compose. The reviewer should be able to clone the repo and run a single command:

```bash
$ git clone <repo> && cd trial-issue-log
$ cp .env.example .env
$ docker compose up --build

# API:      http://localhost:3000
# Frontend: http://localhost:5173
# DB:       postgres://app:app@localhost:5432/issues
```

### 4.1 Services

| Service | Image | Notes |
|---|---|---|
| `db` | `postgres:16-alpine` | Volume-mounted `/var/lib/postgresql/data` for persistence. Healthcheck via `pg_isready` so api waits for it. |
| `api` | custom (Node 20 LTS) | Mounts `./server` for hot reload (`tsx watch`). `depends_on` db with healthcheck. Runs Prisma migrate on start in dev mode. |
| `web` | custom (Node 20 LTS) | Vite dev server on port 5173. Mounts `./frontend`. Proxies `/api` to the api service. |
| `test-db` | `postgres:16-alpine` | Separate DB instance for integration / E2E tests. Started via a compose profile so it doesn't run by default. |

### 4.2 Compose profiles

- **default** — `db`, `api`, `web`. The everyday dev loop.
- **test** — `db`, `test-db`, `api`. Used by `docker compose --profile test up` and by CI for integration tests.
- **e2e** — `db`, `api`, `web`, plus a Playwright runner container that hits the running stack. Used by `npm run test:e2e` and by CI.

### 4.3 Why Compose (not just npm scripts)

- Reviewer doesn't need Postgres installed locally. One dependency: Docker.
- Identical Postgres version in dev, CI, and a close cousin on Cloud SQL.
- E2E tests run against a real database, not mocks.
- CI uses the same compose file as developers — no separate "works on my machine" config drift.

---

## 5. Data Model

### 5.1 Schema

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | UUID | PK | Server-generated. UUID over serial int — safer in URLs, friendlier to distributed systems later. |
| `title` | VARCHAR(200) | NOT NULL | Required. Length-capped to keep list rendering tidy. |
| `description` | TEXT | NOT NULL | Required, unbounded length. |
| `site` | VARCHAR(50) | Indexed | Free-text for now ("Site-101"). At scale: FK to sites table. |
| `severity` | ENUM | NOT NULL | `minor` \| `major` \| `critical`. Native PG enum for integrity + query speed. |
| `status` | ENUM | NOT NULL | `open` \| `in_progress` \| `resolved`. Default `open`. |
| `createdAt` | TIMESTAMPTZ | NOT NULL | Default `now()`. Indexed (sort key). |
| `updatedAt` | TIMESTAMPTZ | NOT NULL | Default `now()`. Updated on every PATCH via Prisma `@updatedAt`. |
| `deletedAt` | TIMESTAMPTZ | NULL | Soft-delete marker. NULL = live row, non-NULL = deleted at that time. All list/get queries filter on `deletedAt IS NULL` via a Prisma middleware. |

### 5.2 Indexes

- **Primary key** on `id` (UUID).
- **Composite** `(deletedAt, status, severity, createdAt DESC)` — supports the dashboard counts and the default list query in one scan. `deletedAt` leads so the planner can short-circuit on the partial-index condition.
- **Partial index** `WHERE deletedAt IS NULL` on the main list-query columns — keeps the index small since deleted rows are excluded from the working set.
- **Index** on `createdAt DESC` for the default list sort.
- **GIN trigram on title** — enables ILIKE search efficiently. Skip for v1, add when search slows.

### 5.3 Soft delete

DELETE on an issue does not remove the row — it sets `deletedAt = now()`. The row stays in the database and disappears from every read path.

**Why soft delete here:** clinical trials are a regulated domain. "This issue used to exist and was then removed" is itself an auditable event. Hard delete erases that history. Soft delete also makes accidental deletes recoverable, which a Resolve/Delete UI almost guarantees will happen.

**Implementation:**

- **Prisma middleware** intercepts every query. On `findMany`/`findUnique`/`findFirst` it injects `where: { deletedAt: null }`. On delete it converts to `update: { deletedAt: new Date() }`. This means application code stays clean — no service needs to remember the filter.
- **Bypass when needed:** an admin endpoint `GET /api/v1/issues/:id?includeDeleted=true` reads the raw row. Used by tooling and (later) an audit viewer. Not exposed in the UI.
- **Restore endpoint:** `POST /api/v1/issues/:id/restore` sets `deletedAt` back to NULL. Returns 404 if the row was never deleted.
- **Unique constraints:** none on this table today, but the pattern to remember is to make any unique constraint conditional on `deletedAt IS NULL` — otherwise a soft-deleted row blocks re-creating one with the same value.
- **Hard delete is not exposed:** retention/purge of soft-deleted rows is a separate scheduled Cloud Run Job (e.g., purge rows where `deletedAt < now() - 7 years`) that runs against audit policy, not at user request.

**Trade-offs:**

- Every query gains a `deletedAt` filter. With the partial index this is free; without it you'd pay a small scan cost on huge tables.
- Developers must remember the middleware exists. The risk is somebody using raw SQL or `$queryRaw` and forgetting the filter. Linting / code review catches this; integration tests covering soft-delete behavior catch the rest.
- Storage grows monotonically until the purge job runs. Acceptable — issues are small rows, and the regulatory value of keeping them outweighs the cost.

---

## 6. API Design

REST over JSON. Versioned under `/api/v1`. All endpoints validate inputs with Zod and return a structured error contract.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/issues` | List issues. Query: `q`, `status`, `severity`, `page`, `pageSize`. Sorted by createdAt desc. |
| GET | `/api/v1/issues/:id` | Get one issue. 404 if not found. |
| POST | `/api/v1/issues` | Create. Body: title, description, site, severity (default minor), status (default open). |
| PATCH | `/api/v1/issues/:id` | Partial update. Used for edit and for the inline "Resolve" action. |
| DELETE | `/api/v1/issues/:id` | Soft delete. Sets `deletedAt = now()` via Prisma middleware. Returns 204. Row disappears from all list/get reads. |
| POST | `/api/v1/issues/:id/restore` | Undoes a soft delete (sets `deletedAt = NULL`). 404 if the row was never deleted. |
| GET | `/api/v1/dashboard/summary` | Returns `{ byStatus, bySeverity }`. Single SQL with GROUP BY. Excludes soft-deleted rows. |
| POST | `/api/v1/issues/import` | `multipart/form-data`, accepts `issues.csv`. Returns `{ inserted, skipped, errors[] }`. |
| GET | `/healthz` | Liveness probe. Cloud Run uses this for startup readiness. |

### 6.1 Error contract

All errors return `{ error: { code, message, details? } }`. HTTP codes: 400 (validation), 404 (not found), 409 (conflict), 500 (server). Zod errors are flattened into `details`.

### 6.2 Pagination

`GET /issues` is paginated end-to-end. Even with a few rows today, baking it in from the start avoids the "this list grew without anyone noticing" failure mode that issue trackers hit at every company.

**Strategy: offset / page-based for v1, cursor-based as an upgrade.**

**Request shape:**

- `page` — 1-indexed integer. Default 1. Validated as integer ≥ 1, max 10,000.
- `pageSize` — integer. Default 20. Validated as integer between 1 and 100. The cap prevents a malicious or careless client from asking for 10 million rows.
- Existing filters (`q`, `status`, `severity`) apply before pagination.

**Response shape:**

```json
{
  "data": [ /* Issue[], up to pageSize items */ ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 137,
    "totalPages": 7,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**SQL execution:**

- List query: `SELECT ... WHERE filters... ORDER BY createdAt DESC LIMIT $pageSize OFFSET ($page - 1) * $pageSize`.
- Count query: `SELECT COUNT(*) WHERE filters...` — runs in parallel with the list query (`Promise.all` in the handler) so total latency is one round-trip, not two.
- Both queries hit the same composite index, so the planner only seeks the slice it needs.

**Frontend behavior:**

- URL params (`?page=2&pageSize=20`) so pagination state is shareable and bookmarkable.
- TanStack Query `keepPreviousData` keeps the current page visible while the next page fetches — avoids the table flashing empty between pages.
- Numbered page list when `totalPages ≤ 10`; otherwise `« ‹ 1 ... 4 5 6 ... 23 › »`.
- Changing a filter or search resets to page 1, since the old offset no longer makes sense against the new result set.

**Why offset for v1, cursor later:**

- **Offset is simpler** — users get a real page count and can jump to page 5. The user-facing UX clinical reviewers expect.
- **Cost at scale** — `OFFSET 50000` forces Postgres to seek-and-skip 50,000 rows. Fine up to ~10k issues, painful past that.
- **Cursor upgrade path** — add `?after=<base64(createdAt|id)>` as an alternative to `page`. The API can support both. Cursor is preferred for infinite-scroll or for data-export endpoints, but loses random-access page jumps.
- **Sort stability** — `ORDER BY createdAt DESC` alone is not stable if two rows share a timestamp. The composite key `(createdAt DESC, id DESC)` is the actual sort, so pagination doesn't skip or repeat rows across pages.

---

## 7. Frontend Design

### 7.1 Pages

- **`/issues`** — create form on top, filters (search, status, severity), table with inline Resolve/Edit/Delete, CSV upload.
- **`/dashboard`** — two rows of summary cards: Open/In Progress/Resolved and Minor/Major/Critical, fed by `/dashboard/summary`.
- **Navigation** — simple top bar with two links. No router complexity for v1.

### 7.2 State

TanStack Query is the source of truth for server state. Local UI state (filter inputs, form drafts) stays in component state. No Redux — overkill at this scale.

### 7.3 UX details

- Optimistic update on Resolve — the row's status flips immediately, rollback on API error.
- Debounced search input (300ms) to avoid hammering the API.
- Empty states for "no issues yet" and "no results for filters".
- Toast notifications for create/update/delete success and failure.

---

## 8. Testing Strategy

Five layers of tests, mapped to the cost they add and the bugs they catch.

### 8.1 Test pyramid

```
        ┌────────────┐
        │    E2E     │   ~8 tests   (Playwright, full stack via Compose)
        ├────────────┤
        │ Contract   │   ~6 tests   (Zod schemas as the API contract, both sides)
        ├────────────┤
        │ Integration│   ~25 tests  (supertest + real Postgres in test-db)
        ├────────────┤
        │ Component  │   ~12 tests  (React Testing Library on UI components)
        ├────────────┤
        │    Unit    │   ~35 tests  (Vitest, pure functions + Zod schemas)
        └────────────┘
```

### 8.2 Unit tests

**Tooling:** Vitest (faster than Jest, same API, native TS, plays nicely with Vite). Property-based tests with fast-check on parsers and validators.

**Zod schemas (12 tests):**

- Each field validator: required-when-missing, type rejection, length cap at boundary (199, 200, 201).
- Severity enum: accepts all three values, rejects "high", rejects empty, rejects uppercase.
- Status enum: accepts all three, rejects unknown values.
- PATCH schema (partial): every field optional, but at least one required.
- Pagination schema: `page ≥ 1`, `pageSize` 1-100, rejects 0, rejects 101, rejects "abc", coerces "5" to 5.
- Filter schema: `q` is optional string, status/severity optional enums.

**CSV parsing (8 tests):**

- Happy path — the assignment's `issues.csv` parses to 4 valid issues.
- Missing required column (no title) → row error with column name.
- Invalid enum (severity="high") → row error with field name and allowed values.
- Malformed ISO date in createdAt → row error.
- Trailing comma / empty trailing line → silently skipped, not counted as error.
- Quoted comma in description → preserved correctly.
- BOM (Windows-saved CSV) → stripped, parses fine.
- Empty file → returns `{ inserted: 0, errors: [] }` with 200, not 500.

**Pure functions (10 tests):**

- Dashboard aggregation — given a list of issues, returns correct `{byStatus, bySeverity}`. Includes empty list returning all zeros.
- Pagination math — given total=137 and pageSize=20, returns totalPages=7. Boundary: total=0, total=20, total=21.
- Sort key builder — composite `(createdAt DESC, id DESC)` ordering correctness.
- Query-string builder for filters — handles undefined, empty string, array values.
- Debounce helper — fires once after the delay, cancels on rapid input.

**Property-based (5 tests with fast-check):**

- For any valid Issue object, Zod parse-then-serialize round-trips identically.
- For any list of issues, `count(byStatus.open) + count(byStatus.in_progress) + count(byStatus.resolved) === total`.
- Pagination math: for any (total, pageSize) with pageSize ≥ 1, `ceil(total/pageSize) === computed totalPages`.
- CSV round-trip: `parse(stringify(issue)) === issue` for any valid issue.
- For any filter combination, the count query and the list query agree (same WHERE clause).

**Properties:** no I/O, no DB, no network. Run in milliseconds. First thing CI executes — fastest feedback. Target: ~35 tests, <2s suite.

### 8.3 Component tests (frontend)

**Tooling:** Vitest + React Testing Library + MSW (mock service worker) to intercept fetch calls. Tests render real components against a mocked API, so they catch rendering bugs and event-handler bugs without spinning up the backend.

**What's covered:**

- **CreateIssueForm** — renders all fields; submit with invalid input shows Zod errors inline; submit with valid input calls `onCreate` with the right payload; loading state disables the button.
- **IssuesTable** — renders rows from props; empty state when zero rows; "no results" state when filters are set but result set is empty; Resolve button calls the callback with id; Delete button asks for confirmation first.
- **FiltersBar** — search input debounces to 300ms; status/severity dropdowns dispatch on change; "Clear filters" resets all three and the page to 1.
- **Pagination component** — renders correct page numbers given (page=1, total=137, pageSize=20); next/prev disabled at edges; jump-to-page works; collapses to ellipsis form when totalPages > 10.
- **DashboardCards** — renders six cards with correct counts; shows loading skeletons before data arrives; shows error state on fetch failure.
- **CSVUpload** — accepts a file via input, calls the upload mutation; shows success toast on `{ inserted: 4 }`; shows error list when row errors come back.

**Properties:** DOM-level, no real network. ~12 tests, ~3-5s suite. Catches the bugs unit tests don't — wrong props wiring, missing aria labels, broken event handlers.

### 8.4 Integration tests (backend)

**Tooling:** Vitest + supertest, against a real Postgres (`test-db` in Compose). Each test wraps in a transaction that rolls back at teardown — tests are isolated and order-independent. A small factory module (faker-backed) generates valid Issue payloads on demand.

**CRUD (6 tests):**

- POST /issues — 201 on valid body, returns persisted row with id, createdAt, updatedAt, deletedAt=null.
- POST /issues — 400 on missing title, response includes Zod details with field path.
- POST /issues — 400 on unknown severity, mentions allowed values.
- GET /issues/:id — 200 with the row; 404 for an unknown UUID; 400 for a malformed UUID.
- PATCH /issues/:id — partial update succeeds, updatedAt strictly greater than createdAt afterward.
- PATCH /issues/:id — 404 for unknown id; 400 for empty body.

**List, filter, search (5 tests):**

- GET /issues — default sort is createdAt DESC, then id DESC for stability under timestamp collisions.
- GET /issues?status=open — only open rows returned; resolved/in_progress excluded.
- GET /issues?severity=critical — only critical rows.
- GET /issues?q=consent — ILIKE match on title, case-insensitive.
- GET /issues?status=open&severity=critical&q=drug — combined filters AND together.

**Pagination (4 tests):**

- Seed 50 rows. GET /issues?page=1&pageSize=20 returns 20 rows, total=50, totalPages=3, hasNext=true, hasPrev=false.
- Page 2 returns the next 20, hasNext=true, hasPrev=true.
- Page 3 returns 10 rows, hasNext=false.
- pageSize=101 → 400 with a Zod error; page=0 → 400; page=99999 with empty result → 200 with data=[] and correct pagination block.

**Soft delete (5 tests):**

- DELETE /issues/:id returns 204. The row is no longer returned by GET /issues or GET /issues/:id.
- After delete, the row still exists in the DB with `deletedAt` set — verified by querying the test DB directly (bypassing the Prisma middleware).
- Soft-deleted rows are excluded from the dashboard summary counts.
- POST /issues/:id/restore on a deleted row → 200, the row reappears in GET /issues with `deletedAt=null`.
- POST /issues/:id/restore on a live row → 404 ("not deleted").

**Other (5 tests):**

- GET /dashboard/summary — seeded fixture of known counts, response matches exactly.
- POST /issues/import with issues.csv — 4 rows inserted, all queryable via GET /issues afterward.
- POST /issues/import with malformed CSV — per-row errors returned, inserted count matches successful rows only, transaction rolls back rejected rows.
- POST /issues/import — file size > 5 MB → 413 Payload Too Large.
- GET /healthz — 200 with `{ status: "ok" }`; if the DB is down (simulate by closing pool), returns 503.

**Properties:** real DB, real router, real validation, real Prisma middleware. These catch bad SQL, wrong index assumptions, missing soft-delete filters, transaction misuse. Suite runs ~10-20s.

### 8.5 Contract tests

**Tooling:** the shared Zod schemas in `@app/schemas` are imported by both backend and frontend. Contract tests assert that the schemas the frontend uses for forms and the schemas the backend uses for validation are the same object (`===`) or pass each other's fixtures.

**Why this layer:** the most common backend-frontend bug is a silent schema drift — backend renames a field, frontend keeps sending the old name, integration breaks in production. Contract tests catch this in CI before deploy.

**What's covered (6 tests):**

- Issue schema in shared lib matches what the API returns for GET /issues/:id (sampled fixture, parsed both directions).
- Create payload schema in shared lib is what POST /issues accepts — sample valid + invalid payloads parsed consistently on both sides.
- Pagination response schema parses real API responses (caught with supertest, validated with Zod).
- Error response schema `{ error: { code, message, details? } }` — every error path of every endpoint returns a payload matching the schema.
- Filter query schema is what the frontend sends and what the backend accepts.
- Enum values for severity/status are identical strings on both sides — exported from a single source-of-truth file.

### 8.6 End-to-end tests

**Tooling:** Playwright, driving a real Chromium against the full Compose stack (db + api + web). Each test starts with a clean DB (a `test:reset` hook truncates issues before the suite runs).

**What's covered (8 tests):**

- **Create issue:** fill the form, submit, see the new row appear at the top of the table.
- **Create → resolve:** create a row, click Resolve, see the status badge flip to "resolved", see the dashboard's Resolved count increment by one.
- **Edit issue:** open the edit modal, change the title, save, see the new title in the table and verify updatedAt is later than createdAt.
- **Delete → restore:** delete a row, confirm it disappears from the table; navigate to a hypothetical admin view (or hit the restore endpoint via the test) and verify the row can come back. Mostly to prove the soft-delete contract end-to-end.
- **Filter & search:** type a search term, the table narrows; pick status=open, only open issues visible; clear filters resets everything and returns to page 1.
- **Pagination flow:** seed 25 rows, see page 1 shows 20 + pagination control; click "Next", page 2 shows the remaining 5; change pageSize to 10, jump to page 3, verify correct rows.
- **CSV import:** upload `issues.csv`, see a success toast with 4 inserted, those rows now appear in the table.
- **CSV import with errors:** upload a CSV with two bad rows out of six, see partial-success toast (4 inserted, 2 errors) and an error detail panel showing the row numbers and reasons.

**Properties:** treats the system as a black box. Catches CORS misconfig, env-var typos, frontend calling the wrong endpoint, build artifacts that don't actually work. Runs in a dedicated CI job (slow, ~60-90s). Traces uploaded on failure for fast diagnosis.

### 8.7 Coverage targets

| Layer | Target | Gate | Rationale |
|---|---|---|---|
| Unit (lines) | 90% | Hard fail | Pure functions and schemas should be easy to cover. Anything below 90% is a smell. |
| Unit (branches) | 85% | Hard fail | Validation logic has many branches; aim high. |
| Component | 75% | Hard fail | Some rendering paths (loading skeletons, error states) are hit by tests; small leaf components may not be. |
| Integration | Route coverage | Hard fail | Every API route has at least one happy-path and one error-path test. Coverage % less meaningful here. |
| E2E | Critical flows | Warn | E2E is expensive; we cover the 8 flows users would actually notice breaking. |

Coverage is reported via `vitest --coverage` (c8 backend) and `vitest --coverage` with the React preset. PRs that drop coverage below the gate fail CI; PRs that drop coverage but stay above the gate get a warning comment with the diff.

### 8.8 What's deliberately not tested

- **Visual regression:** not worth the maintenance for a v1 UI. Add Percy or Chromatic when the design stabilizes.
- **Load / performance:** dataset size is trivial. Add k6 or Artillery scripts once we have realistic volumes.
- **Security / pen testing:** auth is stubbed; real security tests come with real auth. ZAP baseline scan in CI is a small cheap add later.
- **Cross-browser:** Playwright runs on Chromium only for the assignment. Firefox/WebKit added in CI when users actually use them.
- **Chaos / fault injection:** kill-the-DB-mid-request and similar. Worth it once we're past v1 and reliability matters more than features.

### 8.9 Test data strategy

- **Factories over fixtures:** a `makeIssue(overrides?)` function returns a valid issue with sensible defaults. Tests override only what matters. This avoids the "editing fixture A breaks 30 unrelated tests" trap.
- **Faker for variety:** realistic but seeded — same seed each run for reproducibility.
- **Transactional rollback** for integration tests — each test runs in a transaction that's rolled back at teardown. No data leakage between tests, no manual cleanup.
- **Truncate-and-seed for E2E** — before the Playwright suite runs, `test:reset` truncates issues and inserts a known fixture. E2E tests can rely on specific rows existing.
- **Snapshots used sparingly** — only for stable output shapes (CSV export format, error response shape). Snapshot tests on UI markup are too brittle.

### 8.10 CI wiring

GitHub Actions runs four jobs in parallel on every push:

- `lint` — eslint + prettier + `tsc --noEmit`. Fastest, fails first on style/type errors. ~30s.
- `unit + component` — `vitest run --coverage`. No external services. ~10s. Uploads coverage to Codecov.
- `integration` — boots `docker compose --profile test up -d`, waits for healthchecks, runs the integration suite, tears down. ~30-45s.
- `contract` — pulls both server and frontend schemas, asserts equivalence. ~5s.

A separate gated job runs E2E on PRs targeting main and on the main branch itself (slower, expensive):

- `e2e` — `docker compose --profile e2e up -d --wait`, `npx playwright test`, uploads traces on failure for fast diagnosis. ~90-120s.

**Branch protection:** merging to main requires lint + unit/component + integration + contract green. E2E is required on PRs to main, optional on feature branches (developers can opt in with a `[run-e2e]` tag in the PR title).

---

## 9. Deployment to GCP (Free Tier — Single VM)

### 9.1 Why a single e2-micro VM

For a reviewer demo with low traffic, an all-in-one Compute Engine e2-micro is the right call:

- **Strictly $0/month** — e2-micro in us-east1/us-west1/us-central1 is in GCP's always-free tier. Cloud Run + Cloud SQL costs ~$8-10/month minimum (Cloud SQL db-f1-micro alone).
- **Docker Compose parity** — the same `docker-compose.prod.yml` that runs on the VM mirrors the local `docker-compose.yml`. No cloud-specific plumbing to learn or debug.
- **Simpler CI/CD** — deploy is `git pull && docker compose up --build` over SSH. No Artifact Registry, no Cloud Build, no service accounts to wire up.
- **Trade-off accepted** — no auto-scaling, no managed backups, no Cloud SQL PITR. Acceptable for a demo; the growth path below describes the upgrade.

### 9.2 Target topology

```
  Browser
    │ HTTP :80
    ▼
┌───────────────────────────────────────────┐
│  GCP e2-micro VM · us-east1-b · 30GB disk │
│                                           │
│  ┌──────────┐   proxy /api/*              │
│  │  nginx   │ ──────────────────────►     │
│  │  :80     │                             │
│  │ (web)    │   serve React SPA           │
│  └──────────┘                             │
│       │                                   │
│       ▼                                   │
│  ┌──────────┐   postgresql://db:5432      │
│  │  Express │ ──────────────────────►     │
│  │  API     │   ┌────────────────┐        │
│  │  (api)   │   │  PostgreSQL    │        │
│  └──────────┘   │  (db)          │        │
│                 │  volume: db-data│        │
│                 └────────────────┘        │
└───────────────────────────────────────────┘

  GitHub → Actions (SSH) → git pull + docker compose up --build
```

### 9.3 Services on the VM

| Service | Technology | Role |
|---|---|---|
| `db` | postgres:16-alpine | PostgreSQL in a container, data volume-mounted for persistence |
| `api` | Node 20 + Express (server/Dockerfile.prod) | REST API + Prisma migrations on startup |
| `web` | nginx:alpine (frontend/Dockerfile.prod) | Serves built React SPA · proxies `/api/*` to `api:3000` |

All three containers are on a private Docker bridge network. Only port 80 is exposed to the internet.

### 9.4 Deployment flow

On push to `main`:

1. GitHub Actions opens an SSH session to the VM (key stored as `VM_SSH_KEY` secret).
2. `git pull origin main` fetches the latest code.
3. `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build --remove-orphans` rebuilds only changed images and restarts containers in place.
4. The API container's startup command runs `prisma migrate deploy` before Express listens — migrations are applied automatically on every deploy.
5. A `curl /healthz` check in the workflow confirms the stack is live; the job fails if it returns non-200.
6. `docker image prune -f` removes dangling images to keep the 30 GB disk clean.

### 9.5 Security & ops hygiene

- **DB not exposed:** PostgreSQL listens only on Docker's internal bridge network (`db:5432`). Port 5432 is never opened on the VM's firewall.
- **Secrets off-repo:** `DB_PASSWORD` lives in `/opt/espresso/.env.prod` on the VM (chmod 600). Never committed. `.env.example` documents shape only.
- **Non-root container user:** the API container drops to a non-root `app` user after startup.
- **SSH key rotation:** deploy key is an ed25519 key scoped only to the VM's `authorized_keys`. Rotating it requires generating a new pair on the VM and updating the GitHub secret — no cloud IAM changes needed.
- **Health endpoint:** `/healthz` pings the DB and returns 503 until ready. The deploy workflow gates on it.
- **Structured JSON logging** (pino) — readable locally via `docker compose logs`, parseable by any log aggregator if added later.

### 9.6 Cost breakdown

| Resource | Free tier | Notes |
|---|---|---|
| e2-micro VM (744 hrs/month) | ✅ Free | Must be in us-east1, us-west1, or us-central1 |
| 30 GB pd-standard boot disk | ✅ Free | Covers OS + Docker images + DB data volume |
| Static external IP (attached) | ✅ Free | Only charged when reserved but not attached |
| Network egress (1 GB/month) | ✅ Free | Well within limits for a demo |
| **Total** | **$0/month** | |

### 9.7 Growth path (when the VM outgrows its welcome)

When traffic, reliability, or team size demands more:

- **Database:** Migrate the Postgres volume to **Cloud SQL** (same engine, managed backups, PITR, read replicas). Change `DATABASE_URL` in the compose file.
- **API:** Move to **Cloud Run** (serverless, auto-scales to zero, managed TLS). Same container image, new deploy target.
- **Frontend:** Serve from **Cloud Storage + Cloud CDN** (static files, global edge, free-tier buckets).
- **CI/CD:** Replace SSH deploy with **Workload Identity Federation → Artifact Registry → Cloud Run** for keyless, auditable deploys.
- **Secrets:** Move from `.env.prod` to **Secret Manager** — same env-var interface, access-controlled, audited.

These upgrades are additive and independent — the code doesn't change, only the infrastructure config.

---

## 10. Claude Skills Used to Support This Project

Claude Skills are modular folders of best-practice knowledge that Claude loads on demand. Each skill has a `SKILL.md` file describing when to use it and how. This section maps the skills available in this environment to the parts of the project they support, and flags the gaps where no packaged skill exists yet — so the team knows where to either rely on Claude's general knowledge or invest in writing a custom skill.

### 10.1 Skills directly applicable to this build

| Skill | Layer | How it's used in this project |
|---|---|---|
| `frontend-design` | Frontend | Drives the look and feel of the React issues table, create form, and dashboard cards. Enforces non-generic typography, intentional color choices, and production-grade component quality. |
| `docx` | Deliverables | Generates formal write-ups (architecture reviews, postmortems, design decisions). |
| `xlsx` | Deliverables | If reviewers want issue exports or summary reports as spreadsheets, this skill produces them with formulas and formatting. |
| `pdf` | Deliverables | Generates PDF exports of individual issues or dashboard snapshots if needed (e.g., regulatory submission). |
| `pptx` | Deliverables | For the design walkthrough — a slide deck explaining architecture choices to non-technical stakeholders. |
| `file-reading` | Data ingestion | Routes how Claude reads uploaded files — including the `issues.csv` sample — without blindly running `cat` on binaries. |
| `pdf-reading` | Spec intake | Used to read the original assignment PDF and extract requirements faithfully. |
| `product-self-knowledge` | Meta | Keeps Claude's claims about Anthropic products (API, SDK, Claude Code) accurate when wiring Claude into the dev workflow. |
| `skill-creator` | Meta | Used to build the custom skills listed in §10.3. It defines the SKILL.md format, evals, and benchmarking workflow. |

### 10.2 Skills not bundled but assumed (Claude's general knowledge)

The following areas are not covered by a packaged skill in this environment. Claude handles them from general training, which is fine for a 3-5 hour assignment but worth flagging because hand-rolled knowledge has more variance than skill-backed knowledge:

- **Node.js + Express patterns** — routing, middleware ordering, error handling, async/await flow.
- **Prisma ORM** — schema modeling, migrations, transactional queries.
- **Zod schemas** — inferred types, refinement, integration with Express middleware.
- **Docker & Docker Compose** — multi-stage builds, healthchecks, profiles, volume management.
- **GCP services** — Cloud Run, Cloud SQL, Artifact Registry, Cloud Build, Secret Manager, Cloud Logging.
- **Testing frameworks** — Vitest, supertest, Playwright; fixtures, transactional rollback patterns.
- **CI/CD on GitHub Actions** — job matrices, caching, Workload Identity Federation to GCP.

### 10.3 Custom skills worth creating (high-end / production)

For a team taking this from demo to production, these custom skills would pay back quickly. Each would be authored via the `skill-creator` skill and live in the team's skill repo:

#### `gcp-cloud-run-deploy`

- When to use: any task involving Cloud Run service definition, deployment, traffic management, or revision rollback.
- Encodes: Dockerfile structure for Node (multi-stage, distroless or alpine, non-root user, PORT env, listen on 0.0.0.0), `gcloud run deploy` flags, `--add-cloudsql-instances` connection format, startup/liveness probe wiring, traffic splitting (`--to-revisions=...=10`), revision pinning.

#### `gcp-cloud-sql-postgres`

- When to use: provisioning, connecting, securing, or migrating a Cloud SQL Postgres instance.
- Encodes: Auth Proxy vs private IP decision tree, IAM database authentication, connection pool sizing for serverless (`max_connections` / Cloud Run instances ratio), backup + PITR config, the 100-connection-per-instance Cloud Run cap and pooling response.

#### `gcp-iam-least-privilege`

- When to use: any task creating service accounts, granting roles, or wiring GitHub Actions → GCP.
- Encodes: predefined roles for common patterns (Cloud Run runtime SA needs `roles/cloudsql.client` + `roles/secretmanager.secretAccessor` only), Workload Identity Federation setup for keyless GitHub Actions deploys, custom role authoring when predefined roles are too broad, IAM Recommender usage.

#### `node-express-api`

- When to use: any new REST API surface in Node + Express.
- Encodes: project layout (routes / controllers / services / repos), Zod-validated request middleware, error contract, pino structured logging, healthcheck endpoint shape, supertest harness, graceful shutdown on SIGTERM (Cloud Run sends one before killing a container).

#### `testing-pyramid-node`

- When to use: any task adding tests to a Node service or React frontend.
- Encodes: Vitest config, supertest patterns with transactional rollback, Playwright config with docker-compose-driven stack, CI job partitioning (lint / unit / integration / e2e), fixture seeding patterns, when each layer is the right place for a test.

#### `sre-slo-error-budget` (high-end)

- When to use: production readiness reviews, alerting setup, or scaling decisions.
- Encodes: SLI definition for HTTP services (availability = non-5xx rate, latency = p95 < threshold), SLO target selection for the workload's tier, error budget burn-rate alerts (Cloud Monitoring policies), golden-signals dashboards, blameless postmortem template, toil tracking. Reflects the SRE practices Google published and that map directly to Cloud Run's built-in SLO support.

### 10.4 Skill priorities for this product

If we invest in custom skills, the order I'd build them in:

- **First:** `node-express-api` and `testing-pyramid-node`. Highest reuse — every feature touches these.
- **Second:** `gcp-cloud-run-deploy` and `gcp-cloud-sql-postgres`. Locks in correct deploy patterns before the team accumulates ad-hoc gcloud scripts.
- **Third:** `gcp-iam-least-privilege`. Becomes important once we have more than one service and more than one environment.
- **Fourth:** `sre-slo-error-budget`. Becomes important once we have real users and an on-call rotation.

---

## 11. Trade-offs & What's Cut

- **No auth:** anyone with the URL can read/write. Mitigated by sharing only with the reviewer; a hardcoded bearer-token middleware is a 15-minute add if asked.
- **Soft delete without audit log:** rows are soft-deleted but the system doesn't yet record who deleted them or why. A separate `issue_events` table is the next step for full 21 CFR Part 11 readiness.
- **Offset pagination, not cursor:** user-friendly (real page numbers, jump-to-page) but degrades past ~10k rows. Cursor pagination is the documented upgrade path.
- **No background jobs:** CSV import is synchronous. Fine up to a few thousand rows. For larger imports: upload to Cloud Storage, process via a Cloud Run Job triggered by Eventarc.
- **Test coverage gates set for v1, not for a high-stakes regulated product:** 90% unit / 75% component is a healthy v1 bar. A regulated production system would aim higher, add mutation testing, and require evidence of test review for each release.
- **Cloud SQL is not free:** smallest tier is ~$8-10/month. Accepting the cost in exchange for managed backups and PITR.

---

## 12. Growth Path (12-18 month view)

- **Identity & access:** Identity Platform / Firebase Auth or Auth0; RBAC for CRA, monitor, sponsor admin; per-study and per-site permissions.
- **Audit trail:** append-only `issue_events` table — non-negotiable for regulated workflows (21 CFR Part 11 territory).
- **Domain expansion:** studies, sites, subjects, visits as first-class entities. Issues link to them. Schema grows from one table to ~10.
- **Attachments:** Cloud Storage with signed URLs, virus scanning hook via Cloud Functions.
- **Search:** Postgres full-text first; move to a dedicated search service if quality or volume demands it.
- **Reporting:** nightly ETL to BigQuery; dashboards in Looker / Metabase so the app stays focused on operational work.
- **Multi-tenant SaaS:** `tenant_id` everywhere, row-level security in Postgres, isolation tests in CI.
- **Infrastructure as code:** Terraform modules per environment (dev/staging/prod), promotion via PR review.

---

## 13. Summary

The design stays small on purpose: standard Express + Postgres + React, Docker Compose locally, Cloud Run + Cloud SQL on GCP. Tests are layered intentionally — many fast units, a handful of real-DB integrations, contract tests against shared Zod schemas, and end-to-end smoke flows — so CI is both fast and trustworthy. Every choice is the boring, well-trodden option, which is what a 3-5 hour build should be. The schema, API shape, validation layer, soft-delete pattern, pagination contract, and GCP topology are picked specifically so the growth path (auth, audit, multi-tenant, study/site relationships) is additive rather than a rewrite.
