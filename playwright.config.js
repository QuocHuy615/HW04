const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const sandbox = process.env.HW04_SUT_SANDBOX;
const runAt = process.env.HW04_RUN_AT;
const feature = process.env.HW04_FEATURE;
const frontend = process.env.HW04_FRONTEND ?? 'frontend-web';
const runBy = 'Run by: 23120272';
const port = frontend === 'frontend-admin' ? 5174 : 5173;
const baseURL = `http://127.0.0.1:${port}`;

if (!sandbox || !runAt || !feature) {
  throw new Error('Use npm run test:fr-02, test:fr-08, or test:fr-13 to start an isolated EShop.');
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
      title: [`HW04 ${feature}`, runBy, runAt].join(' | '),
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
      command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port ${port} --strictPort`,
      cwd: path.join(sandbox, frontend),
      url: baseURL,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
