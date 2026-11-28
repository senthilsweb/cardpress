# A schema for each request and reply of the writers

**Status:** asked for by the owner on 2026-11-28; proposed, waiting for the owner's go-ahead. Nothing built.

## Asked for
A schema of its own for posts, articles and greetings, for both what a writer is asked and what it answers, and the
skills and agents held to it strictly.

## As it is
| Part | Now | Held to |
|---|---|---|
| Content | One schema, `content.schema.json`, for posts and articles together: each field names its kinds; nothing is required | CardPress, at start, against its own limits |
| Greetings | `greeting.schema.json`: the record the writer saves to a file | Only the grader, which is a model |
| Post and article records | Shown as an example in each skill; they have fields the content schema does not (`headline`, `headlineOptions`, `note`) | Only the grader |
| Request to a writer | Free text from the coordinator | Nothing |
| Saving a draft | `update_draft`, from `tools.schema.json` | CardPress: types, hard limits, no unknown fields |

The reference for the agent service shows no setting that holds an agent's reply to a schema. What can be held strictly
is a tool call that CardPress checks.

## Proposed
- Six files, generated from the typed models: `post`, `article` and `greeting`, each `.request.schema.json` and
  `.response.schema.json`. Shared fields are defined once. Required fields are listed; no others are allowed.
- **Request:** the coordinator calls `start_writing` with the kind and the request. CardPress refuses one that does not
  fit and keeps one that does; the writer reads it with its draft.
- **Reply:** the writer saves with `save_post`, `save_article` or `save_greeting`, whose input is the reply schema.
  CardPress refuses anything missing, extra or over a limit, says why, and the writer tries again. Writers lose
  `update_draft`.
- Each skill names its two files. The checks of the agent project fail when a skill's example does not fit its schema.
- Manifest version 8. CardPress is released first, then the agents.

## To decide
Whether the writing standard (for example a post of 600 to 1,300 characters) is also refused by the save, or stays with
the grader. Proposed: it stays with the grader, since a short post may be asked for. The save holds structure and hard
limits.

## Cost
One more tool call for each piece of writing.
