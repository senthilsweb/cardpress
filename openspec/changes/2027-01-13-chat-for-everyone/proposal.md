# The chat for editors and writers

**Status:** asked for by the owner on 2026-11-29; built; released in v0.10.0 on 2026-11-29; a real message from a non-admin is open.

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
Everyone spends the one account the server is set up with. Decided by the owner (2026-11-29): **each person has a
monthly limit of $10 when none is set.**

- It covers a person's cost in brands that have no budget of their own, counted together across them. A brand with a
  budget is held to that budget instead (so an amount an administrator chose is never cut to $10).
- Administrators have it too. It is changed under AI Assistant → Overview ("Each person"), or
  `CARDPRESS_AGENT_USER_MONTH_CENTS`; empty or 0 removes it.
- Alerts at 80 percent and at the limit, as for budgets; the same stop (402) and session limit.
- Migration 0039 counts this month's earlier cost to each brand's owner.

## Not in this change
A limit that differs from person to person, or credit (see plans and payments); using a brand one does not own; removing a person's vault when
the account is disabled (its key already stops working).
