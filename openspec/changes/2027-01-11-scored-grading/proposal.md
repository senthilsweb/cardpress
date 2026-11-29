# Scored grading, files the agents can read, and the whole card

**Status:** asked for by the owner on 2026-11-28 after testing v0.8.0; built; released in v0.9.0 and the agents applied on 2026-11-28; the real checks are open.

## Found in the live sessions
| Seen | Cause |
|---|---|
| A PDF or a picture is not understood | CardPress sent only the text it extracted, which for that PDF was unreadable, and never the file. Pictures were not accepted |
| A draft never passes with one round | Every one of 16 criteria had to hold, one round was one check with no checked revision, and the explanation was cut at 600 characters |
| Only the headline is filled | The coordinator was told to fill only the headline, and a post's or article's reply had no other card words |
| Poor output on the largest models | Not separable from the unreadable source; the default style also overruled a tone the person asked for |

## What changes
| Area | Change |
|---|---|
| Files | A PDF or a picture (PNG, JPEG, WebP) is uploaded and put into the session; its source block names the `path`. Extracted text is kept only when it reads as writing |
| Grading | A few criteria must pass (stored, grounded, no secrets; for a post its hard length). The others have points. The draft passes when the must-pass ones pass and the score is at or above the pass mark, 80 percent |
| Scorecard | The grader returns a line for each criterion. CardPress reads it, works the percentage out itself, and shows the card under the reply |
| Kept | Table `draft_checks`: every verdict with its score and card. The library has a Score column; the dashboard has Draft checks |
| Rounds | The brand's number is now the revisions that are checked: one more check is asked for than the number |
| Card | A post's and an article's reply carry `eyebrow`, `subtitle`, `tag` and options. The coordinator draws those the layout shows; footers only when asked |
| Tone | What the person asks for in the message comes before the default style |
| Tiers | Standard as before; Strong is Sonnet for every role; no tier on Opus |
| Contract | Manifest version 9: `outcomes.*.pass_mark`; a `source` block may have `path`. CardPress first, then the agents |

## What happened stays counted
Asked for before the release: deleting must not change the figures.

| Deleted | Stays |
|---|---|
| A conversation | What it cost, on the dashboard, under the name it had (`chat_usage` keeps its brand, title and tier). The monthly budget ledger never lost it |
| A draft | Its scores (`draft_checks`, with its title), in the dashboard's average and list |
| A post that went out | Counted as "Published, since deleted" (`deleted_posts`) |
| A brand | Nothing but the monthly spend ledger, as before: the brand itself is gone |

## Not in this change
A pass mark or weights set per brand; scores for revisions after the first draft; removing the Best tier's agents from the service (they are left unused).
