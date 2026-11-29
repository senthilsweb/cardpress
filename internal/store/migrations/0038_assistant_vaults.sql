-- The assistant acts as the person who is chatting. Each person has a vault at the agent service that holds a key of
-- theirs, made by CardPress; a conversation's session remembers whose vault it was started with.
CREATE TABLE assistant_vaults (
  user_id    TEXT PRIMARY KEY,
  vault_id   TEXT NOT NULL,
  key_id     TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- A key CardPress made for the assistant: not listed among a person's own keys, and not theirs to revoke.
ALTER TABLE api_keys ADD COLUMN managed INTEGER NOT NULL DEFAULT 0;

-- The person whose vault the conversation's session uses; empty for a session started with the server's own vault.
ALTER TABLE conversations ADD COLUMN session_user TEXT NOT NULL DEFAULT '';
