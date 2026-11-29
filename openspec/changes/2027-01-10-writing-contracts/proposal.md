# A schema for each request and reply of the writers

**Status:** asked for by the owner on 2026-11-28, and updated the same day with the owner's correction (the job goes from CardPress to the coordinator); built; released in `v0.8.0` and the agents applied on 2026-11-28; the paid checks are open.
Go-ahead given the same day; built; released in v0.8.0 and the agents applied on 2026-11-28; the paid check is open. Decided: the save holds structure and hard limits, and the writing standard
stays with the grader.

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
The writing job starts in CardPress, so CardPress sends it, to a schema.

- Six files, generated from the typed models: `post`, `article` and `greeting`, each `.request.schema.json` and
  `.response.schema.json`. Shared fields are defined once. Required fields are listed; no others are allowed.
- **Request:** CardPress builds it (kind, draft, brand, what was asked, the sources), checks it against its schema, keeps
  it, and sends it to the coordinator with the chat message. The writer reads the same request from CardPress with the
  draft, so nothing is lost or changed on the way.
- **Greeting** becomes a third choice beside Post and Article in the chat, so CardPress knows which request to build.
- **Reply:** the writer saves with `save_post`, `save_article` or `save_greeting`, whose input is the reply schema.
  CardPress refuses anything missing, extra or over a limit, says why, and the writer tries again. Writers lose
  `update_draft`.
- Between the coordinator and a writer the words stay free text (the draft id and advice on the angle; a short report
  back). Nothing reaches a draft without passing a checked tool.
- Each skill names its two files. The checks of the agent project fail when a skill's example does not fit its schema.
- Manifest version 8. CardPress is released first, then the agents.

## Where each is used
"New" is what this change adds.

| Step | From to | Request | Reply | Checked by |
|---|---|---|---|---|
| Send the writing job | CardPress to coordinator | New: the kind's `.request` | A chat reply through `report_reply` | CardPress |
| Delegate to a writer | Coordinator to writer | Free text | Free text | Nothing |
| Read the job and guide | Writer to CardPress | Draft id (`get_draft`, `get_writing_guide`) | New: the same request, and the guide | CardPress |
| Save the writing | Writer to CardPress | New: the kind's `.response`, through its save tool | Saved, or why not | CardPress |
| Change card words, small edits | Coordinator to CardPress | `update_card_text`, `update_draft` | The updated card or draft | CardPress |
| Offer options, report | Coordinator to app | `offer_choices`, `report_reply` | Shown in the chat | CardPress |
| Grade a first draft | Agent service to grader | Rubric text | Pass or revise | A model |
| Check a guide on save | CardPress to a small model | The guide text | `accepted`, `reason` | The API's structured output |

## Writing guides stay plain
People who write a guide see no schema field. A guide covers audience, voice, structure and wording. It cannot change the
limits, so the guide editor shows them in plain words beside it (for example "Posts: 600 to 1,300 characters, 3 to 5
hashtags"). Today a guide that asks for another length conflicts with the grader without saying so.

## Decided
The writing standard (for example a post of 600 to 1,300 characters) stays with the grader, since a short post may be
asked for. The save holds structure and hard limits (owner, 2026-11-28).

## Settled while building
- The headline and the other options are not drawn on the card by a save. The writer reports them and the coordinator
  places them, as before.
- A reply is the whole piece, so a revision sends every required field again.
- A save accepts a greeting for any post draft: the coordinator may recognise a greeting the person ticked as a post.

## Cost
No tool call is added to hand over the job.
