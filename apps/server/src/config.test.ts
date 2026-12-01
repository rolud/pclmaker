import { describe, expect, it } from "vitest";
import { formatConfigErrors, parseConfig } from "./config.js";

const ROOT = "/srv/pclmaker";

const valid = {
  SPOTIFY_CLIENT_ID: "fake-client-id",
  SPOTIFY_CLIENT_SECRET: "fake-client-secret",
  APP_PASSWORD: "hunter2",
  SESSION_SECRET: "x".repeat(32),
};

const errorsFor = (env: Record<string, string | undefined>) => {
  const result = parseConfig(env, ROOT);
  if (result.ok) throw new Error("expected config to be invalid");
  return result.errors;
};

describe("parseConfig", () => {
  it("accepts a valid config and applies defaults", () => {
    const result = parseConfig(valid, ROOT);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config).toMatchObject({
      BASE_URL: "http://127.0.0.1:3000",
      PORT: 3000,
      SYNC_CRON: "0 6 * * *",
      TZ: "Europe/Rome",
      DEFAULT_LOOKBACK_DAYS: 7,
      DEFAULT_MAX_EPISODES_PER_SHOW: 1,
      LOG_LEVEL: "info",
      dataDir: "/srv/pclmaker/data",
    });
  });

  it("coerces numbers and keeps absolute DATA_DIR", () => {
    const result = parseConfig(
      {
        ...valid,
        PORT: "8080",
        DEFAULT_LOOKBACK_DAYS: "14",
        DATA_DIR: "/var/lib/pclmaker",
        BASE_URL: "https://p.example.org/",
      },
      ROOT,
    );
    expect(result.ok && result.config).toMatchObject({
      PORT: 8080,
      DEFAULT_LOOKBACK_DAYS: 14,
      dataDir: "/var/lib/pclmaker",
      BASE_URL: "https://p.example.org",
    });
  });

  it("lists every missing required key at once", () => {
    const errors = errorsFor({});
    expect(errors).toEqual([
      "SPOTIFY_CLIENT_ID is required",
      "SPOTIFY_CLIENT_SECRET is required",
      "APP_PASSWORD is required",
      "SESSION_SECRET is required",
    ]);
    expect(formatConfigErrors(errors)).toContain("  - SESSION_SECRET is required");
  });

  it("treats empty strings as missing", () => {
    expect(errorsFor({ ...valid, APP_PASSWORD: "" })).toEqual(["APP_PASSWORD is required"]);
  });

  it.each(["not a cron", "61 * * * *", "* * *"])("rejects malformed cron %j", (SYNC_CRON) => {
    expect(errorsFor({ ...valid, SYNC_CRON })).toEqual(["SYNC_CRON must be a valid cron expression"]);
  });

  it("rejects non-numeric and out-of-range defaults", () => {
    expect(
      errorsFor({ ...valid, DEFAULT_LOOKBACK_DAYS: "seven", DEFAULT_MAX_EPISODES_PER_SHOW: "0", PORT: "1.5" }),
    ).toEqual([
      "PORT must be an integer",
      "DEFAULT_LOOKBACK_DAYS must be a number",
      "DEFAULT_MAX_EPISODES_PER_SHOW must be >= 1",
    ]);
  });

  it("rejects localhost BASE_URL, unknown time zones, bad log levels and short secrets", () => {
    const errors = errorsFor({
      ...valid,
      BASE_URL: "http://localhost:3000",
      TZ: "Mars/Olympus",
      LOG_LEVEL: "loud",
      SESSION_SECRET: "short",
    });
    expect(errors).toEqual([
      "SESSION_SECRET must be at least 32 characters",
      "BASE_URL must not use localhost; use 127.0.0.1",
      "TZ must be an IANA time zone",
      expect.stringMatching(/^LOG_LEVEL must be one of/),
    ]);
  });
});
