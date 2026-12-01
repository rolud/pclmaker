import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * The project root is the nearest ancestor of `from` that holds `pnpm-workspace.yaml`.
 * `.env` is read from there and a relative `DATA_DIR` resolves against it, so
 * `pnpm --filter @pclmaker/server …` (cwd = apps/server) and the root scripts agree.
 * Falls back to `from` when no workspace file is found (e.g. a deployed build).
 */
export function findProjectRoot(from: string = process.cwd()): string {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return resolve(from);
    dir = parent;
  }
}
