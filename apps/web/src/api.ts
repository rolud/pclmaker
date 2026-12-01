import type { AppType } from "@pclmaker/server";
import { hc } from "hono/client";

// Type-only import from the server (ADR-003): `AppType` is erased at build time.
export const api = hc<AppType>("/");
