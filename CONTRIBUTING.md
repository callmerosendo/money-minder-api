# Contributing to Money Minder API

Thanks for contributing. This guide covers the local workflow and the conventions this repository enforces.

## Before you start

- Node.js 26 (see `.nvmrc`)
- pnpm
- A PostgreSQL database reachable from `DATABASE_URL`

## Setup

```bash
pnpm install
```

Create a `.env` file with the variables documented in the [README](README.md#environment-variables). `pnpm install` runs `prisma generate` and installs the lefthook hooks.

Start the dev server with:

```bash
pnpm run start:dev
```

## Before opening a pull request

Run the same checks CI runs:

```bash
pnpm run lint
pnpm run fmt:check
pnpm run build
pnpm run test
```

Also run e2e tests when your change affects API behavior:

```bash
pnpm run test:e2e
```

E2E tests use the real database from `.env` and write/clean up data. Point `DATABASE_URL` at a development database — never production. They are not part of CI, so a local run is the only automated check for them.

CI (`.github/workflows/ci.yml`) runs commitlint on pull requests, oxlint + `fmt:check`, and the build plus unit tests with coverage.

## Commit messages

This repository uses [Conventional Commits](https://www.conventionalcommits.org/), enforced by commitlint in the `commit-msg` hook and in CI:

```text
feat: add savings goal endpoint
fix: reject negative transfer fees
test: cover transaction reversal
docs: update authentication guide
chore: bump Prisma
```

Keep commits focused and use the imperative mood.

## Adding a feature or endpoint

1. Create the feature under `src/<feature>/` with a module, controller, service, and DTOs. Follow the structure of an existing feature such as `src/transactions/`.
2. Register the module in the `imports` array of `src/app.module.ts`.
3. Import shared code through the `@/` alias (for example `@/common/money`), not long relative paths.
4. Validate all input with DTOs and `class-validator`. The global `ValidationPipe` rejects unknown properties, so add every accepted field to the DTO.
5. Authentication is global. Add `@Public()` only when a route is intentionally public, and document why.
6. Use the `LedgerModule` (`LedgerService`, `OwnershipService`, `BalancesService`) for anything that touches account balances or `account_movements`. Do not write movements directly from a feature service.
7. Return ownership failures as `404`, not `403`. Filter lookups by `user_id` and throw `NotFoundException`.
8. Use `src/common/money.ts` and the `@IsMoney` validator for money. Never use JavaScript floating-point arithmetic, and return money as 2-decimal strings.
9. Add unit tests next to the code (`src/<feature>/*.spec.ts`). For HTTP behavior, add an e2e file under `test/` by copying `test/accounts.e2e-spec.ts` — it shows the required `configureApp(app)` bootstrap, auth seeding, cleanup, and `closeBetterAuthInstance()` teardown.
10. Update `docs/BACKEND_API.md` when the public API changes.

## Database changes

`prisma/schema.prisma` is the source of truth, and there is currently no committed `prisma/migrations/` directory. `pnpm run build` only runs `prisma generate`; it does not apply migrations.

If your change alters the schema, coordinate with a maintainer on how it will be applied. Do not assume `prisma migrate dev` is the workflow, and never run destructive commands against a shared or production database.

After a schema change, regenerate the client:

```bash
pnpm exec prisma generate
```

## Code style

- Formatting is handled by oxfmt; linting is handled by oxlint. Both run on staged files in the pre-commit hook.
- `strictNullChecks` is disabled, but `noUnusedLocals` and `noUnusedParameters` are enabled — unused imports and parameters fail the build.
- Prefer the existing feature-module pattern over new cross-cutting abstractions.
- Keep test names descriptive and assert exact error messages where the API contract defines them.

## Reporting issues

Open an issue at <https://github.com/callmerosendo/money-minder-api/issues> with steps to reproduce and the expected behavior. Do not commit `.env` files, tokens, or other secrets.
