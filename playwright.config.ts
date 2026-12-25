import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:4321",
    trace: "on-first-retry",
    headless: true,
  },
  webServer: {
    command: "yarn dev",
    url: "http://localhost:4321",
    reuseExistingServer: true,
    timeout: 120000,
    env: {
      PLAYWRIGHT: "true",
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      // The game never starts in CI's Firefox, probably because it has no 3D graphics there.
      testIgnore: "**/lord-gravy.spec.ts",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
