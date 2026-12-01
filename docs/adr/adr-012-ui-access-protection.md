# ADR-012: UI access protection

- **Status:** Accepted
- **Date:** 2026-12-01

## Context

One account per instance on a home network; full user management is overkill.

## Decision

A single password from `APP_PASSWORD`. A successful login sets a signed, HTTP-only session cookie.

## Consequences

Minimal setup. Not meant for exposure to the internet without HTTPS in front.
