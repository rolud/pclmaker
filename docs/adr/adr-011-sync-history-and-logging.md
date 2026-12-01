# ADR-011: Sync history and logging

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Sync runs unattended; failures must be visible without reading server logs.

## Decision

A `sync_runs` table records start, end, status, items written and error per playlist run. The minimal UI shows it. Structured logs with pino.

## Consequences

Easy debugging from the UI. The table needs a retention rule (keep the latest N runs).
