# ADR-007: Persistence and token storage

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Single-instance, low write volume, must be trivial to back up and ship.

## Decision

SQLite through better-sqlite3 and Drizzle ORM, with versioned migrations. The database file lives in `DATA_DIR`. Spotify access and refresh tokens are stored in plaintext.

## Consequences

Zero external services, one file to back up. Anyone who can read `DATA_DIR` holds the Spotify tokens; the README must say so and recommend file permissions. better-sqlite3 is a native module, which the Docker build must handle.
