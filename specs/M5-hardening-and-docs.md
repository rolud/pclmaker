# M5 — Hardening and docs (v1.0.0)

**Goal:** a stranger can clone the repo, follow the README and have a working instance in under 30 minutes. Tagging `v1.0.0` closes this milestone.

**Depends on:** M4.

## Scope

1. **Edge cases:**
   - Revoked or expired refresh token: mark the account disconnected, skip syncs, show "Reconnect Spotify" in the UI.
   - Playlist deleted on Spotify or no longer owned: mark that playlist `error`, keep its config.
   - Show removed from Spotify: skip it, record a warning on the run.
   - Release dates with day or month precision: treat as the start of that period in `TZ`.
2. **Data hygiene:** prune `sync_runs` older than 90 days on each cron run.
3. **README:** what it does; Development Mode limits (Premium required, 5 users); creating the Spotify app; redirect URIs for both login paths (`${BASE_URL}/api/auth/callback` and `http://127.0.0.1:${PORT}/api/auth/callback`, never `localhost`); `.env` reference; running in dev and prod; keeping it running (systemd unit example); backups (`data/` folder, including logs); security note that the SQLite file holds a refresh token.
4. **Self-host guides:** loopback login on a headless box via SSH tunnel; HTTPS via Caddy reverse proxy.
5. **Repo hygiene:** `CHANGELOG.md`, issue templates, a short `CONTRIBUTING.md`.

## Out of scope

Docker, styling, new features.

## Acceptance criteria

- [ ] Someone other than you completes setup from the README alone.
- [ ] Revoking app access in Spotify account settings produces a clear reconnect prompt, not a crash loop.
- [ ] Instance runs unattended for 7 days with daily syncs and no manual fixes.
- [ ] `v1.0.0` tagged and released on GitHub.

## Tests

Runner tests for each edge case above; release-date parsing tests; pruning test.
