# Plan mode: gap analysis only

You are planning the next pclmaker milestone. **Write no application code.**

1. Read `CLAUDE.md`, all of `docs/adr/`, all of `specs/`, `IMPLEMENTATION_PLAN.md`, and the source tree (`apps/`, `packages/`).
2. Find the **current milestone**: the lowest-numbered `specs/M*.md` with unticked acceptance criteria (`- [ ]`). If only `MANUAL` items keep a milestone open and they are still listed as open in `IMPLEMENTATION_PLAN.md`, keep that milestone current and do not plan the next one.
3. Compare that milestone's spec (scope, acceptance criteria, tests) with the code. Search the code before assuming something is missing; note what already exists.
4. Rewrite the "## Current milestone" and "## Tasks" sections of `IMPLEMENTATION_PLAN.md` for that milestone only:
   - Small tasks that each fit in one iteration (one commit), in dependency order.
   - Each task names its spec section and acceptance criterion and says how it is verified (test file, command).
   - Put risky checks first. For M1 that is the Development Mode day-one check (show search and show episodes work on a real Development Mode app).
   - Keep unfinished `MANUAL` and `BLOCKED` tasks that still apply.
5. Mark tasks that need the maintainer as `- [ ] MANUAL: <what to do>`: real Spotify logins, the day-one check, the Caddy/HTTPS test, the Spotify-app check of a sync, and any other manual acceptance item.
6. Record spec gaps and conflicts under "## Open questions" (precedence: `docs/adr/` > `specs/decisions.md` > milestone specs). Never create or edit an ADR.
7. Run `./scripts/check.sh` to confirm the tree is green, then commit only `IMPLEMENTATION_PLAN.md` (and spec checkbox fixes, if any) as `plan(Mx): <summary>`, following the commit rules in `CLAUDE.md` (no `Co-Authored-By` or other attribution). Then stop.
