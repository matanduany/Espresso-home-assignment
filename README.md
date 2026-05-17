# Trial Issue Log

A full-stack web application for tracking issues discovered during clinical trial site visits.

**Stack:** Node.js + Express + Prisma + PostgreSQL · React + Vite + TailwindCSS · Docker Compose · GCP

---

## Quick Start (Local)

**Prerequisites:** Docker Desktop 4.x, pnpm 9.x

```bash
git clone <repo> && cd trial-issue-log
cp .env.example .env
pnpm install
docker compose up --build
```

| Service  | URL                         |
|----------|-----------------------------|
| Frontend | http://localhost:5173        |
| API      | http://localhost:3000        |
| Health   | http://localhost:3000/healthz |

Seed 25 sample issues:
```bash
cd server && DATABASE_URL=postgresql://app:app@localhost:5432/issues npx prisma db seed
```

---

## Architecture

```
┌─────────────┐   HTTPS/JSON   ┌──────────────────┐   TCP/SSL   ┌──────────────┐
│  Browser    │ ─────────────> │  Node API        │ ──────────> │  PostgreSQL  │
│  React SPA  │ <───────────── │  Express + Zod   │ <────────── │  (Cloud SQL) │
└─────────────┘                └──────────────────┘             └──────────────┘
```

**Monorepo layout:**
```
Espresso/
├── server/           # Express + Prisma API
├── frontend/         # React + Vite SPA
├── packages/schemas/ # Shared Zod schemas (@espresso/schemas)
├── e2e/              # Playwright E2E tests
└── docker-compose.yml
```

---

## Testing

```bash
# Unit + component + contract tests (no Docker needed)
pnpm test:unit

# Integration tests (requires Docker)
docker compose --profile test up -d --wait
TEST_DATABASE_URL=postgresql://app:app@localhost:5433/issues_test \
  pnpm --filter './server' test:integration
docker compose down

# E2E tests (requires full stack)
NODE_ENV=test docker compose --profile e2e up -d --wait
pnpm --filter './e2e' test:e2e
docker compose down
```

**Test pyramid:**
- ~35 unit tests (Vitest — schemas, CSV parsing, pure functions, property-based)
- ~12 component tests (React Testing Library + MSW)
- ~6 contract tests (shared Zod schema identity)
- ~25 integration tests (supertest + real Postgres, transactional rollback)
- ~8 E2E tests (Playwright against full Compose stack)

---

## API Reference

| Method | Path                        | Description                              |
|--------|-----------------------------|------------------------------------------|
| GET    | `/api/v1/issues`            | List issues (paginated, filterable)      |
| POST   | `/api/v1/issues`            | Create issue                             |
| GET    | `/api/v1/issues/:id`        | Get one issue                            |
| PATCH  | `/api/v1/issues/:id`        | Partial update                           |
| DELETE | `/api/v1/issues/:id`        | Soft delete (sets deletedAt)             |
| POST   | `/api/v1/issues/:id/restore`| Restore soft-deleted issue               |
| POST   | `/api/v1/issues/import`     | Import CSV (multipart/form-data)         |
| GET    | `/api/v1/dashboard/summary` | Counts by status and severity            |
| GET    | `/healthz`                  | Liveness probe                           |

Query params for `GET /issues`: `q`, `status`, `severity`, `page`, `pageSize`

---

## GCP Deployment (free-tier VM)

Everything runs on a single **GCP Compute Engine e2-micro** instance — PostgreSQL, API, and frontend — via `docker-compose.prod.yml`. No managed services, no Cloud SQL bill, $0/month.

See [docs/gcp-setup.md](docs/gcp-setup.md) for one-time provisioning steps.

**Automated deploy** runs on every push to `main` via `.github/workflows/deploy.yml`:
1. GitHub Actions SSHs into the VM
2. `git pull` fetches the latest code
3. `docker compose ... up -d --build` rebuilds changed images and restarts containers in place
4. A `/healthz` check confirms the stack is live before the job completes

**Required GitHub secrets/variables:**

| Type | Name | Value |
|------|------|-------|
| Secret | `VM_SSH_KEY` | Ed25519 private key for SSH access to the VM |
| Variable | `VM_IP` | VM's static external IP |
| Variable | `VM_USER` | Linux username on the VM |

---

## Known Limitations

- **No authentication:** URL access grants full read/write. A hardcoded bearer-token middleware is a 15-minute add.
- **Offset pagination:** degrades past ~10k issues. Cursor-based pagination is the documented upgrade path.
- **Synchronous CSV import:** fine up to a few thousand rows. Async Cloud Storage → Cloud Run Job for large files.
- **Cloud SQL cost:** ~$8-10/month for `db-f1-micro`. Accepted for managed backups and PITR.
