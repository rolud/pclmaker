# ADR-001: Self-hosted, bring your own Spotify app

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Development Mode caps an app at 5 users, so a shared hosted app can't serve the public. Sharing the author's API keys is not acceptable.

## Decision

pclmaker is self-hosted only. Each self-hoster creates their own Spotify app in the developer dashboard and supplies its client ID and secret.

## Consequences

No backend for the project to operate. Setup is harder, so the README must include a step-by-step "create your Spotify app" guide.
