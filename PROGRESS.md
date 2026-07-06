# Cult Backend — Progress Log

Fitness booking API (Cult.fit-style). Guided learning project — backend-first, enterprise stack.

**Last updated:** July 6, 2026

---

## Goal

Upgrade from Express basics to a production-grade Node backend:

- NestJS modular architecture
- Prisma + PostgreSQL
- Docker local dev
- Cloud-native patterns (health probes, env validation)
- Later: Redis, BullMQ, Swagger, CI/CD

---

## Stack in use

| Layer | Technology | Version notes |
|-------|------------|---------------|
| Framework | NestJS | v11 |
| Language | TypeScript | strict mode |
| ORM | Prisma | v7 (driver adapter required) |
| Database | PostgreSQL 16 | Docker, port **5433** on host |
| Cache (ready, not wired yet) | Redis 7 | Docker, port 6379 |
| Config validation | `@nestjs/config` + Joi | fail-fast on bad `.env` |
| DB driver | `pg` + `@prisma/adapter-pg` | Prisma 7 requirement |

---

## Completed — Phase 1 (Foundation)

### Lesson 1A — NestJS boot

- [x] Scaffolded NestJS project (`nest new`)
- [x] Understood modules, controllers, services, DI
- [x] Removed default Hello World (`app.controller.ts`, `app.service.ts`)

### Lesson 1B — Docker

- [x] `docker-compose.yml` with Postgres 16 + Redis 7
- [x] Postgres mapped to host port **5433** (avoids conflict with local Windows Postgres on 5432)
- [x] `.env` with `DATABASE_URL`, `REDIS_URL`, `PORT`

### Lesson 1C — Prisma

- [x] Domain schema: `User`, `Center`, `Class`, `Session`, `Booking`
- [x] Enums: `UserRole`, `BookingStatus`
- [x] Relations + `@@unique([userId, sessionId])` on Booking
- [x] Initial migration: `20260706045717_init`
- [x] Prisma 7 config: URL in `prisma.config.ts` (not in `schema.prisma`)
- [x] Run `npx prisma generate` after schema changes

### Lesson 1D — Nest + Prisma + Config + Health

- [x] `PrismaService` — Prisma 7 + `PrismaPg` adapter + `pg` Pool
- [x] `PrismaModule` — `@Global()`, exports `PrismaService`
- [x] `ConfigModule` — Joi validation, `isGlobal: true`
- [x] `HealthModule` — `GET /health` and `GET /ready`
- [x] `import 'dotenv/config'` in `main.ts`

---

## Current folder structure

```text
cult_backend/
├── .env                          # local secrets (NOT in git)
├── docker-compose.yml            # Postgres + Redis
├── prisma.config.ts              # Prisma 7 DB URL for CLI/migrate
├── prisma/
│   ├── schema.prisma             # domain models
│   └── migrations/
│       └── 20260706045717_init/
├── src/
│   ├── main.ts                   # entry + dotenv
│   ├── app.module.ts             # root module
│   ├── config/
│   │   └── env.validation.ts     # Joi schema
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   └── health/
│       ├── health.module.ts
│       ├── health.controller.ts
│       └── health.service.ts
└── test/                         # e2e setup (update in Phase 2)
```

---

## API endpoints (live)

| Method | Path | Purpose | Expected |
|--------|------|---------|----------|
| GET | `/health` | Liveness — is the process up? | `200` `{ status: "ok" }` |
| GET | `/ready` | Readiness — is Postgres reachable? | `200` if DB up, `503` if down |

---

## Domain model (database)

```text
Center  →  Class  →  Session  ←  Booking  →  User
```

| Model | Purpose |
|-------|---------|
| Center | Gym location (name, city, address) |
| Class | Workout type at a center (Yoga, HIIT) |
| Session | Scheduled slot (start/end, capacity, bookedCount) |
| User | Member or admin |
| Booking | User reserved a session (unique per user+session) |

---

## Problems solved (worth remembering)

| Error | Cause | Fix |
|-------|-------|-----|
| P1012 | Prisma 7 — `url` in `schema.prisma` | Remove `url` from schema; keep in `prisma.config.ts` |
| P1000 | Wrong Postgres on port 5432 | Use Docker on **5433**; update `.env` |
| P1001 | Docker not on 5433 | `docker compose down && docker compose up -d` |
| PrismaClient not exported | Client not generated | `npx prisma generate` |
| PrismaClient needs options | Prisma 7 breaking change | Use `@prisma/adapter-pg` + `pg` Pool in constructor |
| WSL / Docker issues | Old WSL on Windows | `wsl --update` or manual MSI install |

---

## Commands cheat sheet

```powershell
# Infrastructure
docker compose up -d
docker compose ps
docker compose down

# Database
npx prisma migrate dev --name <name>
npx prisma generate
npx prisma studio

# App
npm run start:dev

# Health checks
curl http://localhost:3000/health
curl http://localhost:3000/ready
```

---

## Pending before git push

- [ ] Create `.env.example` (template without secrets)
- [ ] Add `prisma:generate` and `postinstall` scripts to `package.json`
- [ ] Add `PORT` to Joi schema in `env.validation.ts`
- [ ] Fix `ready` endpoint — add `async` + `await` in controller (see note below)
- [ ] First commit + push to GitHub (private repo)

### Small fix note — `/ready` controller

`healthService.ready()` is async. The controller should be:

```typescript
@Get('ready')
async ready() {
  try {
    return await this.healthService.ready();
  } catch {
    throw new ServiceUnavailableException({ ... });
  }
}
```

Without `await`, DB errors may not be caught by `try/catch`.

---

## Next up — Phase 2 (Domain API)

- [ ] `CentersModule` — `GET /centers`, `GET /centers/:id`
- [ ] `SessionsModule` — `GET /sessions` with filters
- [ ] DTOs + `ValidationPipe`
- [ ] Swagger at `/docs`
- [ ] `prisma/seed.ts` — sample gyms and sessions
- [ ] Redis cache on `GET /sessions`
- [ ] e2e tests

---

## Learning approach

- **You code, mentor guides** — one step at a time
- Checkpoints with quizzes before moving on
- Paste errors / code for review

Say **"Start Phase 2"** when ready after git push.
