# Spec-level decisions (review of 1 Dec 2026)

Decisions taken while reviewing the specs. They're not in the ADR doc yet. Copy any that deserve an ADR.

Precedence: `docs/adr/` > this file > milestone specs.

| Topic | Decision | Where |
| --- | --- | --- |
| Partial sync failure | Skip only the failing show; rebuild the playlist from the rest; record a warning on the run | M2 |
| Global lookback default | `DEFAULT_LOOKBACK_DAYS` stays in `.env` (default 7); a settings page is out of scope until a new ADR | M0, M2 |
| Episode cap | Max episodes per show, default 1 (`DEFAULT_MAX_EPISODES_PER_SHOW`), with a per-playlist override | M0, M2, M3, M4 |
| Run history retention | 90 days of `sync_runs`, pruned by the cron (the retention rule ADR-011 asks for) | M5 |
| New playlists | Created as private | M2, M3 |
| Logging | pino to stdout plus a rotating file in `DATA_DIR/logs/` (daily, 14 files kept) | M3 |
| Playwright smoke test | Required for M4, runs in CI | M4 |
| Followed shows (`user-library-read`) | Out of scope: ADR-006 stands (three playlist scopes only) until a new ADR adds the scope | M6 |

## Alignment with the ADRs (1 Dec 2026)

| Topic | Resolution |
| --- | --- |
| Package layout | ADR-003: `packages/core`, `packages/spotify`, `apps/server`, `apps/web`. No `shared` package; HTTP zod schemas in `apps/server/src/api/schemas.ts`; `web` imports types only from `server`. |
| Scheduler | ADR-009: node-cron plus our own in-process lock shared by cron and "sync now". Next run computed from `SYNC_CRON`. |
| Redirect URI | ADR-005/013: no `SPOTIFY_REDIRECT_URI`. Server: `${BASE_URL}/api/auth/callback`. CLI: `http://127.0.0.1:${PORT}/api/auth/callback`. |
| Spotify client tests | ADR-015: msw handlers in `packages/spotify/test/`. |

Nothing is open.
