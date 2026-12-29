ALTER TABLE celebrations
  ADD COLUMN IF NOT EXISTS recipient_email TEXT;

CREATE INDEX IF NOT EXISTS celebrations_recipient_email_idx
  ON celebrations (LOWER(recipient_email))
  WHERE recipient_email IS NOT NULL;
