import { defineConfig } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Run database commands inside Docker: docker compose exec app npm run db:migrate");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/backend/db/schema.ts",
  out: "./src/backend/db/migrations",
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true,
});
