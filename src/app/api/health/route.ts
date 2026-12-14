import { NextResponse } from "next/server";

import { getDatabaseStatus } from "@/lib/db/queries/health";
import { getFiles } from "@/lib/storage";

/**
 * Public health check (intentionally unauthenticated). Returns only a minimal
 * `{ ok }` so it never leaks infrastructure details (versions, bucket names,
 * error messages) to unauthenticated callers.
 */
export async function GET() {
  try {
    await getDatabaseStatus();
    await getFiles().list({ limit: 1 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
