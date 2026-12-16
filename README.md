# Tumbuleke Academy

Phase 1 student registration, authentication, onboarding, course enrolment, student dashboard and administrative management for Tumbuleke Academy.

## Repository status

The original workspace contained no repository files, so this project was scaffolded in place as a Next.js App Router application using pnpm.

## Stack

- Next.js 15 App Router and React 19
- TypeScript
- Prisma ORM with SQLite for local development
- jose signed sessions in secure HTTP-only cookies
- bcrypt password hashing
- Zod server-side validation
- Vitest

## Setup

1. Install pnpm and Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Set a `SESSION_SECRET` of at least 32 characters.
4. Run `pnpm install`.
5. Run `pnpm db:migrate`.
6. Run `pnpm db:seed`.
7. Run `pnpm dev`.

## Environment

- `DATABASE_URL`: Prisma SQLite connection, default `file:./dev.db`
- `SESSION_SECRET`: required secret for signed session cookies
- `APP_URL`: public application URL
- `SEED_ADMIN_PHONE` and `SEED_ADMIN_PASSWORD`: optional super-administrator seed credentials
- `PASSWORD_RESET_DEBUG`: set only in development to print reset tokens to the server log

## Database

Prisma models cover users, student profiles, role assignments, learning preferences, objectives, onboarding state, verification and reset tokens, sessions, course categories/courses, enrolments and audit logs. Phase 2 can add AI conversation and tutor models through foreign keys to `User` and `Course` without restructuring the base system.

## Commands

- `pnpm dev`: development server
- `pnpm build`: production build
- `pnpm start`: production server
- `pnpm lint`: lint
- `pnpm test`: execute Vitest tests
- `pnpm db:migrate`: create/apply a development migration
- `pnpm db:seed`: seed a published course and optional super administrator

## Security and operations

- Roles come from the server database, never from client payloads.
- Student, admin and course routes enforce server-side authorization.
- Passwords use bcrypt cost 12.
- Session JWTs use HTTP-only, secure-in-production, SameSite=Lax cookies.
- Login identifiers are rate limited in process memory; production deployments should replace this with Redis or an equivalent shared store.
- Password reset tokens are single-use and expire after one hour.
- Email/SMS delivery and a production upload provider are integration boundaries not claimed in this phase. Production SMS/email delivery must use a verified provider before reset links are released to students.
- Minor registration is not enabled by default. If minors are admitted, add guardian consent and account-hold workflows before activation.

## Known limitations

- SQLite is suitable for local development and small deployments; production may require PostgreSQL.
- Password reset delivery is prepared but not connected to an email/SMS provider.
- Photograph upload is represented by profile fields but no upload storage provider is configured.
- Account verification is data-model ready; it requires a production phone/email verification provider.
- The in-memory rate limiter does not synchronize across multiple application instances.

## Phase 2 readiness

The normalized user/course/enrollment model can host tutor sessions, AI conversations and course-context records. No Gemini integration or fake AI feature is included in this phase.
