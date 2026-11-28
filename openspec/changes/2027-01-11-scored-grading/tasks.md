# Tasks

## Bolt 1: the agents
- [x] Rubrics with must-pass criteria, points, a pass mark and the scorecard format
- [x] Card words in the post and article replies; the coordinator fills what the layout shows
- [x] The person's tone first; files read from their path; no revision after the last verdict
- [x] Strong on Sonnet, no Best; manifest version 9

## Bolt 2: files
- [x] Pictures accepted; a PDF kept whatever its text; unreadable text dropped
- [x] The file uploaded and put into the session; the path in the source block
- [x] Tests

## Bolt 3: scores
- [x] The scorecard read and the percentage worked out; the brand's rounds as checked revisions
- [x] Migration: `draft_checks`, and the tiers as they now are
- [x] The scorecard under the reply, the Score column in the library, Draft checks on the dashboard
- [x] Tests, browser check (`scripts/record-demo/check-scores.mjs`)

## Bolt 5: what happened stays counted
- [x] Migration 0037; cost kept when a conversation is deleted, scores when a draft is, a published post when it is; tests

## Bolt 4: docs
- [x] Assistant, data model, user guide

## Release
- [x] Deploy CardPress: v0.9.0, 2026-11-28 21:17 UTC (PR #40; migrations 0036 and 0037)
- [x] Apply the agents and set the new manifest: 2026-11-28 21:18 UTC (cardpress-agent PR #5; coordinator version 12, manifest version 9)
- [ ] Real checks on Standard and Strong: a PDF, a picture, a scored post and article (ask first: they cost money)
