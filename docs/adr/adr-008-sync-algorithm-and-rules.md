# ADR-008: Sync algorithm and rules

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

A podcast playlist should always reflect recent episodes. Tracking listening status would need an extra Spotify scope (ADR-006).

## Decision

Each run rebuilds the playlist from scratch (empty and refill), regardless of listening status.

- **Window:** episodes released in the last X days. X is set per playlist, falling back to a global default.
- **Date granularity:** `release_date` is a calendar date, so the window counts whole days in the server's timezone.
- **Show order:** the order shows were added, manually reorderable.
- **Order within a show:** newest first.
- **Cap per show:** optional max N episodes per show, to stop daily shows flooding the playlist.
- **Target playlist:** a new playlist, or an existing one picked by the user after an overwrite warning.
- **Write pattern:** replace the first 100 items in one call, then append in batches of 100. Respect the 10,000-item playlist limit.
- **Filtering:** episodes only (no audiobooks); skip episodes unavailable in the user's market.
- **Edge cases:** a show with no episodes in the window contributes nothing. A playlist deleted on Spotify marks the sync as broken; it is never silently recreated.

## Consequences

Simple, idempotent and easy to test in `core`. Manual edits to a synced playlist are overwritten on the next run. Playlist "added at" dates reset every run.
