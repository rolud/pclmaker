# M4 — Minimal UI

**Goal:** a plain, functional React UI inside the same app that covers every v1 feature, so the whole flow can be tested without the CLI.

**Depends on:** M3.

## Scope

1. **Stack:** React + Vite, React Router, TanStack Query, `hc` typed client. Unstyled or near-default styling; no design work.
2. **Global 401 handling:** any 401 redirects to `/login`.
3. **Screens:**
   - `/login`: password field.
   - `/` (Playlists): Spotify connection status with a "Connect Spotify" button; list of managed playlists with show count, lookback days, last sync time, status and error; "Sync now"; next scheduled run.
   - `/playlists/new`: create new (name, lookback days) or pick an existing owned playlist. Picking a non-empty one shows the item count and requires an explicit "Overwrite on every sync" checkbox.
   - `/playlists/:id`: show search with add buttons; ordered show list with up/down buttons and remove; lookback days and episodes per show (blank = global default); enabled toggle; recent runs table; stop managing.
4. **Feedback:** loading and error states on every mutation; disable "Sync now" while a run is active.

## Out of scope

Drag-and-drop, styling, responsive layout, dark mode.

## Acceptance criteria

- [ ] From a fresh instance: log in, connect Spotify, create a playlist, add 3 shows, reorder, sync, and see the result in the Spotify app — without touching the CLI.
- [ ] The overwrite checkbox is required for non-empty existing playlists.
- [ ] Errors and skipped-show warnings from a sync are visible on the playlist.
- [ ] The Playwright smoke test passes in CI.

## Tests

**Required:** a Playwright smoke test against a server with a fake Spotify client, covering the full acceptance flow above, run in CI on every PR.
