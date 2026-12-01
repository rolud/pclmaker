# Spec-level decisions (review of 1 Dec 2026)

Decisions taken while reviewing the specs. They're not in the ADR doc yet. Copy any that deserve an ADR.

| Topic | Decision | Where |
| --- | --- | --- |
| Partial sync failure | Skip only the failing show; rebuild the playlist from the rest; record a warning on the run | M2 |
| Global lookback default | `DEFAULT_LOOKBACK_DAYS` stays in `.env` (default 7); a settings page comes later with its own ADR | M0, M2 |
| Episode cap | Max episodes per show, default 1 (`DEFAULT_MAX_EPISODES_PER_SHOW`), with a per-playlist override | M0, M2, M3, M4 |
| Run history retention | 90 days of `sync_runs`, pruned by the cron | M5 |
| New playlists | Created as private | M2, M3 |
| Logging | pino to stdout plus a rotating file in `DATA_DIR/logs/` (daily, 14 files kept) | M3 |
| Playwright smoke test | Required for M4, runs in CI | M4 |
| Followed shows (`user-library-read`) | Added in M6, not v1; the ADR scope list changes then | M6 |

Nothing is open.
