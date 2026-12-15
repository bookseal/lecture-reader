CREATE TABLE reading_progress (
  account_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  position TEXT,
  position_revision INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL,
  PRIMARY KEY (account_id, slug)
);
