# Tumbuleke Academy

Phase 1 student management, authentication, onboarding, course enrollment and administration.

## Stack

- Next.js App Router and React
- TypeScript
- Prisma ORM
- SQLite for development
- bcrypt password hashing
- Database-backed opaque sessions
- Zod validation
- Vitest

## Setup

1. Install Node.js 20 or newer and pnpm 10.
2. Copy `.env.example` to `.env` and replace every placeholder secret.
3. Run `pnpm install`.
4. Run `pnpm db:migrate` for development migrations.
5. Run `pnpm db:seed`.
6. Run `pnpm dev`.

For production, use `pnpm db:deploy` instead of `db:migrate`, back up the database first, and supply a persistent shared rate limiter.

## Environment

- `DATABASE_URL`: SQLite or PostgreSQL connection URL.
- `SESSION_SECRET`: at least 32 random characters.
- `VERIFICATION_SECRET`: separate secret for phone OTP HMAC hashing.
- `APP_URL`: public application origin.
- `SMS_PROVIDER`: `development` locally or `twilio` in production.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`: Twilio production SMS delivery.
- `RESEND_API_KEY`, `MAIL_FROM`: optional production email recovery delivery.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: production shared login, verification and recovery throttling.
- `SEED_ADMIN_PHONE`, `SEED_ADMIN_PASSWORD`: optional seeded super-administrator credentials.

Never use a debug or development SMS adapter in production. Development delivery is not allowed to expose plaintext codes or recovery links in production mode.

## Scripts

- `pnpm dev`: start development server
- `pnpm build`: generate Prisma client and run the production build
- `pnpm start`: start a built production server
- `pnpm lint`: run ESLint
- `pnpm typecheck`: run TypeScript without emitting
- `pnpm test`: run Vitest
- `pnpm db:generate`: generate Prisma client
- `pnpm db:migrate`: create/apply development migrations
- `pnpm db:deploy`: apply committed migrations without creating new ones
- `pnpm db:seed`: seed the baseline course and optional administrator
- `pnpm db:studio`: open Prisma Studio

## Security policy

- Student registration is limited to adults aged 18 and older. No guardian consent workflow is implemented.
- The privacy notice is version 2026-01 and acknowledgement is stored per account.
- Protected operations use database roles, not client-supplied roles.
- Sessions are opaque random tokens stored as SHA-256 hashes and checked against the database on every server authorization.
- Logout revokes the database session. Password reset and password change revoke active sessions.
- Password reset and OTP values are stored only as hashes and are single-use with expiry and attempt limits.
- Login, verification and recovery throttling use a bounded memory adapter in development and require Upstash-compatible shared configuration in production.
- Student and administrator form updates are validated server-side. Protected fields such as role and student ID are never accepted from profile forms.

## Database and production migration

SQLite remains the development database. PostgreSQL is recommended for production if the deployment uses multiple application instances or concurrent writes. Before a PostgreSQL migration, run a reviewed schema migration, provision backups and point-in-time recovery, test restoration, and configure connection pooling. Do not introduce PostgreSQL or migrate data automatically.

## Known limitations

- Production SMS/email delivery must be configured with real credentials.
- Profile photographs are modeled but upload storage and restrictions are not implemented.
- The memory limiter is development-only and resets between processes.
- Course modules, lessons and assessments are not implemented in Phase 1.
- No Gemini or AI Tutor functionality is included.
