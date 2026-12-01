import { describe, expect, it } from "vitest";
import { chunk } from "./chunk.js";

describe("chunk", () => {
  it("returns no chunks for an empty list", () => {
    expect(chunk([], 100)).toEqual([]);
  });

  it.each([
    [100, [100]],
    [101, [100, 1]],
    [250, [100, 100, 50]],
  ])("splits %i items into chunks of %j", (n, sizes) => {
    const items = Array.from({ length: n }, (_, i) => i);
    const chunks = chunk(items, 100);
    expect(chunks.map((c) => c.length)).toEqual(sizes);
    expect(chunks.flat()).toEqual(items);
  });

  it("rejects a non-positive size", () => {
    expect(() => chunk([1], 0)).toThrow(RangeError);
  });
});
