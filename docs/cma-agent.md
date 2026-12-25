# Claude Managed Agent

The chat is answered by Claude Managed Agents: a coordinator with a post writer, an article writer and a greetings writer. Without them the **Chat** panel says no assistant is set up, and writing, design and publishing work as usual.

The agents are defined and deployed from a separate repository (agent files, writing skills and grading rubrics). CardPress only starts sessions with them.

> When this is on, your messages, attached sources and the drafts the agent reads are sent to Anthropic.

## What you need

| Thing | Where it comes from |
|---|---|
| Deployed agents, an environment and a vault | The agent repository's deploy steps |
| The **manifest** (`manifest.json`: ids, rubrics, the MCP address; no secret) | The agent repository's `scripts/build-manifest.sh` |
| A CardPress API key stored in the vault | Create it in CardPress, then store it with the agent repository's vault script. It is used only to continue [conversations started with it](#who-can-use-it) |
| An Anthropic API key | The Anthropic console |
| A CardPress address the agents can reach over https | Your deployment |

## Settings

```
CARDPRESS_AGENT=cma
CARDPRESS_AGENT_MANIFEST=/path/to/manifest.json   # or an https address, or the JSON itself
CARDPRESS_PUBLIC_URL=https://cards.example.com    # must match the manifest's MCP address, unless the next line is set
# CARDPRESS_AGENT_URL=https://app.example.net     # the address in the manifest, when readers use another one
ANTHROPIC_API_KEY=...
ANTHROPIC_WORKSPACE_ID=...                        # only for a key that covers several workspaces
```

Optional: `CARDPRESS_AGENT_BUDGET_CENTS` (spend cap per conversation, default `200` = $2, `0` = none), `CARDPRESS_AGENT_MONTH_CENTS` (spend cap for every brand together in a calendar month, default none), `CARDPRESS_AGENT_USER_MONTH_CENTS` (spend cap for each person, default `1000` = $10, `0` = none) and `CARDPRESS_AGENT_TIMEOUT` (longest wait for one reply, default `12m`).

The server speaks manifest version 9 (scored grading and files, below) and still accepts versions 5 to 8, so the server can be deployed before the agents. It refuses to start if the manifest's version is neither, if the manifest allows more than the server accepts, or if the manifest's MCP address is not `CARDPRESS_AGENT_URL` + `/mcp` (`CARDPRESS_PUBLIC_URL` when that is not set), because the agents would then be writing to a different server.

To give readers a new address later, change `CARDPRESS_PUBLIC_URL` and set `CARDPRESS_AGENT_URL` to the old one, in one step. The agents and the key each person's vault holds are tied to the address in the manifest, so it has to keep working.

Releasing an update, and going back, is in [Release, back up and restore](release.md).

On Fly, a file path on your machine does not exist there: give the manifest as an https address, or store the JSON itself with `fly secrets set CARDPRESS_AGENT_MANIFEST="$(cat manifest.json)"`.

## Settings for each brand

Under **Settings → AI Assistant → Brand assistant** an administrator sets, for the brand picked there (the open one to begin with):

| Setting | What it does | Default |
|---|---|---|
| Tier | The set of agents new conversations use: the same work on other models. The tiers on offer are the manifest's; their names and models as shown are [database tables](data-model.md) | the first (Standard) |
| Check first drafts, rounds | Whether a first draft is graded, and how often it may be sent back (1 to 5) | on, 3 |
| Monthly budget, alert | What the brand may cost in a calendar month (UTC), and when to warn | none, 80% |

**AI Assistant → Overview** has a monthly budget for the whole server (all brands share one API key).

**How a budget is kept.** The cost is the list price Managed Agents reports, added to a monthly ledger with each reply, including one that failed or was stopped. With nothing left, a request is refused (HTTP 402). Otherwise the session's spending limit is set to what is left before each request, so the service stops the agent there; the request that crosses the limit still completes, so a month can end slightly over. The alert and the used-up notice are given once a month, in the chat and in the security log.

## Writing guides

Under **Settings → AI Assistant → Writing guides** the brand's owner or an administrator writes, in Markdown, how posts, articles and greetings are to be written. A guide takes the place of the agents' house style for that kind. The record format, limits, tools and safety rules stay.

- Rules on saving: at most 8,000 characters; no HTML or tags, code blocks, pictures, hidden characters, links other than web addresses, or names of the studio's tools.
- With the agent set up, a small model (Claude Haiku) also reads a new guide and refuses anything but how to write. If it cannot be reached, the guide is not saved. The check costs a fraction of a cent and is not counted against a budget.
- A writer reads the guide with the `get_writing_guide` [tool](mcp.md), for the brand of the draft. The grader is given it in place of our style criteria.
- Every save is a version (the newest 50), with Restore, and is listed in the security log.

## Grading and scores

The **first** draft of each kind is graded. The rubric marks a few criteria as must-pass and gives the others points.
A draft passes when every must-pass criterion passes and the score (points given out of points possible) is at or above
the pass mark: 80 percent, or the manifest's `outcomes.*.pass_mark`.

- The grader returns a scorecard, a line for each criterion. CardPress reads it and works the percentage out itself.
  A draft whose card meets the mark counts as passed even when the grader asked for more.
- The scorecard is shown under the reply. Every verdict is kept in `draft_checks`; the library's **Score** column and
  the dashboard's **Draft checks** show the newest for each draft.
- **Checked revisions at most** (Brand assistant) is how often a draft may be sent back and checked again. CardPress
  asks the service for one check more than that number.

## Files

A PDF or a picture (PNG, JPEG, WebP; at most 10 MB) attached in the chat is uploaded to the agent service and put into
the session under `/mnt/session/uploads/`. Its `source` block names the `path`, and the agents read the file itself:
pages and pictures as they look. Text extracted from a PDF is sent as well only when it reads as writing.

## Writing contracts

With manifest version 8, each kind of writing (post, article, greeting) has a request and a reply schema, generated in
the agent project and copied to [`internal/content/writing`](https://github.com/senthilsweb/cardpress/tree/main/internal/content/writing).

| Step | Request | Reply | Checked by |
|---|---|---|---|
| CardPress to coordinator | The kind's request, in a `writing` block before the person's words | `report_reply` | CardPress, when it builds it |
| Coordinator to writer | Free text: the draft id, the sources, advice | Free text | Nothing |
| Writer reads the job | `get_draft` | The same request, as `writingRequest` | CardPress |
| Writer saves | `save_post`, `save_article` or `save_greeting`, with the kind's reply | Saved, or why not | CardPress |

The save holds structure and hard limits. The lengths to aim for stay with the grader, and are shown beside the writing
guide editor, since a guide cannot change them. The headline and the other options in a reply are not drawn on the card
by the save: the writer reports them and the coordinator puts them there.

## Who can use it

Admins, editors and writers can send messages, each in **brands they own**. The agents act as whoever is chatting:

- On a person's first message CardPress makes an [API key](accounts.md) for them with the Editor scope, makes a vault at the agent service, and stores the key there for the studio's MCP address. Sessions started for that person use that vault. The key is not listed among their own keys; a disabled account's key stops working. The security log records it.
- The key reaches only that person's brands, an admin's too, and can do no more than the person may: a writer's assistant cannot approve or publish.
- The manifest's vault is used only to continue conversations that were started with it, which are the admin's.
- **Everyone spends the same Anthropic account**, so each person has a monthly limit, **$10** unless changed (`CARDPRESS_AGENT_USER_MONTH_CENTS`, or **AI Assistant → Overview → Each person**). It covers their brands that have no budget of their own, counted together; a brand with a budget is held to that instead. The server's monthly amount, when set, applies on top. Admins have the same limit.

## What happens in a conversation

- Tick **Post**, **Article** or both. With agents of manifest version 8 there is also **Greeting**, which is written as the post, so it takes the post's place. CardPress creates the draft if the conversation has none and tells the agent which one to write.
- The **first** draft of each kind is graded against its rubric and revised up to three times, or as the brand's settings say; checks can be off. The verdict is shown on a card under the reply. Later messages are ordinary requests.
- The agent answers through the `report_reply` tool; the studio shows that answer and nothing else it writes.
- A question with a few fixed answers shows them as buttons. A press sends that text as your message; typing works as before.
- The agents save through [MCP](mcp.md). Every save is a new version, so you can go back. Published and scheduled items are locked.
- The agents can change the words on the card, never its look. They cannot publish.
- If you edit a draft or card yourself, the next message tells the agent what changed.
- Progress shows while it works. A graded article can take several minutes.
- **Stop** interrupts the session so it stops spending. The spend cap does the same.
- The cost at list price is shown per conversation in **History**.
- If the session is gone, a new one starts from your saved messages and sources.

## Troubleshooting

| Message | Check |
|---|---|
| could not start a session | The API key, workspace id and manifest ids |
| the agent finished without saying anything / cannot reach a tool | The environment allows the MCP host. For an older conversation on the setup vault, its key is still valid |
| reached its spending limit | Start a new conversation, or raise the cap |
| asked to do something that needs your confirmation | A tool in the agent files is set to ask first; the app cannot confirm yet |
