import { defineConfig, devices } from '@playwright/test';

/**
 * Most tests use the static build, where every browser tab has its own data, so they can run
 * side by side. The "server" project checks the Node server, whose data is shared.
 * Set PW_CHANNEL=chrome or PW_CHANNEL=msedge to use an installed browser instead of a download.
 */
const STATIC_URL = 'http://localhost:4199';
const SERVER_URL = 'http://127.0.0.1:4198';
const browser = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1440, height: 900 },
  channel: process.env.PW_CHANNEL,
  // Windows and messages fade in. The checks look at them once they are complete.
  contextOptions: { reducedMotion: 'reduce' as const },
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Recording every test is slow. Use "npx playwright test --trace on" to look into a failure.
  use: { trace: 'off', screenshot: 'only-on-failure' },
  projects: [
    { name: 'static', testIgnore: 'server.spec.ts', use: { ...browser, baseURL: STATIC_URL } },
    { name: 'server', testMatch: 'server.spec.ts', fullyParallel: false, use: { ...browser, baseURL: SERVER_URL } },
  ],
  webServer: [
    {
      command: 'npm run build:static && npx vite preview --outDir dist-static --port 4199 --strictPort',
      url: STATIC_URL,
    },
    {
      command: 'npm start',
      url: `${SERVER_URL}/api/health`,
      env: { PORT: '4198', DATA_FILE: 'test-results/server-data.json' },
    },
  ],
});
