# ADR-005: OAuth redirect strategy

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Spotify rejects plain-HTTP redirect URIs except loopback IPs. A self-hoster opening `http://192.168.x.x` on a NAS can't complete the OAuth login.

## Decision

Authorization Code flow on the server. Support and document both setups:

1. **HTTPS** through a reverse proxy (Caddy, Traefik, Tailscale), with `BASE_URL` as the HTTPS origin.
2. **Loopback login:** sign in once on `http://127.0.0.1:<port>`, via a `pclmaker login` CLI command or an SSH tunnel. The refresh token is then stored and the UI can run over plain HTTP on the LAN.

The loopback path is the documented baseline.

## Consequences

Works for every setup. The CLI login lets sync be tested before the UI exists. Two flows to document and test.
