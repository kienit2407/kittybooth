-- DEV/review only until explicitly authorised to apply on the target database.
-- Run before deploying the new application. Existing approved frames remain
-- visible; all existing pending frames and future uploads are hidden.
-- Re-running this migration must never re-show intentionally hidden frames.
BEGIN;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'frames'
      AND column_name = 'is_published'
  ) THEN
    ALTER TABLE frames ADD COLUMN is_published boolean NOT NULL DEFAULT false;
    UPDATE frames SET is_published = true WHERE is_verified = true;
  END IF;
END $$;
ALTER TABLE frames DROP CONSTRAINT IF EXISTS frames_published_requires_approval;
ALTER TABLE frames ADD CONSTRAINT frames_published_requires_approval
  CHECK (NOT is_published OR is_verified);
COMMIT;
