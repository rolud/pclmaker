# pclmaker — Architecture Decision Records

ADRs in Nygard format (Context, Decision, Consequences). To change a decision, add a new ADR that supersedes the old one and update both statuses.

## Context

pclmaker is a self-hosted tool that keeps Spotify podcast playlists filled with the latest episodes of chosen shows. A user signs in with Spotify, creates a playlist (or picks an existing one), selects shows, and a scheduled sync keeps the playlist current. It is a side project, planned to be open-sourced.

Spotify constraints shape every decision below:

- **Development Mode only.** A Spotify app in Development Mode serves a handful of allow-listed users (5) and its owner needs Premium. Extended Quota is out of reach for a side project, so a public hosted service is not viable.
- **Redirect URIs.** Spotify accepts only HTTPS redirect URIs, except loopback IP literals (`http://127.0.0.1`, `http://[::1]`). `localhost` is rejected.
- **API changes.** Adding items to a playlist moved from `/playlists/{id}/tracks` to `/playlists/{id}/items`; older SDKs may still call the removed path.
- **Shared quota.** Rate limits apply per developer app, so the sync must batch calls and back off on 429.

Build order: sync logic first, exercised through a minimal UI; the UI is enhanced later on the same app.

## Index

| # | Decision | Status |
| --- | --- | --- |
| [ADR-001](adr-001-self-hosted-bring-your-own-spotify-app.md) | Self-hosted, bring your own Spotify app | Accepted |
| [ADR-002](adr-002-stack-node-26-lts-typescript-hono-react-vite.md) | Stack: Node 26 LTS + TypeScript, Hono, React (Vite) | Accepted |
| [ADR-003](adr-003-monorepo-layout.md) | Monorepo layout | Accepted |
| [ADR-004](adr-004-one-spotify-account-per-instance.md) | One Spotify account per instance | Accepted |
| [ADR-005](adr-005-oauth-redirect-strategy.md) | OAuth redirect strategy | Accepted |
| [ADR-006](adr-006-spotify-scopes.md) | Spotify scopes | Accepted |
| [ADR-007](adr-007-persistence-and-token-storage.md) | Persistence and token storage | Accepted |
| [ADR-008](adr-008-sync-algorithm-and-rules.md) | Sync algorithm and rules | Accepted |
| [ADR-009](adr-009-scheduler.md) | Scheduler | Accepted |
| [ADR-010](adr-010-spotify-client-rate-limits-and-token-refresh.md) | Spotify client, rate limits and token refresh | Accepted |
| [ADR-011](adr-011-sync-history-and-logging.md) | Sync history and logging | Accepted |
| [ADR-012](adr-012-ui-access-protection.md) | UI access protection | Accepted |
| [ADR-013](adr-013-configuration.md) | Configuration | Accepted |
| [ADR-014](adr-014-minimal-ui-first-same-app.md) | Minimal UI first, same app | Accepted |
| [ADR-015](adr-015-testing-strategy.md) | Testing strategy | Accepted |
| [ADR-016](adr-016-tooling-and-ci.md) | Tooling and CI | Accepted |
| [ADR-017](adr-017-distribution.md) | Distribution | Accepted |
| [ADR-018](adr-018-license.md) | License | Accepted |

## Out of scope for v1

- Removing finished episodes (needs `user-read-playback-position`)
- Multiple Spotify accounts per instance
- Per-playlist sync schedules
- Token encryption at rest
- Docker image (follows v1)
- Styled UI (follows the minimal UI)

## Sources

- [Spotify — Redirect URIs](https://developer.spotify.com/documentation/web-api/concepts/redirect_uri)
- [Spotify — Increasing the security requirements for integrating with Spotify (Feb 2025)](https://developer.spotify.com/blog/2025-02-12-increasing-the-security-requirements-for-integrating-with-spotify)
