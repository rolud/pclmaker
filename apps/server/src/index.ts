import { serve } from "@hono/node-server";
import { ConfigError, loadConfig } from "./config.js";
import { openDb, runMigrations } from "./db/index.js";
import { createLogger } from "./logging/logger.js";
import { createServerApp } from "./server.js";

let config: ReturnType<typeof loadConfig>;
try {
  config = loadConfig();
} catch (err) {
  console.error(err instanceof ConfigError ? err.message : err);
  process.exit(1);
}

const logger = createLogger(config);
const db = openDb(config.dataDir);
runMigrations(db);

const server = serve({ fetch: createServerApp().fetch, hostname: "0.0.0.0", port: config.PORT }, (info) => {
  logger.info({ port: info.port, baseUrl: config.BASE_URL }, "pclmaker server listening");
});

const shutdown = (signal: string) => {
  logger.info({ signal }, "shutting down");
  server.close(() => {
    db.$client.close();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
