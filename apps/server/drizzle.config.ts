import { defineConfig } from "drizzle-kit";

// Only `generate` is used: migrations are applied by `pnpm db:migrate` (src/db/migrate.ts),
// which reads DATA_DIR from the validated config.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
