ALTER TABLE reading_progress ADD COLUMN completion_set INTEGER NOT NULL DEFAULT 0;
UPDATE reading_progress
SET completion_set = 1
WHERE done = 1 OR (
  slug IN ('llm-pretraining', 'build-an-llm') AND position IS NULL AND answers = '{}'
);
