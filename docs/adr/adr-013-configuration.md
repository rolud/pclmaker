# ADR-013: Configuration

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Self-hosters expect env-based config, and Docker relies on it.

## Decision

All configuration through env vars (`.env` supported in dev): `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `APP_PASSWORD`, `BASE_URL`, `SYNC_CRON`, `DATA_DIR`. Validated at startup; the server refuses to start on invalid config.

## Consequences

One place to configure, fails fast. Secrets stay out of the database.
