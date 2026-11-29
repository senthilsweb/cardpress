# The chat for editors and writers

**Status:** asked for by the owner on 2026-11-29; built, not released.

## As it was
Only the administrator could chat: the agents' tools acted with one stored key, which is one account.

## What changes
| Area | Change |
|---|---|
| Who | Admins, editors and writers, each in brands they own |
| Acting as the person | On a person's first message CardPress makes a key for them (Editor scope), makes a vault at the agent service and stores the key there. Their sessions use it |
| The key | Not listed among their keys and not theirs to revoke; stops with a disabled account; recorded in the security log. A key reaches only its person's brands and does no more than the person may |
| Sessions | A conversation remembers whose vault its session uses. Someone else writing in it starts a new session, told what went before. Sessions of the server's own vault stay the administrator's |
| Store | `assistant_vaults`, `api_keys.managed`, `conversations.session_user` (migration 0038) |
| Agents | No change |

## Cost
Everyone spends the one account the server is set up with. A brand with no monthly amount is limited only by the
conversation cap and the server's monthly amount, if one is set. Set the server's amount before others chat.

## Not in this change
Per-person budgets or credit (see plans and payments); using a brand one does not own; removing a person's vault when
the account is disabled (its key already stops working).
