# Tumbuleke Academy

Tumbuleke Academy: student management, authentication, onboarding, course enrolment, administration and public course discovery.

## Stack

- Next.js App Router and React
- TypeScript
- Prisma ORM
- SQLite for development (current migration history and migration lock target SQLite).
- bcrypt password hashing
- Database-backed opaque sessions
- Zod validation
- Vitest

## Setup

1. Install Node.js 20 or newer and pnpm 10.
2. Copy `.env.example` to `.env` and replace every placeholder secret.
3. Run `pnpm install`.
4. First resolve the Prisma schema versus migration-provider mismatch documented below. Do not run database migrations or seed commands until the provider is reconciled.
5. After the database setup is reviewed and migrated safely, run `pnpm db:seed` if appropriate.
6. Run `pnpm dev`.

For production, use `pnpm db:deploy` instead of `db:migrate`, back up the database first, and supply a persistent shared rate limiter.

## Environment

- `DATABASE_URL`: connection URL for the provider selected after resolving the current SQLite/PostgreSQL schema and migration mismatch.
- `SESSION_SECRET`: at least 32 random characters.
- `VERIFICATION_SECRET`: separate secret for phone OTP HMAC hashing.
- `APP_URL`: application origin used by existing account workflows.
- `NEXT_PUBLIC_SITE_URL`: canonical public website origin used by metadata, sitemap and robots. Set this to the verified production domain; do not use a temporary preview deployment URL.
- `GOOGLE_SITE_VERIFICATION`: optional Google Search Console HTML meta verification token.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`: reserved GA4 configuration; analytics is not enabled until privacy consent and event handling are implemented.
- `SMS_PROVIDER`: `development` locally or `twilio` in production.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`: Twilio production SMS delivery.
- `RESEND_API_KEY`, `MAIL_FROM`: optional production email recovery delivery.
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: production shared login, verification and recovery throttling.
- `SEED_ADMIN_PHONE`, `SEED_ADMIN_PASSWORD`: optional seeded super-administrator credentials.
- `GEMINI_API_KEY`: server-only credential for Gemini. Never prefix it with `NEXT_PUBLIC_`.
- `GEMINI_MODEL`: model name, default `gemini-2.5-flash`.
- `GEMINI_MAX_OUTPUT_TOKENS`, `GEMINI_TEMPERATURE`: server-side generation defaults.
- `GEMINI_DAILY_LIMIT`, `GEMINI_MONTHLY_LIMIT`, `GEMINI_REQUESTS_PER_MINUTE`: usage limits when no AIConfiguration row overrides them.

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

## AI Tutor

The authenticated tutor streams responses from Google's official `@google/genai` SDK on the server. Student prompts, owned conversations, active/completed course enrollment and published course materials are checked before generation. The Gemini key is read only from `GEMINI_API_KEY` and is not included in client bundles, page props or API responses.

Tutor modes are Learn, Practice, Quiz, Explain, Revision and Study Plan. Generated quizzes are practice only and do not award Academy grades or certificates. Conversation history, model usage metadata and observed activity are stored in the Academy database. Activity counters do not imply mastery. Published curriculum material is relevance-ranked from the student's selected enrolled course; if no matching material exists, the tutor must identify its answer as general educational guidance.

Administrators can configure enablement, model, temperature, output budget, approved supplemental instructions and per-student usage limits at `/admin/ai`. The screen displays aggregate usage/error counts only, not conversation transcripts.

Production request rate limiting requires `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Gemini usage limits are configurable through the admin AI policy or the corresponding `GEMINI_*_LIMIT` environment settings. No live Gemini integration test runs unless a key is explicitly supplied.

## Vercel Deployment

1. Provision managed PostgreSQL with automated backups, point-in-time recovery and connection pooling. Do not deploy the local SQLite file as persistent Vercel storage.
2. Configure all production variables listed above in Vercel Project Settings. Include `DATABASE_URL`, `SESSION_SECRET`, `VERIFICATION_SECRET`, `APP_URL`, Twilio or Resend credentials, Upstash credentials, and `GEMINI_API_KEY`.
3. Use a unique random secret of at least 32 characters for both session and verification secrets. Never commit `.env` or paste secret values into source control.
4. Configure the deployment build to run `pnpm install --frozen-lockfile` and `pnpm build`.
5. Apply committed database migrations from a controlled deployment step with `pnpm db:deploy`; take a backup and test restoration before the first production migration.
6. Configure a verified SMS provider (`SMS_PROVIDER=twilio`) before accepting registrations. For email recovery, configure `RESEND_API_KEY` and `MAIL_FROM`.
7. Verify `/api/tutor` after deployment with an authenticated student and confirm streamed events, usage rows, and database connectivity. Never expose the Gemini key to browser code.

The migration history and `migration_lock.toml` target SQLite, but the current `prisma/schema.prisma` declares PostgreSQL. This is a provider mismatch and must be resolved before applying migrations or deploying. Do not run `db:migrate` or `db:deploy` against a production database until a reviewed provider-specific migration, backup and restore rehearsal are complete. Phase 3 does not convert the database or alter existing records.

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

Database provider configuration is currently inconsistent: historical migrations and the migration lock are SQLite, while the Prisma schema declares PostgreSQL. Treat migration and deployment as blocked until this is reconciled in a separate reviewed database change.

## Known limitations

- Production SMS/email delivery must be configured with real credentials.
- Profile photographs are modeled but upload storage and restrictions are not implemented.
- The memory limiter is development-only and resets between processes.
- Course modules, lessons and assessments are not implemented in Phase 1.
- Course materials are currently entered as bounded text; PDF ingestion and vector search are not implemented.
- Tutor output is streamed, but usage/error analytics are aggregate counters and do not provide cost estimates beyond reported token counts.
- Daily/monthly database counts and shared rate limits guard quota use; deployment must configure Upstash for multi-instance production operation.
- The Prisma provider remains SQLite until an explicit reviewed PostgreSQL migration is performed.


## Phase 3 SEO

- Public course discovery is available at `/learn`; public course detail pages use `/learn/<descriptive-title>-<stable-course-id>`.
- Canonical URLs, Open Graph/Twitter metadata and JSON-LD are generated from `src/lib/seo.ts`.
- `robots.txt` and `sitemap.xml` are generated by the App Router. Only published courses are included; private application paths are excluded.
- Set `NEXT_PUBLIC_SITE_URL` to the verified production origin before deployment. If it is unset, canonical URLs use localhost and must not be submitted to search engines.
- Set `GOOGLE_SITE_VERIFICATION` only after receiving the actual Search Console token. Search Console and GA4 are not connected automatically.
- The blog/CMS and privacy-consented analytics event pipeline remain future work. See `docs/SEO-KEYWORD-MAP.md` for the initial intent map.
