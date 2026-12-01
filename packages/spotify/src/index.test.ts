import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../test/msw.js";
import { SPOTIFY_API_BASE_URL } from "./index.js";

describe("msw wiring", () => {
  it("intercepts requests to the Spotify API base URL", async () => {
    server.use(http.get(`${SPOTIFY_API_BASE_URL}/me`, () => HttpResponse.json({ id: "fake-user" })));
    const res = await fetch(`${SPOTIFY_API_BASE_URL}/me`);
    expect(await res.json()).toEqual({ id: "fake-user" });
  });
});
