import { Hono } from "hono";
import type { HealthResponse } from "./schemas.js";

export function createApp() {
  return new Hono().basePath("/api").get("/health", (c) => c.json({ ok: true } satisfies HealthResponse));
}

/** End-to-end type for `hc<AppType>()` in `web` (type-only import). */
export type AppType = ReturnType<typeof createApp>;
