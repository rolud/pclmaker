# ADR-003: Monorepo layout

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

The sync logic must be testable without Spotify or a database, and must outlive any UI changes.

## Decision

pnpm workspace with four packages:

- `core` — pure sync logic (episode selection, ordering, diff), no I/O
- `spotify` — thin Spotify Web API client
- `server` — Hono app, OAuth, persistence, scheduler
- `web` — React (Vite) UI

## Consequences

`core` is unit-testable in isolation. Dependencies flow one way: `server` uses `core` and `spotify`; `web` talks to `server` over HTTP only.
