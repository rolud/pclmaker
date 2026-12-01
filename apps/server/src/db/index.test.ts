import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DB_FILENAME, openDb, runMigrations } from "./index.js";

describe("openDb", () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it("creates the data dir and a 0600 database file, then migrates", () => {
    dir = mkdtempSync(join(tmpdir(), "pclmaker-db-"));
    const dataDir = join(dir, "nested", "data");
    const db = openDb(dataDir);
    runMigrations(db);

    const file = join(dataDir, DB_FILENAME);
    expect(statSync(file).mode & 0o777).toBe(0o600);
    const tables = db.$client
      .prepare("select name from sqlite_master where type = 'table' and name = '__drizzle_migrations'")
      .all();
    expect(tables).toHaveLength(1);
    db.$client.close();
  });
});
