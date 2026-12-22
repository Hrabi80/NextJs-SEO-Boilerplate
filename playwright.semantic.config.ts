import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.SEMANTIC_BASE_URL ?? "http://localhost:3000";
const base = new URL(baseURL);
const localBase = base.hostname === "127.0.0.1" || base.hostname === "localhost";
const port = base.port || "3000";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  testIgnore: "**/unit/**",
  fullyParallel: false,
  reporter: "dot",
  outputDir: "./test-results",
  retries: 0,
  use: {
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  ...(localBase && process.env.SEMANTIC_SKIP_WEBSERVER !== "1"
    ? {
        webServer: {
          command: `npm run dev -- --hostname ${base.hostname} --port ${port}`,
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          stdout: "ignore" as const,
          stderr: "pipe" as const,
        },
      }
    : {}),
});
