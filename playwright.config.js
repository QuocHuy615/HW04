const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const sandbox = process.env.HW04_SUT_SANDBOX;
const runAt = process.env.HW04_RUN_AT;
const runBy = 'Run by: 23120272';
const baseURL = 'http://127.0.0.1:5173';

if (!sandbox || !runAt) {
  throw new Error('Use npm run test:fr-02 to start an isolated EShop and generate run metadata.');
}

module.exports = defineConfig({
  testDir: './tests',
  outputDir: process.env.HW04_TEST_OUTPUT,
  workers: 1,
  retries: 0,
  timeout: 20_000,
  metadata: { runBy, runAt, runner: 'Playwright CLI (invoked by OpenAI Codex for HW04)' },
  reporter: [
    ['list'],
    ['html', {
      title: ['HW04 FR-02', runBy, runAt].join(' | '),
      outputFolder: process.env.HW04_REPORT_DIR,
      open: 'never',
    }],
    ['json', { outputFile: process.env.HW04_TEST_OUTPUT + '.json' }],
  ],
  use: { baseURL, screenshot: 'only-on-failure' },
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({ name: browserName, use: { browserName } })),
  webServer: [
    {
      command: 'node server.js',
      cwd: path.join(sandbox, 'backend'),
      url: 'http://localhost:3000/api/products',
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort',
      cwd: path.join(sandbox, 'frontend-web'),
      url: baseURL + '/login',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
