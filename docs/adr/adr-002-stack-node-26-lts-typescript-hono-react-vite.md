# ADR-002: Stack: Node 26 LTS + TypeScript, Hono, React (Vite)

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Periodic sync needs a server that holds the refresh token and runs while no browser is open. n8n was considered and rejected: awkward show selection, logic hidden in Code nodes, and a fair-code license.

## Decision

Node.js 26 LTS with TypeScript everywhere. Backend on Hono (lighter than Fastify). Frontend on React with Vite.

## Consequences

One language across the codebase, easy for contributors. We own token refresh, scheduling and persistence.
