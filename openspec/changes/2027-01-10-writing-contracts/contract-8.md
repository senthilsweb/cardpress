# Contract version 8: what changes from 7

The rest of the [version 7 contract](../2027-01-06-brand-assistant-settings/contract-7.md) stands.

## Message
One `writing` block for each item the request writes, after the `studio` block:
`<writing draftId="…" kind="post|article|greeting">` the JSON of the kind's request schema `</writing>`.
A greeting arrives as `write: post` with a block of kind `greeting`.

## MCP tools
| Tool | What |
|---|---|
| `get_draft` | Also answers `writingRequest`, the newest request for the draft |
| `save_post`, `save_article`, `save_greeting` | Input: the kind's reply schema. Title, body, summary, hashtags, alt text and topic are saved to the draft; the headline and options are not drawn |

Writers have their save tool and no longer `update_draft`. The coordinator has no save tool.

## Manifest
`version` 8. CardPress reads 5 to 8, and sends requests and offers **Greeting** from 8.

## Order
CardPress first, then the agents: the writers call tools an older CardPress does not have, and it refuses a version 8
manifest. Until the agents are applied nothing changes in the chat.
