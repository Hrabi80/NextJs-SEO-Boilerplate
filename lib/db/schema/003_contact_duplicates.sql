-- Duplicate protection for contact requests (features/contact/contact.repository.ts).
-- `dedupe_key` is a hash of the email and message. The partial unique index lets exactly one of
-- several identical or concurrent submissions be stored; the store clears keys older than the
-- duplicate window, so the same message can be sent again later.
-- Idempotent: safe to re-run.

ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS dedupe_key text;

CREATE UNIQUE INDEX IF NOT EXISTS contact_submissions_dedupe_key_idx
  ON contact_submissions (dedupe_key)
  WHERE dedupe_key IS NOT NULL;
