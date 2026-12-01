import { existsSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import cron from "node-cron";
import { z } from "zod";
import { findProjectRoot } from "./paths.js";

/** Treat empty strings as unset, so `KEY=` in `.env` counts as missing. */
const env = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), schema);

const required = () => z.string({ error: (iss) => (iss.input === undefined ? "is required" : "must be a string") });

const int = (min: number, max: number, fallback: number) =>
  env(
    z.coerce
      .number({ error: "must be a number" })
      .int({ error: "must be an integer" })
      .min(min, { error: `must be >= ${min}` })
      .max(max, { error: `must be <= ${max}` })
      .default(fallback),
  );

const isTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const LOG_LEVELS = ["fatal", "error", "warn", "info", "debug", "trace", "silent"] as const;

export const configSchema = z.object({
  SPOTIFY_CLIENT_ID: env(required().min(1)),
  SPOTIFY_CLIENT_SECRET: env(required().min(1)),
  APP_PASSWORD: env(required().min(1)),
  SESSION_SECRET: env(required().min(32, { error: "must be at least 32 characters" })),
  BASE_URL: env(
    z
      .url({ protocol: /^https?$/, error: "must be an http(s) URL" })
      .default("http://127.0.0.1:3000")
      // ADR-005: Spotify rejects `localhost` redirect URIs.
      .refine((u) => new URL(u).hostname !== "localhost", { error: "must not use localhost; use 127.0.0.1" })
      .transform((u) => u.replace(/\/+$/, "")),
  ),
  PORT: int(1, 65535, 3000),
  SYNC_CRON: env(
    z
      .string()
      .default("0 6 * * *")
      .refine((expr) => cron.validate(expr), { error: "must be a valid cron expression" }),
  ),
  TZ: env(z.string().default("Europe/Rome").refine(isTimeZone, { error: "must be an IANA time zone" })),
  DEFAULT_LOOKBACK_DAYS: int(1, 3650, 7),
  DEFAULT_MAX_EPISODES_PER_SHOW: int(1, 10_000, 1),
  DATA_DIR: env(z.string().default("./data")),
  LOG_LEVEL: env(z.enum(LOG_LEVELS, { error: `must be one of ${LOG_LEVELS.join(", ")}` }).default("info")),
});

export type Config = z.infer<typeof configSchema> & {
  /** Absolute path of DATA_DIR. */
  dataDir: string;
};

export type ConfigResult = { ok: true; config: Config } | { ok: false; errors: string[] };

/** Validates `source` (usually `process.env`). Never throws; lists every bad key. */
export function parseConfig(
  source: Record<string, string | undefined>,
  projectRoot: string = findProjectRoot(),
): ConfigResult {
  const result = configSchema.safeParse(source);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => `${issue.path.join(".") || "(root)"} ${issue.message}`);
    return { ok: false, errors };
  }
  const dataDir = resolveDataDir(result.data.DATA_DIR, projectRoot);
  return { ok: true, config: { ...result.data, dataDir } };
}

export function formatConfigErrors(errors: string[]): string {
  return [
    "Invalid configuration. Fix these environment variables (see .env.example):",
    ...errors.map((e) => `  - ${e}`),
  ].join("\n");
}

export class ConfigError extends Error {
  constructor(readonly errors: string[]) {
    super(formatConfigErrors(errors));
    this.name = "ConfigError";
  }
}

function loadEnvFile(projectRoot: string): void {
  const envFile = join(projectRoot, ".env");
  if (existsSync(envFile)) process.loadEnvFile(envFile);
}

/** Loads `<project root>/.env` if present (real env vars win), then validates. Throws ConfigError. */
export function loadConfig(projectRoot: string = findProjectRoot()): Config {
  loadEnvFile(projectRoot);
  const result = parseConfig(process.env, projectRoot);
  if (!result.ok) throw new ConfigError(result.errors);
  return result.config;
}

/**
 * Like `loadConfig`, but validates DATA_DIR only, so `pnpm db:migrate` works before
 * the Spotify app and secrets are set up. Throws ConfigError.
 */
export function loadDataDir(projectRoot: string = findProjectRoot()): string {
  loadEnvFile(projectRoot);
  const result = configSchema.pick({ DATA_DIR: true }).safeParse(process.env);
  if (!result.success) throw new ConfigError(result.error.issues.map((i) => `${i.path.join(".")} ${i.message}`));
  return resolveDataDir(result.data.DATA_DIR, projectRoot);
}

function resolveDataDir(dataDir: string, projectRoot: string): string {
  return isAbsolute(dataDir) ? dataDir : resolve(projectRoot, dataDir);
}
