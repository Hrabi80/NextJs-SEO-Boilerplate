-- Record whether the team was notified of each contact request, so failed or pending
-- notifications can be found and retried. The request itself is always kept.
-- Idempotent: `ADD COLUMN IF NOT EXISTS` skips columns (and their constraints) that exist.

ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS notification_status text NOT NULL DEFAULT 'pending'
    CHECK (notification_status IN ('pending', 'sent', 'failed'));

ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS notification_error text
    CHECK (char_length(notification_error) <= 1000);

ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS notification_attempted_at timestamptz;

-- Recovery query: requests whose team notification was not confirmed.
--   SELECT * FROM contact_submissions WHERE notification_status <> 'sent' ORDER BY created_at;
CREATE INDEX IF NOT EXISTS contact_submissions_unnotified_idx
  ON contact_submissions (created_at)
  WHERE notification_status <> 'sent';
