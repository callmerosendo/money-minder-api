# money-minder-api — AGENTS Guide

Personal-finance REST API: NestJS 12 + Prisma 7 + PostgreSQL (Neon) + Better Auth.
Use `pnpm`; Node 26 (`.nvmrc`).

## Commands

| Action            | Command                                                     |
| ----------------- | ----------------------------------------------------------- |
| Install           | `pnpm install` (runs `prisma generate` + installs lefthook) |
| Dev server        | `pnpm run start:dev` (port 7373)                            |
| Build / typecheck | `pnpm run build` (`prisma generate && nest build`)          |
| Lint              | `pnpm run lint` (oxlint) / `pnpm run lint:fix`              |
| Format            | `pnpm run fmt` (writes) / `pnpm run fmt:check` (CI)         |
| Unit tests        | `pnpm run test`                                             |
| Single unit test  | `pnpm run test -- users.service`                            |
| E2E tests         | `pnpm run test:e2e`                                         |
| Single e2e file   | `pnpm run test:e2e -- accounts`                             |
| Coverage          | `pnpm run test:cov` → `coverage/` at repo root              |
| Prod              | `pnpm run start:prod`                                       |

There is no separate typecheck script — `pnpm run build` is the typecheck.

## Wiring

- Single Nest app. Each feature lives in `src/<feature>/` (module/controller/service/dto) and is registered in `src/app.module.ts`; a new module must be added to `imports`.
- `src/main.ts` only bootstraps. Global prefix, `ValidationPipe` and `AllExceptionsFilter` live in `src/app.setup.ts` (`configureApp`). E2E tests must call `configureApp(app)`.
- `PrismaModule` is `@Global()` — inject `PrismaService` anywhere without importing the module.
- `src/ledger/` is the money core: `LedgerService` writes `account_movements`, `OwnershipService` enforces per-user access, `BalancesService` derives balances, `ledger-rules.ts` holds the sign matrix. Money-touching features import `LedgerModule`; do not write movements directly.
- Global guards are order-sensitive: `ThrottlerGuard` before `AuthGuard`. Everything requires auth unless marked `@Public()`; add that decorator deliberately.
- `BigIntInterceptor` is global and stringifies Prisma `Decimal`/`BigInt` in responses. Don't add per-controller serializers.
- Better Auth is a lazy singleton (`src/auth/auth.ts`) using Neon's `neon_auth` schema for `user`/`session`/`account`/`verification`, while app tables live in `public`. `AuthGuard` tries Better Auth first, then falls back to `sessions.token_hash` (SHA-256 of the bearer token).
- `@/*` → `src/*` in `tsconfig.json` and both Jest configs. Use `@/...` imports.

## Environment / database

- `.env` is gitignored and not committed. Required to boot: `DATABASE_URL`, `BETTER_AUTH_SECRET` (≥32 chars), `BETTER_AUTH_URL` (required when `NODE_ENV=production`; dev defaults to `http://localhost:7373`), `BETTER_AUTH_BASE_PATH` (default `/api/v1/auth`).
- Optional: `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` and `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` (set both or neither — a half-configured provider throws), `FRONTEND_URL`, `CORS_ORIGINS`, `PORT` (default 7373), `TEST_TOKEN` (enables authenticated smoke tests).
- Prisma 7 uses the `PrismaPg` driver adapter in `src/prisma.service.ts`. `prisma/schema.prisma` has no datasource URL; `prisma.config.ts` reads `DATABASE_URL`.
- No `prisma/migrations/` directory is committed. `pnpm run build` only runs `prisma generate`, not a migration. Confirm the intended workflow with maintainers before changing the schema; don't assume `migrate dev` or run destructive commands against a shared DB.

## API / money rules

- Global prefix is `api/v1`. Excluded: `api`, `api/docs`, `hello`, `ping`, `health`. So `/hello`, `/ping`, `/health` are unprefixed and `/api/v1/hello` is 404.
- Swagger is at `/api/docs`. Errors use `{ statusCode, timestamp, path, message }`; validation errors have an array `message`.
- Money crosses the API boundary as a decimal string with 2 places. Use `src/common/money.ts` (`dec`, `money`, `sumMoney`) and the `@IsMoney` validator; never use JS floats for money.
- Ownership failures return **404, never 403** (anti-ID-probing). Filter by `user_id` and throw `NotFoundException`.
- Deletes are soft by default: transactions/transfers create an `adjustment` with `description = "reversal_of:<id>"`; `?hard=true` performs the real delete. Read `docs/BACKEND_API.md` before changing ledger/delete behavior.
- Some legacy modules (loans/savings/reminders) accept money as numbers and return strings; don't "fix" one endpoint in isolation.

## Tests

- Unit tests are colocated (`src/**/*.spec.ts`); e2e tests are in `test/*.e2e-spec.ts`.
- E2E tests are self-contained: they boot the full `AppModule` in-process, call `configureApp(app)`, hit the real database from `.env`, seed a random-UUID user + bearer session, clean up, then call `closeBetterAuthInstance()` before `app.close()`.
- Copy `test/accounts.e2e-spec.ts` for new e2e files. `test/app.e2e-spec.ts` is an older smoke file; `docs/TEST_PLAN.md` has useful checklists but stale bootstrap details.
- E2E writes to the real `DATABASE_URL` database — never point it at production. E2E is **not** run in CI, so run it locally.
- CI (`.github/workflows/ci.yml`) runs commitlint on PRs, lint + `fmt:check`, and build + unit tests with coverage.

## Conventions

- Conventional Commits are enforced by commitlint; lefthook runs oxlint + oxfmt on staged files and commitlint on the message.
- `tsconfig.json` has `strictNullChecks: false`, but `noUnusedLocals` and `noUnusedParameters` are on — unused imports/params fail the build.
- Docs: `docs/BACKEND_API.md` is the API contract, `docs/TEST_PLAN.md` is the test plan, and `API_*.types.ts` are frontend-facing types (not imported by the API).
