# Build mode: one task per iteration

1. Read `CLAUDE.md` and `IMPLEMENTATION_PLAN.md`. Pick the **first** unchecked task (`- [ ]`) that is not `MANUAL` or `BLOCKED`.
2. Read its spec section and every ADR it touches. Search the code (`apps/`, `packages/`) before writing anything; reuse what exists.
3. Implement the task fully, with the tests the spec names. No stubs, placeholders or TODOs standing in for the task.
4. Run `./scripts/check.sh` until it passes. Never skip, delete or disable tests or lint rules to get there.
5. Update `IMPLEMENTATION_PLAN.md`: tick the task, add follow-ups you discovered as new tasks. Tick the spec's acceptance criterion in `specs/` only if it is now fully met and verified. Add a learning to `CLAUDE.md` only if it is short and reusable.
6. Commit everything for this task following the commit rules in `CLAUDE.md`: one conventional commit, no `Co-Authored-By` trailer or any other attribution. Then stop.
7. If the task is blocked by an open question, change it to `- [ ] BLOCKED: <reason>`, add the question under "## Open questions", commit that as `plan(Mx): block <task>`, and stop.
8. If only `MANUAL` or `BLOCKED` tasks remain, or all of the milestone's automated acceptance criteria are met, write a short status to `.loop-stop` (what is done, what the maintainer must do next) and stop. **Never start the next milestone on your own.** The maintainer runs `./scripts/loop.sh plan` after the manual steps.
