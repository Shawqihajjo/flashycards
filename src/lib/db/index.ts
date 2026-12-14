import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

/**
 * Next.js runs as a long-lived Node server, so we use node-postgres with the
 * pooled Neon connection string (DATABASE_URL, `-pooler` host). The pool is
 * created lazily so `next build` never needs a database connection, and it is
 * cached on globalThis so dev-mode HMR doesn't leak pools.
 */
const globalForDb = globalThis as unknown as { __pgPool?: Pool };

function getPool() {
  if (!globalForDb.__pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Run `neon deploy` / `neon env pull`.");
    }
    globalForDb.__pgPool = new Pool({ connectionString, max: 10 });
  }
  return globalForDb.__pgPool;
}

let _db: ReturnType<typeof createDb> | undefined;

function createDb() {
  return drizzle({ client: getPool(), schema });
}

export function getDb() {
  return (_db ??= createDb());
}

export { schema };
