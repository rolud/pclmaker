# pclmaker — Development Specs

Self-hosted tool that keeps Spotify playlists filled with the latest podcast episodes. Each run empties a managed playlist and refills it from its shows.

Source of truth for architecture: **pclmaker — Architecture Decision Records** (https://claude.ai/artifact/QG4bJALLAzwB4grKvhHRuh). If a spec and an ADR disagree, the ADR wins.

Roadmap and review doc: **pclmaker — Roadmap & Development Specs** (https://claude.ai/artifact/3RyeFG3uYLLZq71NXTAiCm).

## Files

| File | Milestone | Release |
| --- | --- | --- |
| `M0-repo-foundation.md` | M0 — Repo foundation | v1 |
| `M1-spotify-client-and-login.md` | M1 — Spotify client and login | v1 |
| `M2-sync-engine-and-cli.md` | M2 — Sync engine and CLI | v1 |
| `M3-server-api-password-scheduler.md` | M3 — Server: API, password, scheduler | v1 |
| `M4-minimal-ui.md` | M4 — Minimal UI | v1 |
| `M5-hardening-and-docs.md` | M5 — Hardening and docs (v1.0.0) | v1 |
| `M6-ui-enhancement.md` | M6 — UI enhancement | after v1 (outline) |
| `M7-docker-and-release.md` | M7 — Docker and public release | after v1 (outline) |
| `decisions.md` | Spec-level decisions taken during review | — |

## Order and dependencies

M0 → M1 → M2 → M3 → M4 → M5 → **gate: v1.0.0 tagged** → M6 → M7

Each milestone depends on the one before it. M1 includes the riskiest check: show search and show episodes must work for a Spotify Development Mode app before any sync code is written.

## Guiding principles

- **Logic before UI.** Every feature works from the CLI or API before it gets a screen.
- **Stateless sync.** Each run rebuilds the playlist from scratch; the database stores configuration only.
- **One instance, one Spotify account, one Spotify app**, owned by the self-hoster.
- **Run from the repo first.** `pnpm` scripts are the supported entry point until M7.
- **Small, shippable slices.** Each milestone ends in something you can run and demo.

## How each spec is structured

Goal · Depends on · Scope · Out of scope · Acceptance criteria (checkboxes) · Tests.

A milestone is done when every acceptance box is ticked, its tests pass in CI, and lint and typecheck are green.

## Environment variables (complete v1 list)

| Variable | Purpose | Default / example |
| --- | --- | --- |
| `SPOTIFY_CLIENT_ID` | Your own Spotify app | — |
| `SPOTIFY_CLIENT_SECRET` | Your own Spotify app | — |
| `SPOTIFY_REDIRECT_URI` | OAuth callback | `http://127.0.0.1:3000/api/auth/callback` |
| `SYNC_CRON` | Global sync schedule | `0 6 * * *` |
| `TZ` | Timezone for cron and release dates | `Europe/Rome` |
| `APP_PASSWORD` | UI password | — (required) |
| `SESSION_SECRET` | Signs the session cookie | — (required, long random string) |
| `DEFAULT_LOOKBACK_DAYS` | Fallback "last X days" | `7` |
| `DEFAULT_MAX_EPISODES_PER_SHOW` | Fallback per-show episode cap | `1` |
| `PORT` | HTTP port | `3000` |
| `DATA_DIR` | SQLite file and logs | `./data` |

Moving these values to a settings page is planned for later, with its own ADR.
