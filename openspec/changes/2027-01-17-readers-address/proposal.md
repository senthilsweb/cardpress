# A readers' address of its own

**Status:** released and deployed in `v0.12.1` (2026-12-24).

## Why
Asked for by the owner on 2026-12-24: links in shared posts and the sitemap use `cardpress.senthilsweb.com`, one of two new domains.

`CARDPRESS_PUBLIC_URL` was both the readers' address and the one the agents write to. The agents, and the key in each person's vault, are tied to the address in the manifest. Changing it would have stopped the assistant.

## What changes
- New setting `CARDPRESS_AGENT_URL`: the address the agents reach the server at. Without it, `CARDPRESS_PUBLIC_URL` is used, as before.
- The check at the start compares the manifest with `CARDPRESS_AGENT_URL`.
- Docs: how to use your own domain on Fly.

No database, web or agent change.
