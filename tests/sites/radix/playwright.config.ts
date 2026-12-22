import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.SITE_PORT ?? 5199)

export default defineConfig({
  testDir: ".",
  testMatch: "behavior.spec.ts",
  fullyParallel: true,
  workers: Number(process.env.HF_WORKERS ?? 2),
  timeout: 20_000,
  expect: { timeout: 4_000 },
  reporter: [["line"]],
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${port}`, viewport: { width: 1200, height: 800 } },
  webServer: { command: "npx vite", port, reuseExistingServer: false, env: { SITE_PORT: String(port) } },
})
