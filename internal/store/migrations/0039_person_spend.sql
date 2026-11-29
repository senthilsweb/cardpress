-- What each person's chats have cost in a calendar month (UTC), in brands that have no amount of their own: what
-- counts against a person's monthly amount. This month's earlier cost is counted from the brand owner's replies.
CREATE TABLE person_spend (
  user_id TEXT    NOT NULL,
  month   TEXT    NOT NULL, -- YYYY-MM
  cents   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, month)
);

INSERT INTO person_spend (user_id, month, cents)
  SELECT p.owner_id, substr(u.created_at, 1, 7), SUM(u.added_cents)
  FROM chat_usage u JOIN profiles p ON p.id = u.profile_id
  WHERE p.owner_id <> '' AND NOT EXISTS (
    SELECT 1 FROM brand_assistant b WHERE b.profile_id = p.id AND COALESCE(json_extract(b.data, '$.monthCents'), 0) > 0)
  GROUP BY p.owner_id, substr(u.created_at, 1, 7);
