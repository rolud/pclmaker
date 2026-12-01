# Implementation plan

Specs say *what*; this file says *what's next*. `./scripts/loop.sh plan` rewrites "Tasks" for the current milestone; `./scripts/loop.sh build` does one unchecked task per iteration.
Task markers: `- [ ]` open, `- [x]` done, `- [ ] MANUAL: …` needs the maintainer, `- [ ] BLOCKED: …` waits on an open question.

## Current milestone

**M0 — Repo foundation** (`specs/M0-repo-foundation.md`). Everything automatable is done; only the CI check on GitHub remains. After it, run `./scripts/loop.sh plan` to plan M1.

## Tasks

- [ ] MANUAL: create the GitHub repo, push `main`, open a first PR and confirm CI is green; then tick "CI is green on the first PR" in `specs/M0-repo-foundation.md`.

## Open questions

1. **ADR-013 env list is incomplete.** It names `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `APP_PASSWORD`, `BASE_URL`, `SYNC_CRON`, `DATA_DIR`. The config also validates `SESSION_SECRET`, `PORT`, `TZ`, `DEFAULT_LOOKBACK_DAYS`, `DEFAULT_MAX_EPISODES_PER_SHOW`, `LOG_LEVEL`. Maintainer to update the ADR.
2. **ADR-003 says `web` talks to `server` "over HTTP only".** The setup prompt allows a type-only import of `@pclmaker/server` (`AppType`, `z.infer` types) for `hc`; no runtime code crosses. Implemented that way; ADR wording could say so.
3. **ADR-011 says retention is "keep the latest N runs"**, `specs/decisions.md` says 90 days. Treated as the same rule (90 days); ADR wording could say so.
4. **ADR-016 lists CI as lint, typecheck, test**; the M0 spec and CI also run `build`. Not a conflict, ADR could mention it.
5. **M1 spec asked for fixtures "captured from real responses"**, which collides with the no-real-Spotify-IDs rule. Spec now says "shaped like real responses, with fake IDs".
6. **M2 tests list a per-show cap of 0.** The global `DEFAULT_MAX_EPISODES_PER_SHOW` is validated as >= 1. Should a per-playlist cap of 0 be allowed (playlist ends up empty) or rejected? Decide during M2 planning.
7. **Config choices made in M0 without a spec line:** `SESSION_SECRET` must be at least 32 characters; `BASE_URL` with host `localhost` is rejected; a relative `DATA_DIR` resolves against the repo root (folder with `pnpm-workspace.yaml`), not the cwd.

## Done

- M0: pnpm workspace (`packages/core`, `packages/spotify`, `apps/server`, `apps/web`), Node 26 + pnpm 12 pins, strict TS, Biome, Vitest in every package, msw wiring in `packages/spotify/test/`.
- M0: zod config loader (lists every missing or invalid key, validates cron, TZ, numbers), tests.
- M0: Drizzle + better-sqlite3, baseline migration, `pnpm db:migrate` creates `data/pclmaker.sqlite` with `0600`.
- M0: `GET /api/health`, production static serving with SPA fallback, `pnpm cli` stub, React + Vite health page using `hc<AppType>`.
- M0: CI workflow, LICENSE, README stub, setup-doc placeholders, CLAUDE.md, loop scripts and prompts.
- Deferred to M3 on purpose: pino-roll file logging (installed in M0, not wired yet).
