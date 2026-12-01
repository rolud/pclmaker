# ADR-015: Testing strategy

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

The sync rules are the riskiest logic; Spotify is an external dependency.

## Decision

Vitest throughout. `core` gets thorough unit tests as pure functions. The `spotify` client is tested against msw mocks. One manual smoke test against a real account before each release.

## Consequences

Fast, deterministic CI. Real API drift is caught only by the manual smoke test.
