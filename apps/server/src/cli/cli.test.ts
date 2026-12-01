import { describe, expect, it } from "vitest";
import { runCli, USAGE } from "./cli.js";

const capture = () => {
  const out: string[] = [];
  const err: string[] = [];
  return { out, err, io: { out: (l: string) => out.push(l), err: (l: string) => err.push(l) } };
};

describe("runCli", () => {
  it("prints usage and exits 0 for help", () => {
    const c = capture();
    expect(runCli(["help"], c.io)).toBe(0);
    expect(c.out).toEqual([USAGE]);
  });

  it("prints usage and exits 1 with no command", () => {
    const c = capture();
    expect(runCli([], c.io)).toBe(1);
    expect(c.err).toEqual([USAGE]);
  });

  it("exits 1 with 'not implemented' for any command", () => {
    const c = capture();
    expect(runCli(["whoami"], c.io)).toBe(1);
    expect(c.err.join("\n")).toContain('"whoami" is not implemented');
  });
});
