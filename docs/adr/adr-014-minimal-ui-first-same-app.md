# ADR-014: Minimal UI first, same app

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Logic comes first, but the UI work should not be thrown away.

## Decision

The minimal UI is the real `web` app with plain, unstyled HTML. It covers sign-in, playlist create/pick, show search and selection, rules, sync now and sync history. The nicer UI is built later on the same app.

## Consequences

The API contract is fixed early. Later UI work is styling and UX, not rewiring.
