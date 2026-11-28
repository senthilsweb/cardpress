-- How the grader scored a first draft: one row for each verdict, kept so that the library and the dashboard can show
-- it. A verdict stays when its draft is deleted, with the title the draft had, so the figures do not change. score is the points given as a percentage of the points possible, NULL when the grader gave no scorecard. items
-- is the scorecard as JSON.
CREATE TABLE draft_checks (
  id              TEXT PRIMARY KEY,
  draft_id        TEXT    NOT NULL,
  conversation_id TEXT    NOT NULL,
  profile_id      TEXT    NOT NULL,
  kind            TEXT    NOT NULL,
  title           TEXT    NOT NULL DEFAULT '',
  score           INTEGER,
  pass_mark       INTEGER NOT NULL DEFAULT 0,
  passed          INTEGER NOT NULL,
  round           INTEGER NOT NULL DEFAULT 0,
  note            TEXT    NOT NULL DEFAULT '',
  items           TEXT    NOT NULL DEFAULT '[]',
  created_at      TEXT    NOT NULL
);
CREATE INDEX draft_checks_draft ON draft_checks (draft_id, created_at);
CREATE INDEX draft_checks_profile ON draft_checks (profile_id, created_at);

-- The tiers as the agents are now: no tier on the largest models, and Strong on one model for every role.
DELETE FROM assistant_tier_models WHERE tier_id = 'best';
DELETE FROM assistant_tiers WHERE id = 'best';
UPDATE assistant_tier_models SET model_id = 'claude-sonnet-5-5' WHERE tier_id = 'strong';
