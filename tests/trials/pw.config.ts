import { defineConfig, devices } from "@playwright/test"

const port = Number(process.env.SITE_PORT ?? 5187)

export default defineConfig({
  testDir: ".",
  testMatch: "metrics.spec.ts",
  workers: 1,
  timeout: 45_000,
  reporter: [["line"]],
  use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${port}`, viewport: { width: 1200, height: 800 }, locale: "zh-CN", actionTimeout: 4000 },
  webServer: { command: `npx vite --port ${port} --strictPort`, cwd: "..", port, reuseExistingServer: false, env: { SITE_PORT: String(port) } },
})
