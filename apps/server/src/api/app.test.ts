import { testClient } from "hono/testing";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { healthResponseSchema } from "./schemas.js";

describe("GET /api/health", () => {
  it("returns { ok: true }", async () => {
    const res = await testClient(createApp()).api.health.$get();
    expect(res.status).toBe(200);
    expect(healthResponseSchema.parse(await res.json())).toEqual({ ok: true });
  });
});
