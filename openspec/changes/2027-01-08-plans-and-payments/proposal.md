# Plans and payments

**Status:** first sketched on 2026-11-28; rewritten the same day with the owner's plan design. A proposal for
discussion: nothing is built, and no bolts are planned until the questions at the end are answered.

## The owner's design
Two plans, per brand. Stripe takes the money; every screen is CardPress's own.

| | Free | Premium |
|---|---|---|
| Price | none | a monthly subscription (amount to decide) |
| Designing, publishing, scheduling | unlimited | unlimited |
| Posts and articles | unlimited | unlimited |
| Media library | no | yes |
| Assistant credit | $2, given once | bought when needed: what is paid is loaded as credit |
| Models | fixed: Haiku for every role | Standard or Strong, chosen under Brand assistant |
| Writing guides, checks | defaults only | the brand's own |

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

## Suggested controls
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

**Invoices.** CardPress makes the PDF itself, from what Stripe confirms: our logo and details as the seller, the brand's
logo and billing details as the buyer, a number in our own series, the lines, the tax as Stripe worked it out, and the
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

## Questions for the owner
1. **Is credit loaded one for one?** Stripe keeps about 2.9% and 30 cents of each payment, so $10 loaded for $10 paid
   costs us about 59 cents. Either the subscription is priced to cover it, or a top-up shows a small service fee, or the
   smallest top-up is $10. Proposed: one for one, smallest top-up $10, covered by the subscription.
2. **The Premium price.** It has to cover hosting and the fees above. For discussion: $9 a month.
3. **The free $2: once, or every month?** Proposed: once.
4. **Does Premium include any credit?** Proposed: no; the first top-up is offered with the upgrade.
5. **Media on Free.** With no library, may a Free brand still put its own picture on a card? Proposed: yes, kept in the
   card only (as before the library existed).
6. **Currency and countries** to start with. Proposed: USD; the countries decide the tax registration.
7. **Who is the seller** on the invoice, and the refund rule for a subscription. Credit is not refunded.

## Order of work, once agreed
Chat for everyone; plans and permissions by plan; the credit ledger; Stripe subscription and webhooks; buying credit;
Billing screens; invoices; the administrator's screens. Each as a bolt, tried in Stripe's test mode first.
