import { describe, expect, it } from "vitest";
import { healthLabel } from "./health.js";

describe("healthLabel", () => {
  it.each([
    [{ status: "loading" } as const, "Checking server…"],
    [{ status: "ok" } as const, "Server OK"],
    [{ status: "error", message: "HTTP 502" } as const, "Server unreachable: HTTP 502"],
  ])("labels %j", (state, label) => {
    expect(healthLabel(state)).toBe(label);
  });
});
