# Plans and payments

**Status:** first sketched on 2026-11-28; rewritten the same day with the owner's plan design, and agreed by the owner
except for what "Still open" lists. Nothing is built.

## The owner's design
Plans are per brand. Stripe takes the money; every screen is CardPress's own.

| | Free | Starter | A larger plan (perhaps) |
|---|---|---|---|
| Price | none | $9 a month | to decide |
| Designing, publishing, scheduling | unlimited | unlimited | unlimited |
| Posts and articles | unlimited | unlimited | unlimited |
| Media library | no; a picture can still be put on a card | yes, up to a storage limit | yes, a larger limit |
| Assistant credit | $2, given once | bought when needed: what is paid is loaded as credit | the same |
| Models | fixed: Haiku for every role | Standard or Strong | the same |
| Writing guides, checks | defaults only | the brand's own | the same |

**Self-hosted.** Running CardPress on your own server is always free and has no plans or limits. The assistant is not
part of that: a self-hosted server has none unless its owner sets one up on their own account and pays for it there.

The assistant's cost is counted at list price against the brand's credit, as the budget already does. All brands use one
API key; a brand's credit is only a number in CardPress.

## How it fits what exists
| Need | Already there | To add |
|---|---|---|
| Stop when the money is used | The brand budget: refusal before a request, a session limit, alerts at a share | A credit balance in place of a monthly amount for a paying brand |
| Count the cost | `assistant_spend` (ledger) and `chat_usage` (each reply) | A `credit_ledger`: every load and every charge, never edited |
| Fix the models | Tiers; Brand assistant | A `free` tier with Haiku for every role (Standard writes articles with Sonnet); the tier locked on Free |
| Hide a feature | Permissions by role | Permissions by plan: media library, tier choice, own guides |
| Plan data | Master tables for tiers | A `plans` table: name, price, what it allows, the Stripe price id |

## Money
- **Subscription.** One Stripe subscription for each Premium brand, billed monthly.
- **Credit.** A one-off payment of an amount the person chooses from a short list (for example $5, $10, $25, $50). When
  Stripe confirms the payment, that amount is added to the brand's credit.
- **Free credit.** $2 when the brand is made, once. It is our cost, so it is limited: one for each person, not for each
  brand they make.
- **Tax.** Worked out and collected by Stripe Tax, shown as its own line; never part of the credit.

## Storage
Each plan has a storage limit for a brand's library, held in the `plans` table. Today one limit for every brand is set
on the server (`BrandLimit`); it becomes the plan's. The library shows what is used as a bar;
an upload that would pass the limit is refused with the reason; nothing is deleted when a plan gets smaller, but nothing
can be added until the brand is under its limit.

| Plan | Library (to confirm) | Largest file |
|---|---|---|
| Free | none | card pictures only, as today |
| Starter | 1 GB | pictures 10 MB, PDFs 20 MB, as today |
| Larger | 10 GB | the same |

Files are kept in the database today, on a 1 GB volume. Before storage is sold, files have to move to object storage,
or the volume has to grow with the customers. This is a piece of work of its own.

## Controls
| Control | Why |
|---|---|
| Low-credit notice at a share the owner sets, in the chat and on the dashboard | No surprise stop mid-work (the alert exists) |
| Optional automatic top-up: "when under $2, buy $10", with a monthly ceiling | Keeps work going; the ceiling keeps it safe |
| A hard stop at zero, with one reply allowed to finish | Already how budgets behave |
| The owner's own monthly ceiling, under the credit | Stops a mistake from using all of it in a day |
| Credit never moves between brands, and is not paid back in cash | Simple to account for; say so on the buy screen |
| Credit lasts while the brand exists; unused Free credit ends after 90 days | Avoids a growing debt to inactive accounts |
| A failed subscription payment: 7 days' grace, then the brand becomes Free. Nothing is deleted | Stripe retries by itself in that time |
| Going back to Free: the media library becomes read-only for 30 days, then hidden, not deleted | No data loss on a lapse |
| An administrator can add or take away credit, with a reason, in the security log | Support and goodwill |
| Each webhook is checked by its signature and applied once | A repeated or forged event must not load credit |
| Sign-up limits and one free credit per person | The free $2 is real money |

## Billing in the app
Everything is under **Settings → Billing**, and looks like the rest of CardPress.

| Screen | What it has |
|---|---|
| Plan | The brand's plan, what it includes, Upgrade or Cancel, the next payment date |
| Credit | The balance as a bar, Buy credit, automatic top-up, the monthly ceiling |
| Payment method | Stripe's card field inside our page (Payment Element): card numbers go straight to Stripe and never reach CardPress |
| Billing details | Name or company, address, tax number; used on invoices |
| Invoices | Every subscription invoice and credit receipt: date, number, amount, tax, status, Download PDF |
| Usage | What the credit was spent on: by day and by conversation, with the model tier; Download CSV |

**Invoices.** CardPress makes the PDF itself, from what Stripe confirms: our logo and details as the seller, the buyer's
billing details as text (no logo of theirs), a number in our own series, the lines, the tax as Stripe worked it out, and the
payment's reference. The Stripe record stays the legal source; ours is its presentation.

**For administrators:** Settings → Administration → Billing: plans (from the table), each brand's plan and balance,
payments, and credit changes.

## What has to be true first
1. **Chat for people who are not administrators.** Today the real assistant works only for the administrator, because
   its tools act as one account. Each paying person needs their own key, kept in the vault. Without this there is
   nothing to sell. It is its own change, first.
2. **Mail.** CardPress sends no mail. Receipts and failed-payment notices can come from Stripe; a notice of our own
   needs a mail service.
3. **Headers.** The content policy must allow Stripe's script and frames, and `Permissions-Policy: payment=()` must go.
4. **Stripe account**, with Tax switched on, and the countries to sell in.
5. **Self-hosted servers** have no plans: with no Stripe keys, Billing does not appear and nothing is limited.

## Public pages
Needed before anything is sold, linked from the footer, the sign-up page and the buy screens.

| Page | What it covers |
|---|---|
| Pricing | The plans, what each includes, how credit works |
| FAQ | Plans, credit, what the assistant costs, cancelling, data, self-hosting |
| Terms of service | The agreement, acceptable use, payment, cancelling, liability |
| Privacy policy | What is kept, why, for how long, who processes it (hosting, Stripe, the model provider), people's rights |
| Cookie policy | The cookies used. Today there is one, for signing in; Stripe adds its own on payment screens |
| Refund policy | Subscriptions and credit |
| Legal notice | The seller's name, address and registration |

Sign-up and the first purchase record that the terms and the privacy policy were accepted, with their version and the
time. The texts can be drafted here from what the app really does; they need a lawyer's review before they are
published, and the seller's details.

## Decided (owner, 2026-11-28)
- Credit is loaded one for one; the smallest top-up is $10; the subscription covers the payment fees.
- Starter is $9 a month. A larger plan may follow.
- The free $2 is given once, to a person, not to each brand.
- A plan includes no credit; the first top-up is offered with the upgrade.
- A Free brand can still put its own picture on a card.
- Invoices carry our logo, and the buyer's details as text.
- Self-hosting is always free; the assistant is not included in it.

## Still open
1. **The seller**: the name, address and registration on invoices and legal pages. Not decided yet; it blocks the Stripe
   account, tax registration and every legal page.
2. **The larger plan**: whether there is one, its price and what sets it apart (proposed: storage, and more brands or
   people later).
3. **Storage limits** for each plan, and where files are kept.
4. **Currency and countries** at the start (proposed: USD; the countries follow the seller).
5. **The assistant on self-hosted servers.** The agent files are public under an open licence today, so anyone can run
   them on their own account. If they are to be part of the paid service only, that is a licensing decision.

## Order of work, once agreed
Chat for everyone; plans and permissions by plan; storage limits (and where files are kept); the credit ledger; Stripe
subscription and webhooks; buying credit; Billing screens; invoices; the administrator's screens; the public pages.
Each as a bolt, tried in Stripe's test mode first. The first three need no seller and can start now.
