ALTER TABLE gifts
  ADD COLUMN IF NOT EXISTS display_title VARCHAR(100) NOT NULL DEFAULT 'Un regalo especial';

CREATE INDEX IF NOT EXISTS gifts_celebration_status_idx
  ON gifts(celebration_id, status);
