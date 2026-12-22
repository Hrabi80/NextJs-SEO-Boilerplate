-- Fixed-window rate-limit counters (lib/rate-limit.ts), shared by every server instance.
-- `key` is "<rule name>:<HMAC of the subject>": no raw IP address or email is stored.
-- Rows are temporary: lib/rate-limit.ts deletes expired ones on every call. Manual cleanup:
--   DELETE FROM rate_limits WHERE expires_at <= now();
-- Idempotent: safe to re-run.

CREATE TABLE IF NOT EXISTS rate_limits (
  key        text        PRIMARY KEY CHECK (char_length(key) <= 200),
  hits       integer     NOT NULL CHECK (hits >= 1),
  expires_at timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS rate_limits_expires_at_idx
  ON rate_limits (expires_at);
