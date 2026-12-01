# M7 — Docker and public release (outline)

**Status:** outline only. Write the full spec after M6, or right after v1 if Docker is needed sooner.

**Depends on:** v1.0.0.

## Scope (draft)

- Multi-stage `Dockerfile` (build, then slim runtime) wrapping `pnpm start`; `./data` as a volume (SQLite + logs); non-root user; healthcheck on `/api/health`.
- `docker-compose.yml` example, optionally with Caddy.
- Image published to GHCR from GitHub Actions on tags, for amd64 and arm64.
- README section for Docker; announce on r/selfhosted and similar.

## Acceptance (draft)

- [ ] `docker compose up` on a clean machine reaches a working instance with only `.env` filled in.
