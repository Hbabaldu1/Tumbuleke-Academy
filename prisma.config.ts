import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma 6.19 reads this config for CLI operations. Prefer the direct URL for
// migrations when a pooler is used by the application; fall back to the
// canonical DATABASE_URL for local/test databases without a separate endpoint.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL || env("DATABASE_URL"),
  },
});
