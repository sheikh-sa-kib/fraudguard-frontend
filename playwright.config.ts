import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 40_000,
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4319', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run build && npm run preview -- --port 4319 --strictPort', url: 'http://localhost:4319', reuseExistingServer: true, timeout: 60_000 },
})
