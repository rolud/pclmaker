# M0 — Repo foundation

**Goal:** an empty but complete monorepo where `pnpm dev`, `pnpm build`, `pnpm test` and `pnpm lint` all run green in CI.

**Depends on:** nothing.

## Scope

1. pnpm workspace with `apps/server`, `apps/web`, `packages/core`, `packages/spotify` (ADR-003); root `tsconfig.base.json` with `strict: true` and `noUncheckedIndexedAccess`.
2. Node 26 LTS pinned via `.nvmrc` and `engines`; the `packageManager` field pins pnpm.
3. Biome for lint and format at the root; one config for all packages.
4. Vitest set up in every package.
5. Drizzle + better-sqlite3 wired in `apps/server/src/db`, empty schema, `drizzle-kit` config, migrations folder `apps/server/drizzle/`. The DB file is created with `0600` permissions.
6. Config loader in `apps/server/src/config.ts`: reads `.env`, validates with zod (including the cron expression), fails fast with a readable message listing every missing or invalid key.
7. `.env.example` with `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `APP_PASSWORD`, `SESSION_SECRET`, `BASE_URL`, `PORT`, `SYNC_CRON`, `TZ`, `DEFAULT_LOOKBACK_DAYS`, `DEFAULT_MAX_EPISODES_PER_SHOW`, `DATA_DIR`, `LOG_LEVEL`.
8. `.gitignore` covers `data/`, `.env`, `dist/`, `node_modules/` from the first commit.
9. GitHub Actions workflow: install, lint, typecheck, test, build on every push and PR.
10. `LICENSE` (MIT) and a stub `README.md`.
11. `GET /api/health` returns `{ ok: true }`; `pnpm cli` prints usage.

### Target layout

```
pclmaker/
  apps/
    server/   src/{index.ts,config.ts,api/,auth/,db/,runner/,scheduler/,cli/,logging/}  drizzle/
    web/      React + Vite
  packages/
    core/     pure sync logic, no I/O
    spotify/  thin fetch client
  data/       pclmaker.sqlite, logs/ (gitignored)
  .env.example
```

## Out of scope

Any Spotify code; any UI beyond the Vite starter.

## Acceptance criteria

- [ ] Fresh clone + `pnpm install && pnpm build` succeeds on Node 26.
- [ ] Starting the server without `.env` exits non-zero and names every missing variable.
- [ ] `pnpm db:migrate` creates `data/pclmaker.sqlite`.
- [ ] CI is green on the first PR.

## Tests

Config loader unit tests: valid config, missing keys, malformed cron, non-numeric defaults.
