# ADR-010: Spotify client, rate limits and token refresh

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Third-party SDKs may still call the removed `/tracks` endpoint, and 429 responses must be handled.

## Decision

Our own thin client in `spotify`, using `fetch`. On 429, honour `Retry-After` and retry with backoff. Refresh the access token just before expiry or on a 401. A revoked refresh token marks the account as needing re-login.

## Consequences

Full control over endpoints, retries and types. We maintain the API surface ourselves.
