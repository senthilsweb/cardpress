# Architecture

One Go process serves the web app, the JSON API, the MCP endpoint and the scheduler, and keeps everything in one database.

```mermaid
flowchart LR
  B[Browser<br/>Astro + React] -->|/api/v1| API
  M[Outside agent] -->|MCP /mcp| MCP
  subgraph Go[Go server]
    API[api] --> SVC[service]
    MCP[mcpserver] --> SVC
    SVC --> ST[(store<br/>SQLite / Turso)]
    SVC --> SRC[source<br/>safe fetch]
    SVC --> AG[agent.Client]
    SCH[scheduler] --> SVC
  end
  AG --> NONE[no assistant]
  AG --> CMA[Claude Managed Agent]
  SVC --> LI[LinkedIn API]
  SRC --> WEB[(public web pages)]
```

## What runs where

- **In the browser**: the card is drawn and exported (PNG, zip) here, using SVG. The server never renders a card, except that a publish job stores the PNG the browser made.
- **In the Go server**: all saved state, the encrypted credentials, publishing, the scheduler, the chat and the MCP tools.
- **Outside**: LinkedIn (publishing), public web pages (fetched for the assistant), and optionally Anthropic (the managed agent).

## Data

Profiles (brands), designs, preferences, drafts and their versions, credentials, publish jobs and attempts, conversations, accounts (users, roles, sessions, API keys) and the MCP audit log are in one database. Drafts, designs, jobs, conversations and credentials are keyed by brand; a brand belongs to the person who made it. The schema is built by numbered migrations at start (`0001` to `0039`); see [Data model](data-model.md). Credentials are encrypted with a key from `CARDPRESS_SECRET_KEY` or a key file; the API only ever returns the last four characters of a secret.

## The assistant

```mermaid
sequenceDiagram
  participant U as You
  participant C as Chat service
  participant A as Managed agents
  participant M as MCP server
  U->>C: message, links, files, Post / Article / Greeting
  C->>C: fetch and extract (SSRF guard), create the drafts
  C->>A: message + sources (as data)
  A->>M: read and save drafts, change card words, offer options
  A->>M: report_reply (the short answer)
  C-->>U: progress, the answer, what changed, the score
  U->>C: save as version, or undo
  Note over U,C: the agents can write drafts. Nothing is published
```

With the managed agent, one session lives per conversation. The agents act as the person who is chatting, through that person's key, and save with the [MCP](mcp.md) tools; each kind of writing is held to its schema. An outside agent can instead leave a proposal with `propose_content`, which you approve, edit or reject. See [Claude Managed Agent](cma-agent.md).

## Publishing

```mermaid
stateDiagram-v2
  [*] --> Scheduled
  [*] --> Publishing: publish now
  Scheduled --> Publishing: time reached
  Scheduled --> Missed: late past the grace window
  Scheduled --> Cancelled: you cancel
  Publishing --> Published
  Publishing --> Failed: known not posted
  Publishing --> CheckLinkedIn: outcome unknown
  Missed --> Publishing: you decide
  Failed --> Publishing: you press Publish again
  CheckLinkedIn --> Publishing: you press Publish anyway
```

The scheduler is not a library: it is a loop in the Go server that wakes every 20 seconds, claims each due job with one atomic database update, and publishes it. The server has to be running at the scheduled time. A post later than the grace window is marked Missed and waits for you, and a publish with an unknown outcome is flagged Check LinkedIn. See [Publishing](publishing.md).

## Security model

- **Accounts first.** Once an account exists, every route needs a sign-in, an API key or the machine token; the server answers for another person's item as if it were not there. Roles (admin, editor, writer) decide what a person may do. Passwords, sessions and API keys are stored only as hashes. See [Accounts and roles](accounts.md).
- Loopback by default. A non-loopback address needs `CARDPRESS_API_TOKEN` (or an explicit opt-out).
- Without a token, only `localhost` host names are accepted and cross-site browser requests that change data are refused.
- Every address the server fetches is checked after DNS resolution and on each redirect.
- The MCP server gets narrow tools (it can write drafts, but not publish or read credentials), and every call is recorded with redacted arguments. Over HTTP it needs an API key (which stays inside its person's brands) or the machine token.
- Public pages are rendered by the server from approved items only, with a content security policy and no scripts.
- The agents reach your work only through those MCP tools, and read the files you attach in their session. Their other tools are set in the agent repository.

## Decisions

Each piece of work has a proposal in [`openspec/changes`](https://github.com/senthilsweb/cardpress/tree/main/openspec/changes) and a record in the [AI-DLC record](ai-dlc/README.md).
