# AI-DLC record

Backdated on 2026-11-22 (the project start) from the work done so far. These are retrospective records, not contemporaneous ones.

## Intent

Make LinkedIn and blog social cards in my own brand colours and fonts, from a single self-hosted binary, without a design tool.

## Units of work and bolts

These are the changes recorded so far, in the order they were built. Later work (the Assistant drawer, the cream and teal theme, the landing page, Docker Compose and this docs site) has no separate proposal yet.

| Unit of work | Bolt | OpenSpec change |
|---|---|---|
| Studio and cards | Scaffold: Astro and React, Go-embedded binary, Dockerfile; layouts, sizes, PNG export | [studio-scaffold](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-studio-scaffold) |
| Look | Built-in backgrounds; profiles and the brochure palettes | [backgrounds-and-profiles](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-backgrounds-and-profiles) |
| Standard theme | Cover palettes shared by every profile; saved-profile migration | [standard-theme-palettes](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-standard-theme-palettes) |
| Extensibility | Drop-in backgrounds in `card/bg/` | [dropin-backgrounds](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-dropin-backgrounds) |
| Typography | Logo small line above or below; per-element Google fonts | [logo-line-and-fonts](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-logo-line-and-fonts) |
| Card footer | Footer text at the bottom right and a sample card from a real post | [card-footer-and-sample](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-card-footer-and-sample) |
| Server | Go server, database, JSON API, token guard | [server-foundation](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-server-foundation) |
| Workspace | Sidebar hide and show, foldable sections, grid canvas | [workspace-panels](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-workspace-panels) |
| Composer | Rich-text post editor, LinkedIn text rules, full preview | [composer-richtext-preview](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-composer-richtext-preview) |
| Credentials | Encrypted social credentials and the Social accounts screen | [social-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-social-settings) |
| Publishing | Publish to LinkedIn now or later, the queue, the scheduler | [linkedin-publish-schedule](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-linkedin-publish-schedule) |
| Assistant | Chat that drafts content from an article, with proposals you approve | [chat-content-agent](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-chat-content-agent) |
| Integration | MCP server for outside agents, with an audit trail | [mcp-server](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-mcp-server) |
| Real agent | Claude Managed Agent adapter behind the same port | [agent-cma-adapter](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-11-22-agent-cma-adapter) |

## Later units of work
Recorded as each bolt completes, from 2026-11-27. The changes between the table above and this one are listed in
[openspec/README.md](https://github.com/senthilsweb/cardpress/blob/main/openspec/README.md) and are not yet recorded here.

| Unit of work | Bolt | OpenSpec change |
|---|---|---|
| Greeting cards | The words fit: the greeting block is made smaller when too tall | [greeting-readability](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-03-greeting-readability) |
| Greeting cards | Wash and Shading: a lighter wash behind the words, set by a slider | [greeting-readability](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-03-greeting-readability) |
| Greeting cards | Ornament choices directly under Background | [greeting-readability](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-03-greeting-readability) |
| Chat | Answer buttons in the studio: a question's fixed answers are pressed | [chat-answer-buttons](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-12-16-chat-answer-buttons) |
| Chat | The coordinator sends the fixed answers (agent repository) | [chat-answer-buttons](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-12-16-chat-answer-buttons) |
| Chat | Change lines: what a reply changed, with Undo and View | [chat-workspace](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2026-12-03-chat-workspace) |
| Screens | Phone screens: the full preview fits the width of the screen | [screen-fixes](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-04-screen-fixes) |
| Screens | Unsaved settings: reloading or closing the tab asks while a settings form has unsaved changes | [screen-fixes](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-04-screen-fixes) |
| Screens | Greeting footers: a greeting card's footer is a little larger and stronger | [screen-fixes](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-04-screen-fixes) |
| Security | Passwords: common ones are refused; older hashes are renewed at sign-in | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | Sessions end after a time without use and after a longest time | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | Nothing in browser storage: view choices are saved on the server | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | Security settings for administrators, and sign out everyone | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | Hardening: client address behind a proxy, a sign-up limit, security headers | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | A security log for administrators | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Security | Docs: user guide, configuration, deployment and data model | [security](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-05-security) |
| Assistant per brand | Settings and their page: a brand's tier, checks and budget are saved by an administrator | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Checks: a brand's first drafts are graded or not, with its own number of rounds | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Budget: a monthly amount per brand and for the server, an alert, and a stop when it is used up | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Tiers in the app: a brand's new conversations start on its tier's agents (manifest version 7) | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Tiers in the agent project: Strong and Best generated from Standard | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Writing guides: Markdown per kind with preview, history and a check on save | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | The writers follow the brand's guide; the grader is told it (agent project) | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Assistant per brand | Docs: user guide, configuration, data model, tools and contract version 7 | [brand-assistant-settings](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-06-brand-assistant-settings) |
| Sign-in | A signed-in person is kept in memory briefly and forgotten on every change | [sign-in-cache](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-07-sign-in-cache) |
| Sign-in | The share of input read from the prompt cache is recorded and shown on the dashboard | [sign-in-cache](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-07-sign-in-cache) |
| Settings layout | Master data: tiers, their models and the default writing guides in database tables | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Settings layout | One frame: page actions at the top, underlined tabs, sections, button colours; the AI Assistant group and brand list | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Settings layout | Overview with tiers, tier cards, and a full-window writing guide with Edit, Split and Preview | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Settings layout | Users, brands, keys and the security log as tables that fit a phone | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Settings layout | Browser check of every settings page, and the guides | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Settings layout | An optional brand logo, kept in the brand's record | [settings-layout](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-09-settings-layout) |
| Writing contracts | A strict request and reply schema for posts, articles and greetings, described once | [writing-contracts](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-10-writing-contracts) |
| Writing contracts | CardPress sends the request and refuses a save that does not fit; Greeting in the chat | [writing-contracts](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-10-writing-contracts) |
| Writing contracts | The writers save through their kind's tool (agent project) | [writing-contracts](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-10-writing-contracts) |
| Writing contracts | Docs and contract version 8 | [writing-contracts](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-10-writing-contracts) |
| Scored grading | The agents: weighted rubrics with a pass mark, card words in every reply, the person's tone first | [scored-grading](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-11-scored-grading) |
| Scored grading | Files: a PDF or a picture is put into the session for the agents to read | [scored-grading](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-11-scored-grading) |
| Scored grading | Scores: the scorecard under the reply, kept in a table, shown in the library and on the dashboard | [scored-grading](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-11-scored-grading) |
| Scored grading | What stays counted: cost, scores and published posts survive deletion | [scored-grading](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-11-scored-grading) |
| Scored grading | Docs: assistant, data model, user guide | [scored-grading](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-11-scored-grading) |
| Chat for everyone | The assistant acts as whoever is chatting: a vault and a key for each person | [chat-for-everyone](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-13-chat-for-everyone) |
| Chat for everyone | Editors and writers use the chat in their own brands | [chat-for-everyone](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-13-chat-for-everyone) |
| Chat for everyone | Each person's limit: $10 a month across brands without a budget | [chat-for-everyone](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-13-chat-for-everyone) |
| Seasonal designs | Christmas backgrounds, more New Year backgrounds, two ornaments and four palettes | [christmas-new-year](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-15-christmas-new-year) |
| Seasonal designs | Red, and red and white, Christmas backgrounds, four palettes and two ornaments | [christmas-red](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-16-christmas-red) |
| Own domains | Readers' address set apart from the assistant's | [readers-address](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes/2027-01-17-readers-address) |
