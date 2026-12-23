import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "node", testTimeout: 30000, hookTimeout: 60000, env: { PGLITE_DIR: "memory://", ADMIN_PASSWORD: "test-password-1", SESSION_SECRET: "test-secret-that-is-long-enough-123" } },
});
