# ADR-006: Spotify scopes

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Ask for the least access the features need.

## Decision

`playlist-read-private`, `playlist-modify-private`, `playlist-modify-public`. `user-read-playback-position` is not requested.

## Consequences

Removing finished episodes is impossible without re-consent. A new scope later means users sign in again.
