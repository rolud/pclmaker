# CLAUDE.md — pclmaker

## What this is

pclmaker is a self-hosted tool that keeps Spotify podcast playlists filled with the latest episodes of chosen shows.
A user signs in with their own Spotify app, picks or creates a playlist, selects shows, and a scheduled sync rebuilds it.

**Precedence:** `docs/adr/` > `specs/decisions.md` > milestone specs (`specs/M*.md`). If they disagree, follow the ADR and record the conflict under "Open questions" in `IMPLEMENTATION_PLAN.md`.

## Commands

Node 26 LTS (`.nvmrc`), pnpm pinned in `package.json`.

| Task | Command |
| --- | --- |
| Install | `pnpm install` |
| Dev (API :3000 + Vite :5173, `/api` proxied) | `pnpm dev` |
| Build / start (one process, API + built UI) | `pnpm build` / `pnpm start` |
| CLI | `pnpm cli <cmd>` |
| New migration / apply migrations | `pnpm db:generate` / `pnpm db:migrate` |
| Lint / format / typecheck / test | `pnpm lint` / `pnpm format` / `pnpm typecheck` / `pnpm test` |
| Quality gate (lint + typecheck + test) | `pnpm check` or `./scripts/check.sh` |
| One package's tests | `pnpm --filter @pclmaker/core test` (also `spotify`, `server`, `web`) |
| One test file | `pnpm --filter @pclmaker/server exec vitest run src/config.test.ts` |

## Architecture map (ADR-003)

- `packages/core` (`@pclmaker/core`): pure sync logic (`buildEpisodeList`, ordering, caps). Imports nothing from the repo.
- `packages/spotify` (`@pclmaker/spotify`): thin `fetch` client; msw handlers in `packages/spotify/test/`.
- `apps/server` (`@pclmaker/server`): Hono app, OAuth, DB, scheduler, CLI, sync runner. Imports `core` and `spotify`.
- `apps/web` (`@pclmaker/web`): React + Vite. Imports **types only** from `server` (`AppType` for `hc`, `z.infer` types) via `@pclmaker/server`, never runtime code.

Inside `apps/server/src`: `config.ts` (zod env schema), `api/` (routes in `app.ts`, HTTP zod schemas in `schemas.ts`, type-only exports in `index.ts`), `server.ts` (API + static web), `db/` (`schema.ts`, `index.ts`, `migrate.ts`), migrations in `apps/server/drizzle/`, `runner/`, `scheduler/`, `auth/`, `cli/`, `logging/`.
Workspace packages export `src/*.ts` under the `@pclmaker/source` condition (dev, tests, typecheck) and `dist/` otherwise (`pnpm build`, `pnpm start`).

## Hard rules

- Write playlists via `/playlists/{id}/items`, never `/tracks` (ADR-008, ADR-010).
- Request only the three ADR-006 scopes: `playlist-read-private`, `playlist-modify-private`, `playlist-modify-public`.
- Never use `localhost` as a redirect URI; use `127.0.0.1`. Server: `${BASE_URL}/api/auth/callback`; CLI: `http://127.0.0.1:${PORT}/api/auth/callback` (ADR-005, ADR-013).
- `core` is pure: no I/O, no clock reads (inject `now`), deterministic tests (ADR-003, ADR-015).
- No third-party Spotify SDKs (ADR-010).
- Schema changes only through new Drizzle migrations. Never edit an applied migration (ADR-007).
- Never log tokens. Never commit `.env`, `data/`, tokens or real Spotify IDs in fixtures (ADR-007).
- New dependency → give the reason in the commit message body.
- Never create a new ADR or change an existing one. Propose it under "Open questions" instead.
- Don't build what is out of scope (`docs/adr/README.md`): removing finished episodes, multiple accounts, per-playlist schedules, token encryption, Docker image, styled UI. Also out: followed shows (`user-library-read`) and a settings page.

## Sync rules digest (ADR-008, `specs/decisions.md`)

- Each run empties and refills the playlist. Window: last X days per playlist, falling back to `DEFAULT_LOOKBACK_DAYS`; whole calendar days in `TZ`.
- Shows in user order (`position`); newest first within a show; per-show cap (fallback `DEFAULT_MAX_EPISODES_PER_SHOW`, default 1).
- Write: `PUT` replaces the first 100 items (empty list clears), then `POST` the rest in chunks of 100; 10,000 items max.
- Episodes only; skip episodes unavailable in the user's market.
- A failing show is skipped with a warning on the run; the rest still sync. One failing playlist never stops the others.
- Never recreate a playlist deleted on Spotify: mark the sync broken. New playlists are created private.
- One in-process lock shared by cron and "sync now" (ADR-009). `sync_runs` kept 90 days.

## Workflow

Specs say *what*; `IMPLEMENTATION_PLAN.md` says *what's next*. Work milestone by milestone, in order.
Each iteration does one task: implement it with tests, run `./scripts/check.sh`, update the plan (tick the task, tick spec acceptance criteria that are fully met), commit.
Loop: `./scripts/loop.sh plan` (gap analysis → plan), `./scripts/loop.sh build [n]` (one task per iteration).

## Testing

- Vitest everywhere, tests colocated as `*.test.ts`.
- Spotify HTTP is mocked with msw handlers in `packages/spotify/test/` (ADR-015). Fixtures use fake IDs only.
- Server routes: Hono `testClient`. DB tests use a temp `DATA_DIR`.
- Playwright only from M4.

## Style

- Biome defaults (2-space indent, 120 cols), named exports, ESM, TypeScript `strict` + `noUncheckedIndexedAccess`.
- zod at every boundary: env, HTTP, Spotify responses.
- Typed results (`{ ok: true, … } | { ok: false, … }`) instead of throws in `core`.

## Commit rules

- Conventional Commits: `type(scope): summary`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `perf`, `plan`. Scopes: `core`, `spotify`, `server`, `web`, `cli`, `db`, `specs`, `adr`, `loop`, or none.
- Summary in imperative mood, lowercase, no trailing period, 72 characters max. Body only to explain *why* (e.g. a new dependency).
- One task per commit. Never commit a red `pnpm check`.
- **No `Co-Authored-By:` trailer, no "Generated with Claude Code" line, no session links or other AI attribution in commits or PR descriptions.** `.claude/settings.json` disables it; if a trailer appears anyway, remove it before committing.
- Never push.

## Learnings

<!-- Short, reusable operational notes only. Progress and status belong in IMPLEMENTATION_PLAN.md. -->
- pnpm 12 runs dependency build scripts only for packages listed under `allowBuilds` in `pnpm-workspace.yaml`.
- Biome 2.6 formats Markdown; `biome.json` excludes `**/*.md` so ADRs and specs are never reformatted.
- msw 3 uses `server.listen({ onUnhandledFrame: "error" })` (not `onUnhandledRequest`).
