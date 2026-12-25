# PostgreSQL migration assessment

**Status: blocked pending owner-provided database state.** This document records repository evidence only. It does not assert that any database has been inspected or migrated.

## Confirmed repository evidence

- The Prisma schema datasource provider is `postgresql`.
- The installed Prisma dependency range is `^6.19.0`; the lockfile resolves Prisma CLI and client to `6.19.3`.
- `prisma.config.ts` uses the Prisma 6 config API (`defineConfig`, `env`) and points migrations to `prisma/migrations`.
- `prisma/migrations/migration_lock.toml` says `provider = "sqlite"`.
- Four committed migration directories exist:
  - `20261220000000_phase1_remediation`
  - `20261221000000_phase2_ai_tutor`
  - `20261225000000_ai_usage_controls`
  - `20261225000001_ai_usage_status`
- The first two migrations create tables using SQLite-style `DATETIME`, inline `TEXT PRIMARY KEY` and SQLite DDL conventions. The later migrations use simple `ALTER TABLE` statements, but they are part of the same SQLite migration lineage.
- The current `src/lib/db.ts` constructs the existing Prisma Client and does not implement a separate database driver.
- The original README and environment example were inconsistent with the PostgreSQL schema: they described SQLite and used `file:./dev.db`.

## What cannot be established from GitHub

GitHub source files do not reveal whether a database migration ran, whether a database contains records, whether production or staging exists, or what rows are in its `_prisma_migrations` table. No live database credentials or read-only database connection were supplied for this audit. Therefore:

- Applied migration count: **unknown**.
- Production/staging data presence: **unknown**.
- PostgreSQL `_prisma_migrations` contents: **unknown**.
- Existing PostgreSQL schema compatibility: **unknown**.
- Baseline requirement: **cannot yet be decided safely**.
- PostgreSQL connectivity: **not verified**.

## Safety decision

Do not change the existing migration SQL or lock file merely to make the provider label agree. Do not run `prisma migrate reset`, `prisma migrate deploy`, `prisma db push`, or a baseline command against a valuable database until the target state has been inventoried. This branch has not marked migrations applied and has not removed or rewritten historical migration directories.

## Required owner-supplied checks

For each development, staging and production database, provide a secure, temporary read-only connection or run the following from a trusted environment. Do not paste credentials into GitHub issues, pull requests or chat.

1. Record provider, host/service identity and environment label (never include the password).
2. Run `SELECT current_database(), current_user, version();`.
3. Inspect migration history:
   `SELECT migration_name, started_at, finished_at, rolled_back_at, logs FROM "_prisma_migrations" ORDER BY started_at;`
   If the table does not exist, record that fact; do not create it yet.
4. Inventory public tables and approximate row counts without modifying them.
5. Produce a provider-side backup/snapshot and verify a restore into an isolated database.
6. Confirm whether the database is empty, contains live Academy data, or already has a PostgreSQL migration lineage.

## Safe reconciliation decision tree

- **Empty, disposable PostgreSQL database:** create and review a PostgreSQL-native baseline from the current Prisma schema in a new isolated migration lineage; validate it on a second disposable database before adoption.
- **Existing PostgreSQL database with a matching, successful migration history:** preserve that history and add only forward PostgreSQL migrations after schema drift comparison.
- **Existing PostgreSQL database with tables/data but no matching history:** take and restore-test a backup, compare every table/index/constraint to the Prisma schema, prepare a reviewed baseline, and use `prisma migrate resolve --applied` only after proving the live schema exactly matches that baseline.
- **Database with SQLite-origin records or an uncertain mixed history:** treat it as a data migration project. Export, transform, import and reconcile counts/checksums in a separate PostgreSQL target; do not treat a migration baseline as a data conversion.

The old SQLite migration history must remain preserved for audit/reference. Any PostgreSQL migration lineage switch must be explicitly documented, tested against a restored copy, and coordinated with the owner before production use.

## Deployment notes

- Runtime `DATABASE_URL` may use the provider's pooled PostgreSQL endpoint.
- `DIRECT_URL` is optional and is preferred for Prisma CLI migrations when a provider supplies a direct, non-pooled endpoint.
- Configure distinct values for Vercel Development, Preview and Production. Preview must not share production data.
- Apply production migrations in a controlled release step, not as an unguarded side effect of a general application build.
- The current validation workflow does not start a PostgreSQL service and does not execute migrations or a live connectivity test.

## Phase 3B CMS dependency

The CMS schema and application routes depend on a PostgreSQL-native migration strategy. They are intentionally not wired to an unverified database lineage in this increment; adding CMS models without a deployable, safe migration would leave the generated Prisma Client and deployed database out of sync.
