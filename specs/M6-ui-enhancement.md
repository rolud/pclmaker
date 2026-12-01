# M6 — UI enhancement (outline)

**Status:** outline only. Write the full spec once v1 is in use and you know what hurts.

**Depends on:** v1.0.0.

## Scope (draft)

- Tailwind + shadcn/ui styling, responsive layout, dark mode.
- dnd-kit drag-and-drop show ordering, replacing the up/down buttons.
- Show cards with artwork, publisher and latest episode date.
- Playlist preview: the episodes the next sync would write, without writing them.
- Toasts for sync results; relative times ("synced 3 h ago").
- Out of scope until a new ADR: settings page for the values now in `.env`. Defaults stay in env vars.
- Out of scope until a new ADR adds the scope (ADR-006 stands): "Followed shows" picker: add the `user-library-read` scope, wrap `GET /me/shows` in `SpotifyClient`, and offer followed shows next to search on the playlist screen. A new ADR must change the scope list first; existing instances must log in to Spotify again to grant the new scope.

## Acceptance (draft)

- [ ] All M4 flows still pass, including the Playwright smoke test.
- [ ] Lighthouse accessibility score ≥ 90.
