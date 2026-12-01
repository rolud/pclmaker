import { pino } from "pino";
import type { Config } from "../config.js";

// Structured logs (ADR-011). Never log tokens: the redact list is a safety net, not a licence.
// File output via pino-roll (DATA_DIR/logs) is added in M3.
export function createLogger(config: Pick<Config, "LOG_LEVEL">) {
  return pino({
    level: config.LOG_LEVEL,
    redact: {
      paths: ["*.access_token", "*.refresh_token", "*.accessToken", "*.refreshToken", "*.authorization"],
      censor: "[redacted]",
    },
  });
}

export type Logger = ReturnType<typeof createLogger>;
