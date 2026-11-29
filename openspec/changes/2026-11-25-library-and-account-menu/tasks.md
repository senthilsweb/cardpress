# Tasks

## Bolt 1: account menu
- [x] `AccountMenu` component: footer button and upward popover, keyboard and focus handling
- [x] Move Social accounts and the theme toggle out of the header
- [x] Avatar button in the header when the sidebar is hidden
- [x] Narrow-screen layout checked

## Bolt 2: library
- [x] `service.Library`: merge jobs and drafts, titles and excerpts, filters, search, cursor
- [x] `GET /api/v1/library` with tests (no duplicates, ordering, filters, scope, cursor, empty drafts)
- [x] `/library/` page: list, filters, search, load more
- [x] Published post detail with Details and Delete record
- [x] Draft rows open in the editor (`?draft=`)

## Bolt 3: finish
- [x] Docs: `docs/library.md`, workspace and publishing pages, screenshots
- [ ] Re-record the demo with the account menu (deferred: not part of this change); re-recorded in `ccea8d3`, but the account menu is not opened in the film
