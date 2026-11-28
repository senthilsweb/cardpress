# Tasks

## Bolt 1: the schemas
- [x] Request and reply of post, article and greeting, described once and generated for the skills and CardPress; the limits in plain words
- [x] Tests: strict, current, and each skill's example fits its reply

## Bolt 2: CardPress
- [x] Migration; the request built, checked, kept and sent; `get_draft` answers it
- [x] The three save tools, held to the reply schemas; manifest version 8
- [x] Greeting in the chat; the limits beside the writing guide editor
- [x] Tests, browser check (`scripts/record-demo/check-greeting.mjs`)

## Bolt 3: the agents
- [x] Writers save with their kind's tool and read the request; the coordinator knows the `writing` block; tiers generated

## Bolt 4: docs
- [x] Tools, contract version 8, data model, user guide

## Release
- [x] Deploy CardPress: v0.8.0, 2026-11-28 19:00 UTC (PR #39; migration 0035)
- [x] Apply the agents and set the new manifest: 2026-11-28 19:00 UTC (cardpress-agent PR #4; coordinator version 11, manifest version 8)
- [ ] One real post and one real greeting (ask first: they cost money)
