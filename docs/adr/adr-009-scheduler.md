# ADR-009: Scheduler

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

Podcasts update a few times a day at most, and the API quota is shared.

## Decision

node-cron in the server process, one global schedule from `SYNC_CRON`. A "sync now" trigger in the UI and CLI. An in-process lock prevents overlapping runs.

## Consequences

No external scheduler. Sync runs only while the server runs. Per-playlist schedules are a later extension.
