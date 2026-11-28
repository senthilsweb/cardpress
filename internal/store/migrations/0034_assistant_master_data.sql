-- Master data about the assistant, kept in the database so that it is easy to maintain. No screen changes it: a later
-- migration, or an administrator of the database, does. Which tiers can be chosen is still what the assistant offers
-- (its manifest); these rows say what each is called and which model does what.
CREATE TABLE assistant_models (
  id   TEXT PRIMARY KEY, -- the API's name of the model
  name TEXT NOT NULL     -- what people read
);

CREATE TABLE assistant_tiers (
  id       TEXT PRIMARY KEY,
  name     TEXT    NOT NULL,
  about    TEXT    NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE assistant_tier_models (
  tier_id  TEXT NOT NULL,
  role     TEXT NOT NULL, -- coordinator, post, article or greeting
  model_id TEXT NOT NULL,
  PRIMARY KEY (tier_id, role)
);

-- The writing guide a brand starts from, for each kind. A brand without a guide of its own is written for in this way.
-- The assistant's manifest, when it carries its own, is shown instead.
CREATE TABLE assistant_guide_defaults (
  kind TEXT PRIMARY KEY, -- post, article or greeting
  body TEXT NOT NULL
);

INSERT INTO assistant_models (id, name) VALUES
  ('claude-haiku-5-5', 'Claude Haiku 5.5'),
  ('claude-sonnet-5-5', 'Claude Sonnet 5.5'),
  ('claude-opus-5-5', 'Claude Opus 5.5');

INSERT INTO assistant_tiers (id, name, about, position) VALUES
  ('standard', 'Standard', 'Everyday writing at the lowest cost.', 1),
  ('strong', 'Strong', 'Better writing. Costs more.', 2),
  ('best', 'Best', 'The most capable models, at the highest cost.', 3);

INSERT INTO assistant_tier_models (tier_id, role, model_id) VALUES
  ('standard', 'coordinator', 'claude-haiku-5-5'),
  ('standard', 'post', 'claude-haiku-5-5'),
  ('standard', 'article', 'claude-sonnet-5-5'),
  ('standard', 'greeting', 'claude-haiku-5-5'),
  ('strong', 'coordinator', 'claude-sonnet-5-5'),
  ('strong', 'post', 'claude-sonnet-5-5'),
  ('strong', 'article', 'claude-opus-5-5'),
  ('strong', 'greeting', 'claude-sonnet-5-5'),
  ('best', 'coordinator', 'claude-opus-5-5'),
  ('best', 'post', 'claude-opus-5-5'),
  ('best', 'article', 'claude-opus-5-5'),
  ('best', 'greeting', 'claude-opus-5-5');

-- In the texts below a semicolon is written as char(59): migrations are split into statements at each one.
INSERT INTO assistant_guide_defaults (kind, body) VALUES ('post', '# House style for LinkedIn posts

The owner''s requirements. Fill in what matters' || char(59) || ' a line left as "(not set)" changes nothing and the rules in
`SKILL.md` apply. Keep it short and concrete, so a reader could check each line.

## Audience
- Who reads these: (not set)
- What they should do after reading: (not set)

## Voice
- First person, as the person who did the work. A greeting or a post asked to be short need not mention the writer.
- Simple Indian English: short direct sentences and everyday words.
- No fancy words and no jargon. Where a technical term cannot be avoided, explain it in the same sentence.
- Concrete numbers instead of adjectives. No superlatives, hype, boasting or showing off effort.
- Never speak badly of the author''s earlier work or of tools used before.
- No emojis. No "humbled" or "excited to announce", and no question added to draw comments.

## Structure
- The first line is the hook and stands alone. A number or a surprising claim is better than naming the topic.
- Paragraphs of one or two sentences with a blank line between them.
- For a story: how it used to be done, the gap, what solves it now. Lead with the human habit, not the technology.

## Size
- A post that promotes an article is at most 180 words, with one link near the end: the address you were given, or
  `[LINK]` if you were given none. Say in your note that `[LINK]` must be replaced before posting.

## Standards
- Every claim comes from the sources. Say the trade-offs.
- Hashtags: write several words in camel case (`AIEngineering`). On a data governance topic, one of them is
  `AdaptiveDataGovOps`.
- Never write a secret, key or password that appears in a source: mask it and say in your note that the real one
  should be changed.');

INSERT INTO assistant_guide_defaults (kind, body) VALUES ('article', '# House style for articles

The owner''s requirements. Fill in what matters' || char(59) || ' a line left as "(not set)" changes nothing and the rules in
`SKILL.md` apply. Keep it short and concrete, so a reader could check each line.

## Audience
- Who reads these: (not set). Write so that a non-engineer can follow.
- What they should do after reading: (not set)

## Voice
- First person: "we" for team work, "I" only for one person''s own experience or decision.
- Simple Indian English: short direct sentences and everyday words. Tell it as a story.
- No fancy words ("culmination", "materialized", "structurally") and no jargon. Where a technical term cannot be
  avoided, explain it in plain words in the same sentence.
- Concrete numbers instead of adjectives ("9.58 seconds", not "blazing fast"). No superlatives, hype, boasting or
  showing off effort.
- Never speak badly of the author''s earlier work or of tools used before. Each choice was right for its time' || char(59) || ' describe
  the new thing on its own terms. Old and new numbers may stand side by side as plain facts.
- No emojis. No rhetorical questions, apart from the reader''s question in the "Why" section.

## Structure
- Open with two or three sentences that give the main point at once.
- Early on, a section on why: the problem in plain words and the question the reader is asking.
- Then how it used to be done, the gap, and what solves it now. Lead with the human habit, not the technology.
- Weave in one true story from the sources (a bug, a wrong first try, a deliberate limit) under a heading about its
  topic. Never invent one.
- No "What''s next" section and no section labelled as an honest aside. If something not built matters, say it in one
  line where it belongs.
- Close with what the reader can do: a link or command from the sources, on its own line. Add a sign-off line
  ("— name") only when you were given the name.
- When the sources give related links, end with `## Related reading`: a `- ` list, each with a few words and the
  full address.

## Size
- Short and easy to scan. Paragraphs of one to three sentences, one idea each.
- Use a `- ` list where the reader would otherwise face a paragraph of facts.
- Leave internal figures (token counts, cache numbers) out' || char(59) || ' give the one number the reader cares about.

## Standards
- Every claim comes from the sources. A plan is written as a plan, never as done. Say the trade-offs.
- When tests of a model are discussed, say whether they are exact checks or graded by a second model, and which were
  used.
- Never write a secret, key or password that appears in a source: mask it ("sk-xxxx") and say in your note that the
  real one should be changed.
- Title: plain and everyday, saying what the piece is. A short subtitle after a colon is fine.');

INSERT INTO assistant_guide_defaults (kind, body) VALUES ('greeting', '# House style for greetings

The owner''s requirements. A line left as "(not set)" changes nothing and the rules in `SKILL.md` apply.

## Voice
- Warm, plain and short. Everyday words.
- No selling, no call to action, no statistics, no boasting.
- No emojis. At most one exclamation mark.

## Sign-off
- How the brand signs a greeting: (not set)

## Occasions
- Anything to say or avoid for an occasion: (not set)');
