# M1 — Spotify client and login

**Goal:** log in once via loopback and call every Spotify endpoint pclmaker needs from the CLI, with automatic token refresh.

**Depends on:** M0.

## Scope

1. **Schema:** `spotify_account` table (single row, `id = 1`): `spotify_user_id`, `display_name`, `access_token`, `refresh_token`, `expires_at`, `scopes`, `updated_at`. Tokens stored in plaintext (ADR). The DB file is created with `0600` permissions.
2. **OAuth (Authorization Code):** scopes `playlist-read-private`, `playlist-modify-private`, `playlist-modify-public`. Random `state`, verified on callback.
3. **Two login paths:**
   - `pnpm cli login` starts a temporary listener on `127.0.0.1:${PORT}`, prints the authorize URL, stores tokens, exits. Redirect URI: `http://127.0.0.1:${PORT}/api/auth/callback`.
   - `GET /api/auth/login` and `GET /api/auth/callback` on the server, for HTTPS reverse-proxy setups (wired in M3). Redirect URI: `${BASE_URL}/api/auth/callback`.
   - There is no `SPOTIFY_REDIRECT_URI` (ADR-005, ADR-013). Never use `localhost`; always `127.0.0.1`.
4. **`SpotifyClient`** (own `fetch` wrapper in `packages/spotify`, ADR-003/010; no third-party SDKs):
   - Refreshes the access token when it expires within 60 s, and persists rotated refresh tokens.
   - On 429, waits for `Retry-After` and retries (max 3).
   - On 5xx, retries with backoff (max 3).
   - Generic paginator for `next` URLs.
   - Typed responses validated with zod (only the fields we use).
5. **Endpoints wrapped:** `GET /me`, `GET /search?type=show`, `GET /shows/{id}`, `GET /shows/{id}/episodes`, `GET /me/playlists`, `GET /playlists/{id}`, `POST /me/playlists` (create), `PUT /playlists/{id}/items`, `POST /playlists/{id}/items`.
6. **CLI commands:** `login`, `whoami`, `search-shows <query>`, `episodes <showId> --days N`, `playlists`.

## Out of scope

Sync logic; the HTTP API beyond the callback route.

## Acceptance criteria

- [ ] `pnpm cli login` completes on a fresh Development Mode app with redirect `http://127.0.0.1:<port>/api/auth/callback`.
- [ ] `pnpm cli whoami` works after the access token has expired (refresh proven).
- [ ] `search-shows` returns shows only, never audiobooks.
- [ ] `episodes` returns episodes newest first and stops paging once past the lookback window.
- [ ] `playlists` lists only playlists owned by the logged-in user.
- [ ] **Day-one check:** show search and show episodes both work in Development Mode. If either fails, stop and revisit the ADRs.

## Tests

`SpotifyClient` against msw handlers in `packages/spotify/test/` (ADR-015): refresh, 429 with `Retry-After`, 5xx retry, pagination. Zod schema fixtures shaped like real responses, with fake IDs (never real Spotify IDs).

Note: only the three ADR-006 scopes are requested. The `user-library-read` scope (pick from followed shows) is out of scope until a new ADR adds it.
