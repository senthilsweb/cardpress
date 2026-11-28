-- What has happened stays counted when the thing itself is deleted.

-- A reply's cost keeps its brand, and the name and tier of its conversation, so that it is still counted, and can be
-- named, after the conversation is deleted.
ALTER TABLE chat_usage ADD COLUMN profile_id TEXT NOT NULL DEFAULT '';
ALTER TABLE chat_usage ADD COLUMN title TEXT NOT NULL DEFAULT '';
ALTER TABLE chat_usage ADD COLUMN tier TEXT NOT NULL DEFAULT '';
UPDATE chat_usage SET
  profile_id = COALESCE((SELECT c.profile_id FROM conversations c WHERE c.id = chat_usage.conversation_id), ''),
  title = COALESCE((SELECT c.title FROM conversations c WHERE c.id = chat_usage.conversation_id), ''),
  tier = COALESCE((SELECT c.tier FROM conversations c WHERE c.id = chat_usage.conversation_id), '');

-- A post that went out and was then deleted from the library: it was still published.
CREATE TABLE deleted_posts (
  id           TEXT PRIMARY KEY, -- the publishing job it was
  profile_id   TEXT NOT NULL,
  title        TEXT NOT NULL DEFAULT '',
  post_url     TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,    -- when the item was first made, which is the day it is counted on
  published_at TEXT NOT NULL,
  deleted_at   TEXT NOT NULL
);
CREATE INDEX deleted_posts_profile ON deleted_posts (profile_id, created_at);
