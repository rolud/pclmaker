import { join } from "node:path";
import { ConfigError, loadDataDir } from "../config.js";
import { DB_FILENAME, openDb, runMigrations } from "./index.js";

try {
  const dataDir = loadDataDir();
  const db = openDb(dataDir);
  runMigrations(db);
  db.$client.close();
  console.log(`Migrated ${join(dataDir, DB_FILENAME)}`);
} catch (err) {
  console.error(err instanceof ConfigError ? err.message : err);
  process.exit(1);
}
