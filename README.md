# Money Minder API

REST API for **Money Minder**, a personal-finance app. It tracks accounts, income and expenses, transfers, credit and debit cards, loans, savings goals, reminders, and reports.

Built with NestJS 12, Prisma 7, PostgreSQL, and Better Auth (Google/GitHub OAuth + email/password). Money is stored and returned as decimal values — never floating point.

## Tech stack

- **NestJS 12** / TypeScript
- **Prisma 7** with the `@prisma/adapter-pg` driver adapter
- **PostgreSQL** (Better Auth tables are configured for Neon's `neon_auth` schema)
- **Better Auth** for OAuth, sessions, and bearer tokens
- **class-validator** / **class-transformer** for request validation
- **Jest** + **Supertest** for unit and e2e tests
- **oxlint** + **oxfmt** for linting and formatting
- **Swagger** at `/api/docs`

## Requirements

- Node.js 26 (`.nvmrc`) — `package.json` requires `>=24.9.0`
- pnpm (see `packageManager` in `package.json`)
- A PostgreSQL database. The app expects the Better Auth tables (`user`, `session`, `account`, `verification`) in the `neon_auth` schema; a plain PostgreSQL database needs equivalent tables.

## Getting started

```bash
pnpm install
```

Create a `.env` file (gitignored) with the variables below, then start the dev server:

```bash
pnpm run start:dev
```

The API listens on `http://localhost:7373` by default. Open `http://localhost:7373/api/docs` for Swagger.

`pnpm install` runs `prisma generate` and installs the lefthook git hooks.

## Environment variables

| Variable                | Required   | Notes                                                                     |
| ----------------------- | ---------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`          | Yes        | PostgreSQL connection string used by Prisma and Better Auth.              |
| `BETTER_AUTH_SECRET`    | Yes        | At least 32 characters; the app fails at boot if it is missing/weak.      |
| `BETTER_AUTH_URL`       | Production | Public API URL. Dev defaults to `http://localhost:7373`.                  |
| `BETTER_AUTH_BASE_PATH` | No         | Defaults to `/api/v1/auth`.                                               |
| `GOOGLE_CLIENT_ID`      | No         | Set together with `GOOGLE_CLIENT_SECRET`, or leave both unset.            |
| `GOOGLE_CLIENT_SECRET`  | No         | Setting only one Google value throws at boot.                             |
| `GITHUB_CLIENT_ID`      | No         | Set together with `GITHUB_CLIENT_SECRET`, or leave both unset.            |
| `GITHUB_CLIENT_SECRET`  | No         | Setting only one GitHub value throws at boot.                             |
| `FRONTEND_URL`          | No         | Added to CORS and trusted OAuth origins; also the default OAuth callback. |
| `CORS_ORIGINS`          | No         | Comma-separated list added to the built-in CORS origins.                  |
| `PORT`                  | No         | Defaults to `7373`. Render injects its own value.                         |
| `TEST_TOKEN`            | No         | Enables the authenticated smoke tests in `test/app.e2e-spec.ts`.          |

Example `.env`:

```dotenv
DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require
BETTER_AUTH_SECRET=replace-with-at-least-32-characters
BETTER_AUTH_URL=http://localhost:7373
BETTER_AUTH_BASE_PATH=/api/v1/auth
FRONTEND_URL=http://localhost:4200
PORT=7373
```

For local OAuth, keep `BETTER_AUTH_URL` pointed at your local API and make sure the frontend origin is listed in `FRONTEND_URL` or `CORS_ORIGINS`.

## Scripts

| Script                | Description                                            |
| --------------------- | ------------------------------------------------------ |
| `pnpm run build`      | `prisma generate` + `nest build` (also the typecheck). |
| `pnpm run start`      | Start the app.                                         |
| `pnpm run start:dev`  | Start in watch mode.                                   |
| `pnpm run start:prod` | Run the compiled app from `dist/`.                     |
| `pnpm run lint`       | Lint with oxlint.                                      |
| `pnpm run lint:fix`   | Lint and auto-fix.                                     |
| `pnpm run fmt`        | Format with oxfmt (writes changes).                    |
| `pnpm run fmt:check`  | Check formatting without writing.                      |
| `pnpm run test`       | Run unit tests.                                        |
| `pnpm run test:e2e`   | Run e2e tests.                                         |
| `pnpm run test:cov`   | Run unit tests with coverage in `coverage/`.           |

Run a single unit test with `pnpm run test -- users.service`, or one e2e file with `pnpm run test:e2e -- accounts`.

## API overview

- Base path: `/api/v1`
- Unprefixed routes: `GET /hello`, `GET /ping`, `GET /health`, and Swagger at `GET /api/docs`
- Protected by default: every `/api/v1/*` route except the auth handler, OAuth entry points, and `GET /api/v1/phrases/daily-phrase`
- Authentication: `Authorization: Bearer <token>` or a Better Auth session cookie
- OAuth entry points: `GET /api/v1/auth/google` and `GET /api/v1/auth/github`

The full endpoint and ledger contract is in [`docs/BACKEND_API.md`](docs/BACKEND_API.md). Test conventions and known behavior quirks are in [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md).

## Testing

```bash
pnpm run test
pnpm run test:e2e
```

E2E tests boot the full `AppModule` in-process, so no separate dev server is needed, but they use the real database from `DATABASE_URL` and write/clean up rows. Point them at a development database, never production. E2E tests are not run in CI; run them locally when changing behavior they cover.

## Project structure

```
src/
  <feature>/          controller, service, DTOs, module
  auth/               Better Auth setup, guard, controller
  ledger/             movements, balances, ownership, ledger rules
  common/             money helpers, DTOs, validators, decorators, config
  middlewares/        global exception filter
  app.module.ts       module registration and global providers
  app.setup.ts        global prefix, validation pipe, exception filter
  main.ts             bootstrap
prisma/schema.prisma  database schema
test/                 e2e specs
docs/                 backend API guide and test plan
```

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup, commit conventions, and the pre-PR checklist.

## License

Private / UNLICENSED.
