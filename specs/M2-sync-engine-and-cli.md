# M2 — Sync engine and CLI

**Goal:** configure playlists from the CLI and run a sync that empties and refills each one with the latest episodes of its shows, in show order.

**Depends on:** M1.

## Scope

1. **Schema:**
   - `playlists`: `id`, `spotify_playlist_id` (unique), `name`, `lookback_days` (nullable = use global), `max_episodes_per_show` (nullable = use global), `enabled`, `created_by_tool`, `last_synced_at`, `last_sync_status`, `last_sync_error`, `created_at`.
   - `playlist_shows`: `playlist_id` (FK, cascade), `spotify_show_id`, `position`, `name`, `publisher`, `image_url`, `added_at`; PK (`playlist_id`, `spotify_show_id`).
   - `sync_runs`: `id`, `playlist_id`, `trigger` (`cron` | `manual`), `started_at`, `finished_at`, `status`, `episodes_count`, `error`.
2. **Global fallbacks:** `DEFAULT_LOOKBACK_DAYS` in `.env` (default 7), used when `lookback_days` is null; `DEFAULT_MAX_EPISODES_PER_SHOW` in `.env` (default 1), used when `max_episodes_per_show` is null.
3. **Pure core** `buildEpisodeList(shows, episodesByShow, { lookbackDays, maxPerShow }, now)` in `packages/core` (ADR-003): no I/O, no clock reads (`now` is injected), returns ordered episode URIs. Shows in `position` order; for each show, episodes released on or after `now − lookbackDays`, newest first, keeping at most `maxPerShow` of them.
4. **Runner** `syncPlaylist(id)` and `syncAll()` in `apps/server/src/runner`, using the `packages/spotify` client:
   - Fetch episodes per show (paginate until past the window). Episodes only; skip episodes unavailable in the user's market (ADR-008).
   - Respect the 10,000-item playlist limit (ADR-008).
   - A playlist deleted on Spotify marks the sync as broken; it is never recreated (ADR-008).
   - `PUT /playlists/{id}/items` with the first 100 URIs (an empty list clears it), then `POST` the rest in chunks of 100.
   - If a show's episodes fail to load, skip only that show, rebuild the playlist from the remaining shows, and record a warning on the run naming the skipped show.
   - One playlist failing never stops the others.
   - A process-wide in-process lock prevents two syncs from overlapping. The same lock is shared by the cron and "sync now" (ADR-009).
5. **Repository layer** for playlists and shows: create (as a private Spotify playlist), attach existing, add show, remove show, reorder (rewrite positions in one transaction), set lookback, set episode cap, enable/disable, delete (DB only, never deletes on Spotify).
6. **CLI commands:** `playlist create <name>`, `playlist attach <spotifyId> [--force]`, `playlist list`, `show add <playlistId> <showId>`, `show remove`, `show move <playlistId> <showId> <position>`, `playlist set-days <id> <n>`, `playlist set-cap <id> <n>`, `sync [playlistId]`, `runs [playlistId]`.
7. **Overwrite guard:** `attach` reads the playlist's item count and refuses without `--force` when it is above 0. Only owned playlists can be attached.

### Sync algorithm

```
for each enabled playlist:
  days = playlist.lookback_days ?? DEFAULT_LOOKBACK_DAYS
  cap  = playlist.max_episodes_per_show ?? DEFAULT_MAX_EPISODES_PER_SHOW
  for each show ORDER BY position:
    try: episodes[show] = fetch episodes until release_date < now - days
    catch: warnings += show; continue
  uris = buildEpisodeList(shows, episodes, { days, cap }, now)
  PUT  /playlists/{id}/items  first 100   // replaces everything
  POST /playlists/{id}/items  rest, 100 at a time
  write sync_runs row (status, episodes_count, warnings/error)
```

## Out of scope

Scheduler, HTTP API, UI.

## Acceptance criteria

- [ ] A playlist with 3 shows and 7 days rebuilds on Spotify in show order, newest first per show, taking at most the per-show cap from each show (default 1).
- [ ] Running `sync` twice gives the same playlist (idempotent).
- [ ] A playlist whose shows published nothing in the window ends up empty, not stale.
- [ ] More than 100 episodes are all added.
- [ ] A broken show ID is skipped with a warning; the playlist is rebuilt from its other shows, and other playlists still sync.
- [ ] Every run writes a `sync_runs` row.

## Tests

`buildEpisodeList` table tests: ordering, window edges, per-show cap (0, 1, many), date-only release dates, empty shows. Runner tests with a fake `SpotifyClient`: chunking at 100/101/250, a failing show, lock.
