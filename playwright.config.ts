import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.HF_PORT ?? 5180)
export default defineConfig({
  testDir: ".",
  testMatch: ["registry/*/e2e.ts", "tests/e2e/*.spec.ts"],
  fullyParallel: true,
  workers: Number(process.env.HF_WORKERS ?? 4),
  timeout: process.env.CI ? 90_000 : 20_000,
  expect: { timeout: process.env.CI ? 10_000 : 3_000 },
  reporter: [["line"]],
  use: { baseURL: `http://localhost:${port}`, viewport: { width: 1200, height: 800 } },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1200, height: 800 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1200, height: 800 } } },
  ],
  webServer: { command: "npx vite --config tests/harness/vite.config.ts", port, reuseExistingServer: true, env: { HF_PORT: String(port) } },
})
