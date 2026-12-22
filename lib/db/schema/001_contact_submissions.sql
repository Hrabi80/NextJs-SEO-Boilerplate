-- Contact requests submitted through the website.
-- Limits mirror `contactLimits` in features/contact/contact.validation.ts.
-- Apply once per database: pnpm db:schema (applies every file in this folder, in order)
-- Requires PostgreSQL 13+ for gen_random_uuid().

CREATE TABLE IF NOT EXISTS contact_submissions (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text        NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  email      text        NOT NULL CHECK (char_length(email) <= 254),
  company    text                 CHECK (char_length(company) <= 120),
  message    text        NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
  locale     text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_submissions_created_at_idx
  ON contact_submissions (created_at DESC);
