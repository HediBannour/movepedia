import { defineConfig, devices } from '@playwright/test'

const PORT = 4393
const origin = `http://localhost:${PORT}`
/** The built site behind the real Worker, with an empty database. Build first: pnpm build. */
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'build/e2e/results',
  fullyParallel: true,
  workers: Number(process.env.WORKERS ?? 4),
  timeout: 60_000,
  // Stops by itself, so that it always writes its report and closes its server.
  globalTimeout: Number(process.env.LIMIT ?? 270) * 1000,
  reporter: [['line'], ['json', { outputFile: 'build/e2e/report.json' }]],
  use: { baseURL: origin, locale: 'fr-FR', serviceWorkers: 'block', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /pages|keep|service|journey|promises/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /pages|keep|service|journey|promises/ },
  ],
  webServer: {
    command: `rm -rf ../../build/e2e/state && npx wrangler d1 migrations apply movepedia --local --persist-to ../../build/e2e/state && npx wrangler dev --local --infer-origin-from-routes=false --port ${PORT} --persist-to ../../build/e2e/state --var ORIGIN:${origin}`,
    cwd: 'apps/api',
    url: `${origin}/api/health`,
    timeout: 90_000,
    reuseExistingServer: false,
  },
})
