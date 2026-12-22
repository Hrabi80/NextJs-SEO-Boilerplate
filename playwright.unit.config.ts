import { defineConfig } from "@playwright/test";

/*
 * Unit tests for server-side business logic. They use the Playwright test runner
 * (already installed, TypeScript and `@/` paths supported) without a browser or web
 * server, and never call external services.
 */
export default defineConfig({
  tsconfig: "./tests/unit/tsconfig.json",
  testDir: "./tests/unit",
  testMatch: "**/*.spec.ts",
  reporter: "dot",
  outputDir: "./test-results/unit",
  retries: 0,
});
