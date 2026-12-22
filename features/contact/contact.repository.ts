import "server-only";
import { createHash } from "node:crypto";
import { query } from "@/lib/db";
import type { ContactRequest } from "./contact.types";

/* Contact request persistence in PostgreSQL (table: lib/db/schema/). Parameterized SQL only. */

/** Identical requests (same email and message) within this window are stored once. */
const DUPLICATE_WINDOW_SECONDS = 60 * 60;

/* Same email and message, ignoring case and spacing. Not secret: the row holds both in clear. */
function dedupeKey(request: ContactRequest): string {
  const message = request.message.toLowerCase().replace(/\s+/g, " ");
  return createHash("sha256").update(`${request.email}\0${message}`).digest("base64url");
}

/**
 * Store a validated request, starting with `notification_status = 'pending'`. Returns `null` when
 * an identical request was stored within the duplicate window: nothing is written, and the
 * caller must not notify again. Safe under concurrency: the unique index on `dedupe_key` lets
 * exactly one of several simultaneous identical inserts succeed.
 */
export async function saveContactRequest(request: ContactRequest): Promise<{ id: string; createdAt: Date } | null> {
  /* Release keys older than the window, so an identical message can be sent again later. */
  await query(
    `UPDATE contact_submissions SET dedupe_key = NULL
     WHERE dedupe_key IS NOT NULL AND created_at < now() - make_interval(secs => $1)`,
    [DUPLICATE_WINDOW_SECONDS],
  );
  const [row] = await query<{ id: string; created_at: Date }>(
    `INSERT INTO contact_submissions (name, email, company, message, locale, dedupe_key)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (dedupe_key) WHERE dedupe_key IS NOT NULL DO NOTHING
     RETURNING id, created_at`,
    [request.name, request.email, request.company ?? null, request.message, request.locale, dedupeKey(request)],
  );
  return row ? { id: row.id, createdAt: new Date(row.created_at) } : null;
}

/** Record whether the team was notified, so `failed` or `pending` requests can be found and re-sent. */
export async function recordNotification(id: string, outcome: { sent: true } | { sent: false; reason: string }): Promise<void> {
  await query(
    `UPDATE contact_submissions
     SET notification_status = $2, notification_error = $3, notification_attempted_at = now()
     WHERE id = $1`,
    [id, outcome.sent ? "sent" : "failed", outcome.sent ? null : outcome.reason.slice(0, 300)],
  );
}
