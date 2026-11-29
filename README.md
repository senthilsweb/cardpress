# CardPress

> Open-source, self-hosted agentic AI for social media authoring and management: design branded cards, draft posts with an assistant, preview them, then publish or schedule. One Go binary with the web app embedded.

![CardPress: ask for a greeting in the chat, read its scorecard, pick a headline, then the library, the dashboard and the assistant's settings](docs/media/cardpress-demo.gif)

[Watch in full quality](docs/media/cardpress-demo.mp4)

**Docs: [senthilsweb.com/cardpress](https://www.senthilsweb.com/cardpress/)**

## Status

| Area | State |
|---|---|
| Card designer, post composer, full preview, exports | Built and tested |
| Encrypted credentials, scheduler | Built and tested |
| LinkedIn publishing: a post with its card | Built. A real post from a live server has succeeded |
| LinkedIn publishing: your own image, several images, a PDF, a video | Tested against a local fake of LinkedIn's API, **not yet against a real account**. Treat the first real post of each as a trial. See [Publishing](docs/publishing.md) |
| X, Instagram and Facebook | Card sizes and feed previews. Publishing is not built (X and Instagram credentials can be stored) |
| Assistant | [Claude Managed Agents](docs/cma-agent.md) write posts and articles from your sources; optional, off until set up |
| MCP server | Built and tested |
| Telemetry (traces, metrics, logs over OTLP) | Built and tested against a fake receiver. See [Telemetry](docs/telemetry.md) |

## What it does

- **Brands**: keep several brands in one install, each with its own look, drafts, queue and accounts.
- **Cards**: a brand profile with 33 colour sets, 7 layouts, 25 backgrounds drawn in code, and 10 sizes for LinkedIn, X, Instagram and Facebook. Export a PNG, copy it, or download every size as a zip.
- **Posts**: a rich-text editor with hashtags and alt text, and a full preview of the LinkedIn feed.
- **Attachments**: send the card, or in its place your own image, up to 10 images, a PDF, or a video from a public `https` address (not uploaded or stored). Feed previews follow what each network accepts.
- **Assistant**: say what to write, or give it a file or a link, and it writes the post, article or greeting into a draft. You pick from its options, then save or undo. It cannot publish.
- **Publish**: post to LinkedIn now or at a chosen time, with a queue, per-post status and no automatic retries. A person confirms every post.
- **Accounts**: admin, editor and writer roles, a workspace for each person, approval before publishing, and a history of every item.
- **Public pages**: approved articles and posts as server-rendered pages that social networks can preview.
- **MCP**: an outside agent, with an API key of your own, can read and write your drafts and the words on their cards, and propose content. It cannot publish. Every call is audited.

Everything you save lives on your server (SQLite, or Turso); nothing is kept in the browser. Credentials are encrypted.

## Run it

```bash
# One binary (needs Go 1.26+ and Node 22+ to build)
make build
./bin/cardpress                 # http://localhost:8080  (the editor is at /studio/)

# Docker Compose on your own machine (SQLite in a volume, settings from .env)
cp .env.example .env
docker compose up -d

# Fly.io (one always-on machine; SQLite on a volume or Turso)
scripts/deploy-fly.sh up --app my-cardpress

# Development (Go API on :8080, Astro with hot reload)
cd web && npm install && cd ..
make dev
```

See [Deploy to Fly.io](docs/fly.md). It listens on loopback only and refuses to expose the API without `CARDPRESS_API_TOKEN`. To use a real model for the assistant, see [Claude Managed Agent](docs/cma-agent.md).

## Documentation

The docs are in [`docs/`](docs/index.md) and published as a site (MkDocs Material, built by `.github/workflows/docs.yml`). Start with [Getting Started](docs/getting-started.md), or see [Configuration](docs/configuration.md), [Deployment](docs/deployment.md), [Architecture](docs/architecture.md) and the [Code Tour](docs/code-tour.md). To preview the site locally:

```bash
pip install "mkdocs-material==9.*" "mkdocs<2"
mkdocs serve
```

## Stack

Astro (static) with a React island, shadcn/ui on Tailwind CSS v4, a Go server with the built site embedded, SQLite or Turso/libSQL, and self-hosted fonts. Details are in the [Architecture](docs/architecture.md).

## Contributing

`make test` runs the Go tests, the web type check and the unit tests; CI also runs `go vet` and the race detector. Work is proposed in [`openspec/changes`](openspec/changes) and recorded in the [AI-DLC record](docs/ai-dlc/README.md).

## Licence

MIT
