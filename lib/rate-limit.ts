import "server-only";
import { createHmac } from "node:crypto";
import { getRateLimitSecret } from "@/config/env";
import { query } from "@/lib/db";

/*
 * The only rate-limiting code. Features describe their limits and call `rateLimit()`; they never
 * see how counters are stored. Today the counters live in PostgreSQL (table `rate_limits`, see
 * lib/db/schema/), which every Vercel instance and every self-hosted process shares; in-memory
 * counters would not be. Moving to another store only changes this file.
 *
 * - Fixed windows: a counter starts at the first hit and resets once its window has passed.
 * - Every attempt counts, including blocked ones, so hammering keeps a client blocked.
 * - Identifiers are hashed with RATE_LIMIT_SECRET: no raw IP address or email is stored.
 * - Expired counters are deleted on every call, so the table only holds live windows.
 */

export type RateLimitRule = {
  /** Short, stable rule name, stored in clear as the key prefix, e.g. `contact-ip`. */
  name: string;
  /** What is counted: an IP address, an email, or a constant for a site-wide limit. Hashed before storage. */
  subject: string;
  /** Attempts allowed per window. */
  limit: number;
  windowSeconds: number;
};

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/** Count one attempt against every rule, atomically per rule. Allowed only if no rule is exceeded. */
export async function rateLimit(rules: readonly RateLimitRule[]): Promise<RateLimitResult> {
  if (rules.length === 0) return { allowed: true };
  const secret = getRateLimitSecret();
  const keys = rules.map((rule) => `${rule.name}:${createHmac("sha256", secret).update(`${rule.name}\0${rule.subject}`).digest("base64url")}`);

  const rows = await query<{ key: string; hits: number; retry_after: number }>(
    `INSERT INTO rate_limits AS counter (key, hits, expires_at)
     SELECT key, 1, now() + make_interval(secs => seconds)
     FROM unnest($1::text[], $2::int[]) AS input(key, seconds)
     ON CONFLICT (key) DO UPDATE SET
       hits       = CASE WHEN counter.expires_at > now() THEN LEAST(counter.hits + 1, 1000000) ELSE 1 END,
       expires_at = CASE WHEN counter.expires_at > now() THEN counter.expires_at ELSE EXCLUDED.expires_at END
     RETURNING key, hits, ceil(extract(epoch FROM expires_at - now()))::int AS retry_after`,
    [keys, rules.map((rule) => rule.windowSeconds)],
  );
  await query(`DELETE FROM rate_limits WHERE expires_at <= now()`);

  const exceeded = rows.filter((row) => row.hits > rules[keys.indexOf(row.key)].limit);
  if (exceeded.length === 0) return { allowed: true };
  return { allowed: false, retryAfterSeconds: Math.max(1, ...exceeded.map((row) => row.retry_after)) };
}
