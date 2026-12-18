import { defineConfig } from "@playwright/test";

// Tests run against the static export in out/, served the way GitHub Pages serves it.
export default defineConfig({
  testDir: "tests/e2e",
  // Uses the installed Google Chrome, no Playwright browser download needed.
  use: { baseURL: "http://127.0.0.1:4173", channel: "chrome" },
  webServer: {
    command: "npx serve out -l 4173 --no-clipboard",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
  },
});
