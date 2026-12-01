# ADR-017: Distribution

- **Status:** Accepted
- **Date:** 2026-12-01

## Decision

v1 runs directly from the repo (`pnpm install`, `pnpm build`, `pnpm start`). A single Docker image (server serving the built `web` assets) comes later.

## Consequences

Fast iteration now. Docker requires handling the better-sqlite3 native build.
