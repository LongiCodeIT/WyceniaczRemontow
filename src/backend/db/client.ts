import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

// Reuse one pool across hot reloads in development; otherwise every reload opens new connections.
const globalForDb = globalThis as unknown as { db?: Database };

function createDatabase(): Database {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }
  return drizzle(new Pool({ connectionString }), { schema });
}

// Created lazily so that importing this module (e.g. during `next build`) does not require a database.
export function getDb(): Database {
  globalForDb.db ??= createDatabase();
  return globalForDb.db;
}
