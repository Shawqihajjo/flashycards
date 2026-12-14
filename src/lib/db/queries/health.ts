import "server-only";

import { sql } from "drizzle-orm";

import { getDb } from "@/lib/db";

/**
 * Connectivity probe: returns the database's current time and version.
 * Touches no user data, so (unlike other helpers) it takes no `userId`.
 */
export async function getDatabaseStatus(): Promise<{
  now: string;
  version: string;
}> {
  const rows = await getDb().execute<{ now: string; version: string }>(
    sql`select now()::text as now, version() as version`,
  );
  return rows.rows[0];
}
