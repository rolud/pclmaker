# M3 — Server: API, password, scheduler

**Goal:** one Node process (Hono) that exposes the M2 features over a typed, password-protected JSON API and runs the global cron.

**Depends on:** M2.

## Scope

1. **App password:** `POST /api/login` compares `APP_PASSWORD` with `crypto.timingSafeEqual` and sets a signed cookie (Hono `setSignedCookie`, `SESSION_SECRET`, 30 days, `HttpOnly`, `SameSite=Lax`, `Secure` only behind HTTPS). `POST /api/logout` clears it. In-memory rate limit: 5 attempts per minute per IP.
2. **Auth middleware** on `/api/*`; only `/api/login` and `/api/health` are public.
3. **Spotify routes:** `GET /api/auth/login`, `GET /api/auth/callback` (redirect URI `${BASE_URL}/api/auth/callback`, ADR-005), `GET /api/me` (connection status), `POST /api/auth/disconnect`.
4. **Resource routes** (zod schemas in `apps/server/src/api/schemas.ts`):

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/shows/search?q=` | Search shows |
| GET | `/api/spotify-playlists` | Owned playlists with item counts |
| GET | `/api/playlists` | Managed playlists with status |
| POST | `/api/playlists` | Create a new private playlist on Spotify, or attach existing (`confirmOverwrite` required when not empty) |
| PATCH | `/api/playlists/:id` | Lookback days, episodes per show, enabled |
| DELETE | `/api/playlists/:id` | Stop managing (Spotify playlist untouched) |
| POST | `/api/playlists/:id/shows` | Add show |
| DELETE | `/api/playlists/:id/shows/:showId` | Remove show |
| PUT | `/api/playlists/:id/shows/order` | Full ordered list of show IDs |
| POST | `/api/playlists/:id/sync` | Sync now |
| GET | `/api/playlists/:id/runs` | Last 20 runs |

5. **Scheduler (ADR-009):** node-cron with `SYNC_CRON` and `TZ`, calling `syncAll()`. Overlap is prevented by our own in-process lock, shared by cron and "sync now". The next run time on `/api/health` is computed from `SYNC_CRON`.
6. **Typed client:** export the Hono app type so the web app uses `hc` with end-to-end types. `web` imports **types only** from `server` (the app type and `z.infer` types), never runtime code.
7. **Static serving:** in production the server serves the built web app and falls back to `index.html` for client routes.
8. **Logging:** structured logs (pino) for each sync run and each Spotify error, written to stdout and to a log file at `DATA_DIR/logs/pclmaker.log`, rotated daily with the last 14 files kept (pino-roll). Tokens are never logged.

## Out of scope

UI screens.

## Acceptance criteria

- [ ] Every `/api/*` route except login and health returns 401 without the cookie.
- [ ] The 6th wrong password within a minute returns 429.
- [ ] Attaching a non-empty playlist without `confirmOverwrite` returns 409 with the item count.
- [ ] The cron fires at `SYNC_CRON` in `TZ` and never runs twice at once (manual + cron included).
- [ ] Login through an HTTPS reverse proxy (Caddy) works end to end.
- [ ] `pnpm build && pnpm start` serves API, UI and cron from one process.
- [ ] Log lines appear both on stdout and in `DATA_DIR/logs/`.

## Tests

Route tests with Hono's test client: auth, validation, 409 overwrite flow. Scheduler test with a fake clock.
