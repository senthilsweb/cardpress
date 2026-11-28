-- The writing job CardPress last sent for a draft, as its request schema says it. The writer reads it with the draft.
-- It holds the person's message, so it goes when the draft, the conversation or the brand does.
CREATE TABLE writing_requests (
  draft_id        TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  kind            TEXT NOT NULL, -- post, article or greeting
  data            TEXT NOT NULL,
  created_at      TEXT NOT NULL
);
