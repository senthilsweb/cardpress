# Configuration

Settings come from environment variables, with a few command-line flags. With Docker Compose, put them in `.env` (see `.env.example`); every line is passed into the container.

## Server

| Variable | Flag | Default | What it does |
|---|---|---|---|
| `ADDR` / `PORT` | `-addr` | `127.0.0.1:8080` | Listen address. `PORT` alone sets the port on loopback |
| `BASE_PATH` | `-base` | `/` | URL prefix the app is served under. Must match the web build |
| `CARDPRESS_DB_URL` | `-db` | `file:./data/cardpress.db` | SQLite file, `libsql://...` for Turso, or `http://127.0.0.1:<port>` for a libSQL server on this machine ([file size limit](deployment.md#large-files-on-libsql)) |
| `CARDPRESS_DB_TOKEN` | | | Auth token for a hosted libSQL database |
| `CARDPRESS_SERVE_WEB` | `-serve-web` | `true` | Serve the embedded web app. Turn off for an API-only server |
| `CARDPRESS_MCP` | `-mcp` | `true` | Serve the MCP endpoint at `/mcp` |

## Access

| Variable | What it does |
|---|---|
| `CARDPRESS_API_TOKEN` | Bearer token for `/api/v1` and `/mcp` (at least 16 characters). Required unless the server is on loopback or `CARDPRESS_INSECURE` is set |
| `CARDPRESS_INSECURE` | Allow a non-loopback address without a token, when something else protects it |
| `CARDPRESS_ALLOWED_HOSTS` | Extra host names accepted when there is no token (otherwise only `localhost` names) |
| `CARDPRESS_CORS_ORIGINS` | Browser origins allowed when the web app is hosted separately |

## Accounts

| Variable | What it does |
|---|---|
| `CARDPRESS_DEFAULT_ROLE` | The role of a person who signs up: `editor` (default) or `writer` |
| `CARDPRESS_MEDIA_BRAND_MB` | How many MB of files each brand's media library may hold. Default `200` |
| `CARDPRESS_SIGNUP` | `closed` stops self sign-up once the first account exists (admins add people). Default `open` |
| `CARDPRESS_SESSION_IDLE` | A sign-in ends after this long without use (`5m` to `24h`). Default `20m` |
| `CARDPRESS_SESSION_CACHE` | `on` (default) keeps a signed-in person and their role in memory for up to 30 seconds, so each request does not read them; a change made in the app takes effect at once. `off` when more than one server uses the database |
| `CARDPRESS_SESSION_MAX` | A sign-in ends after this long however much it is used (`15m` to `720h`). Default `12h` |
| `CARDPRESS_CLIENT_IP_HEADER` | Behind a proxy, the header it sets with the visitor's address, used to count failed sign-ins (Fly: `Fly-Client-IP`). Set it only when a proxy always overwrites that header |
| `CARDPRESS_ADMIN_EMAIL` | If set, only this email can create the first (admin) account. Set it on a server reachable from the internet |

Sign-up, the default role and the session times are starting values: an admin can change them under **Settings, Security**, and what is saved there wins. See [Accounts and roles](accounts.md). API keys are made in the app (Settings, API keys), not in the environment.

## Public pages

| Variable | What it does |
|---|---|
| `CARDPRESS_PUBLIC_URL` | The address readers use, with no path (`https://example.com`). It is written into the canonical link, the social preview tags and the sitemap. Without it the request's own host is used, which is fine for a trial and wrong behind a proxy |
| `CARDPRESS_SITE_NAME` | The name shown on the public pages and in previews. Empty uses the brand's display name |

See [Public pages](public-pages.md).

## Stored credentials

| Variable | What it does |
|---|---|
| `CARDPRESS_SECRET_KEY` | Encrypts the social credentials saved in the app (at least 32 characters, for example `openssl rand -hex 32`). Required with a hosted database or a non-loopback address. On a local single-user setup a key file is created next to the database |

Credentials can also come from environment variables instead of the app; see [Social accounts](social-settings.md).

## Assistant

| Variable | Default | What it does |
|---|---|---|
| `CARDPRESS_AGENT` | `off` | `off` or `cma` ([Claude Managed Agent](cma-agent.md)) |
| `CARDPRESS_AGENT_MANIFEST` | | The agent manifest: a file, an https address or the JSON |
| `CARDPRESS_AGENT_URL` | `CARDPRESS_PUBLIC_URL` | The address the agents reach this server at, with no path. It must match the manifest's MCP address |
| `CARDPRESS_AGENT_BUDGET_CENTS` | `200` | Spend cap per conversation, in US cents; `0` = none |
| `CARDPRESS_AGENT_MONTH_CENTS` | | Spend cap for every brand together in a calendar month, in US cents. A saved amount under Settings → AI Assistant → Overview replaces it |
| `CARDPRESS_AGENT_USER_MONTH_CENTS` | `1000` | Spend cap for each person in a calendar month, in US cents, across their brands without a budget; `0` for none. A saved amount under Settings → AI Assistant → Overview replaces it |
| `CARDPRESS_AGENT_TIMEOUT` | `12m` | Longest wait for one reply (10s to 30m) |
| `ANTHROPIC_API_KEY` | | Used to reach the agents |
| `ANTHROPIC_WORKSPACE_ID` | | For a key that covers several workspaces |

See [Claude Managed Agent](cma-agent.md).

## Publishing

| Variable | Default | What it does |
|---|---|---|
| `CARDPRESS_MISSED_GRACE` | `15m` | How late a scheduled post may still go out (1m to 24h) |
| `CARDPRESS_LINKEDIN_VERSION` | built in | The `LinkedIn-Version` header |
| `CARDPRESS_VIDEO_MAX_MB` | `500` | The largest video a post may carry (1 to 500) |
| `OTEL_*`, `ARIZE_PROJECT_NAME` | off | Traces, metrics and logs over OTLP. See [Telemetry](telemetry.md) |
| `CARDPRESS_LINKEDIN_API_BASE` | LinkedIn | API address; for tests and proxies only. Must be https (http only for localhost) |

## Docker Compose only

| Variable | Default | What it does |
|---|---|---|
| `CARDPRESS_BIND` | `127.0.0.1` | Where the port is published |
| `CARDPRESS_PORT` | `8080` | Published port |
| `CARDPRESS_IMAGE_TAG` | `latest` | Image tag to run |

## Subcommands

| Command | What it does |
|---|---|
| `cardpress` | Run the server |
| `cardpress mcp` | Serve MCP over stdio for an agent on this machine; see [MCP](mcp.md) |
| `cardpress user reset-password <email>` | Set a new random password for a person and sign them out everywhere; see [Accounts and roles](accounts.md) |
| `cardpress healthcheck` | Exit 0 if the local server is up (used by the container health check) |
| `cardpress -version` | Print the version |
