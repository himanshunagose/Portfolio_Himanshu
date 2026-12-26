import { defineConfig } from "@playwright/test";

/** Build with NEXT_PUBLIC_E2E=1 and any NEXT_PUBLIC_FORMSPREE_ID first. The tests never contact Formspree. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  reporter: "line",
  use: { baseURL: "http://localhost:4173", channel: "chrome", viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: "reduce" }, actionTimeout: 6000 },
  webServer: { command: "node scripts/serve.mjs", port: 4173, reuseExistingServer: false },
});
