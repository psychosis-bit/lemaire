import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  workers: process.env.CI ? 2 : 1,
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 }, channel: "chrome" },
    },
    {
      name: "laptop",
      use: { viewport: { width: 1280, height: 800 }, channel: "chrome" },
    },
    {
      name: "tablet",
      use: { viewport: { width: 768, height: 1024 }, channel: "chrome" },
    },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, channel: "chrome" },
    },
  ],
  webServer: {
    command: "npm run dev",
    port: 5173,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
});
