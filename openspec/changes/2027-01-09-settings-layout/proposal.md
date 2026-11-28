# Settings that look and work alike

**Status:** asked for by the owner on 2026-11-28; built; released in v0.7.0 on 2026-11-28.

## Asked for
The assistant's settings are hard to use. Group them under "AI Assistant"; give every settings page one clean, shadcn
layout with buttons in the same places and colours; say which models a tier means, from a database table; pick the
brand on the page, starting with the open one; give the writing guide the whole window, starting from a default text,
with an editor that can show the preview beside it or instead of it.

## What changes
| Area | Change |
|---|---|
| Navigation | Groups: Me, Brand, AI Assistant (Overview, Brand assistant, Writing guides), Administration |
| Page frame | A heading with a line about the page; the page's actions at the top right; underlined tabs; Save and Cancel at the bottom right |
| Forms | One section design: its name and a line about it on the left, its fields on the right (above them when narrow) |
| Lists | Users, brands, API keys and the security log as tables; row actions in a menu |
| Brand choice | Brand assistant and Writing guides have a brand list, on the open brand to begin with. Choosing there does not change the open brand |
| Tiers | Every tier with the model of each role. Names, descriptions and models are database tables (`assistant_tiers`, `assistant_tier_models`, `assistant_models`); no screen changes them. Which can be chosen is still the assistant's manifest |
| Writing guides | Fills the window. A kind without a guide of its own shows the default text, ready to change. Edit, Split and Preview views |
| Default guides | Table `assistant_guide_defaults`: the agents' house style without its editing notes. The manifest's own is shown only where the table has none |

## Logo
Asked for after the first look: an optional logo upload on New brand and Brand look. It is made at most 400 pixels on
its long side and kept as a base64 PNG in the brand's record (`profiles.data`, `logoImage`). A library picture chosen
earlier stays as it is.

## Buttons
| Colour | Meaning |
|---|---|
| Green | Save what was typed |
| Dark grey | Cancel or close |
| Yellow | Add or create |
| Outline | Any other action |
| Red | Confirming something that removes or ends |

## Not in this change
A screen for the master data; guide variations; any change to what the assistant does.
