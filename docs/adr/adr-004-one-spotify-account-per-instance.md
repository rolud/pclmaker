# ADR-004: One Spotify account per instance

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Development Mode allows up to 5 users, but multi-account adds auth and UI complexity.

## Decision

v1 supports one Spotify account per instance. The schema still carries a `user_id` on owned rows.

## Consequences

Simpler auth and UI. Moving to multi-account later is an extension, not a schema rewrite.
