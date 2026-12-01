import { z } from "zod";

// HTTP zod schemas (ADR-003). `web` may import the inferred types, never these values.
export const healthResponseSchema = z.object({ ok: z.literal(true) });
export type HealthResponse = z.infer<typeof healthResponseSchema>;
