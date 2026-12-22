import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { getDatabaseUrl } from "@/config/env";

/*
 * The only module that talks to PostgreSQL. Features call `query()` with plain SQL and
 * parameters; switching from Neon to another PostgreSQL host only changes `DATABASE_URL`.
 *
 * - One pool per server process, created on first use (builds never connect).
 * - `attachDatabasePool` releases idle connections before a Vercel function suspends; it does
 *   nothing outside Vercel (self-hosted servers, `next start`).
 * - Neon's `sslmode=require` is pinned to `verify-full` (what `pg` 8 already does), so a future
 *   `pg` 9 upgrade cannot silently stop verifying certificates.
 */

let pool: Pool | undefined;

function withVerifiedTls(connectionString: string): string {
  const url = new URL(connectionString);
  const mode = url.searchParams.get("sslmode");
  if (mode && ["prefer", "require", "verify-ca"].includes(mode) && !url.searchParams.has("uselibpqcompat")) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: withVerifiedTls(getDatabaseUrl()), connectionTimeoutMillis: 10_000 });
    /* An idle client losing its connection must not crash the server process. */
    pool.on("error", (error) => console.error("[db] Idle PostgreSQL client error.", error));
    attachDatabasePool(pool);
  }
  return pool;
}

/** Run a parameterized query (`$1`, `$2`…) and return its rows. Never interpolate input into `text`. */
export async function query<Row extends Record<string, unknown>>(text: string, params: readonly unknown[] = []): Promise<Row[]> {
  const result = await getPool().query<Row>(text, [...params]);
  return result.rows;
}
