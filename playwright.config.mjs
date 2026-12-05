import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.mjs",
  outputDir: "./.astro/playwright-results",
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:4410",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4410",
    url: "http://127.0.0.1:4410",
    reuseExistingServer: false,
    env: { ASTRO_TELEMETRY_DISABLED: "1", KENNY_LOCAL_DRAFT: "0" },
  },
  projects: [
    { name: "edge", use: { browserName: "chromium", channel: "msedge" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
});
