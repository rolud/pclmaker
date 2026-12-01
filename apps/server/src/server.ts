import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { createApp } from "./api/app.js";

/** Built web assets: apps/web/dist, relative to apps/server/{src,dist}. */
export const WEB_DIST_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "web", "dist");

/**
 * The API plus, when `webDistDir` exists, the built web app with an index.html
 * fallback for client routes. One process serves both (ADR-017).
 */
export function createServerApp(webDistDir: string = WEB_DIST_DIR) {
  const app = new Hono().route("/", createApp());
  if (existsSync(join(webDistDir, "index.html"))) {
    const root = relative(process.cwd(), webDistDir);
    app.use("*", serveStatic({ root }));
    app.get("*", async (c) => {
      if (c.req.path.startsWith("/api/")) return c.notFound();
      return c.html(await readFile(join(webDistDir, "index.html"), "utf8"));
    });
  }
  return app;
}
