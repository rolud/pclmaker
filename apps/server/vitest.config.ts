import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { conditions: ["@pclmaker/source"] },
  ssr: { resolve: { conditions: ["@pclmaker/source"] } },
});
