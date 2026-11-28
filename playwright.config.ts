/**
 * Browser tests against the built static site, served with the live headers.
 * Chrome projects use the installed Google Chrome; Safari, iPhone and iPad use
 * Playwright's WebKit engine (`npx playwright install webkit`, once per machine).
 */
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4311);

const chrome = { channel: "chrome" } as const;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 4,
  // A slow frame on a busy machine must not fail a test that is right.
  retries: 1,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: [["list"]],
  outputDir: "./test-results",
  // The offline copy is switched on only where it is tested (e2e/pwa.spec.ts).
  // The test devices ask for a dark screen; theme.spec.ts covers following either.
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", serviceWorkers: "block", colorScheme: "dark" },
  projects: [
    { name: "desktop-chrome", use: { ...devices["Desktop Chrome"], ...chrome, viewport: { width: 1440, height: 900 } } },
    { name: "small-laptop", use: { ...devices["Desktop Chrome"], ...chrome, viewport: { width: 1024, height: 700 } } },
    { name: "android", use: { ...devices["Pixel 7"], ...chrome } },
    { name: "android-small", use: { ...devices["Galaxy S9+"], ...chrome, viewport: { width: 320, height: 658 } } },
    { name: "desktop-safari", use: { ...devices["Desktop Safari"] } },
    { name: "iphone-14-pro-max", use: { ...devices["iPhone 14 Pro Max"] } },
    { name: "iphone-se", use: { ...devices["iPhone SE"] } },
    { name: "iphone-14-pro-max-landscape", use: { ...devices["iPhone 14 Pro Max landscape"] } },
    { name: "ipad", use: { ...devices["iPad (gen 11)"] } },
  ],
  webServer: {
    command: "npm run preview",
    url: `http://localhost:${PORT}`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
