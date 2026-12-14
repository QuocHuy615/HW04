const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');

const root = path.resolve(__dirname, '..');
const sut = path.resolve(process.env.ESHOP_SUT_DIR || path.join(root, '..', 'eshop-sut'));
const browsers = ['chromium', 'firefox', 'webkit'];
const features = {
  'fr-02': { spec: 'tests/fr-02-login.spec.js', casePrefix: 'A-FR02' },
  'fr-08': { spec: 'tests/fr-08-checkout.spec.js', casePrefix: 'B-FR08' },
  'fr-13': { spec: 'tests/fr-13-dashboard.spec.js', casePrefix: 'C-FR13', frontend: 'frontend-admin' },
};
const [feature, ...args] = process.argv.slice(2);
if (!Object.hasOwn(features, feature)) throw new Error(`Select one of: ${Object.keys(features).join(', ')}.`);
const suite = features[feature];
const frontend = suite.frontend ?? 'frontend-web';
const { values: { smoke, case: caseId }, positionals: requested } = parseArgs({
  args,
  options: { smoke: { type: 'boolean' }, case: { type: 'string' } },
  allowPositionals: true,
});
if (requested.length > 1 || requested.some((browser) => !browsers.includes(browser))) {
  throw new Error(`Usage: npm run test:${feature} -- [chromium|firefox|webkit] [--smoke]`);
}
if (caseId && (!smoke || !new RegExp(`^${suite.casePrefix}-(DT|BVA|DIAG)-\\d{3}$`).test(caseId))) {
  throw new Error('Provide a HW02 case ID with --case and use it together with --smoke.');
}

const components = {
  backend: ['server.js', 'database.js', 'package.json'],
  [frontend]: ['index.html', 'package.json', 'vite.config.js', 'postcss.config.js', 'tailwind.config.js', 'src', 'public'],
};

for (const component of Object.keys(components)) {
  if (!fs.existsSync(path.join(sut, component, 'node_modules'))) {
    throw new Error('Install dependencies in ' + path.join(sut, component) + ' before running HW04.');
  }
}

function copySut(sandbox) {
  for (const [component, entries] of Object.entries(components)) {
    const source = path.join(sut, component);
    const target = path.join(sandbox, component);
    fs.mkdirSync(target);
    for (const entry of entries) {
      fs.cpSync(path.join(source, entry), path.join(target, entry), { recursive: true });
    }
    fs.symlinkSync(path.join(source, 'node_modules'), path.join(target, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir');
  }
}

const tempRoot = fs.realpathSync(os.tmpdir());
const tempPrefix = `hw04-${feature}-`;
for (const browser of requested.length ? requested : browsers) {
  const sandbox = fs.mkdtempSync(path.join(tempRoot, tempPrefix));
  try {
    copySut(sandbox);
    const runAt = new Date().toISOString();
    const runId = runAt.replace(/[:.]/g, '-');
    const raw = path.join(root, 'test-results', feature, browser, runId);
    const reportBase = smoke ? path.join(root, 'test-results', 'smoke') : path.join(root, 'evidence', 'html');
    const report = path.join(reportBase, feature, browser, runId);
    console.log([browser, runAt, report].join(' | '));

    const cli = [
      require.resolve('@playwright/test/cli'), 'test', suite.spec, '--project', browser,
    ];
    if (caseId) cli.push('--grep', caseId);
    const result = spawnSync(process.execPath, cli, {
      cwd: root,
      stdio: 'inherit',
      env: {
        ...process.env,
        HW04_FEATURE: feature.toUpperCase(),
        HW04_FRONTEND: frontend,
        HW04_SUT_SANDBOX: sandbox,
        HW04_RUN_AT: runAt,
        HW04_TEST_OUTPUT: raw,
        HW04_REPORT_DIR: report,
      },
    });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exitCode = 1;
  } finally {
    if (path.dirname(sandbox) !== tempRoot || !path.basename(sandbox).startsWith(tempPrefix)) {
      throw new Error('Unexpected sandbox path: ' + sandbox);
    }
    fs.rmSync(sandbox, { recursive: true, force: true, maxRetries: 3 });
  }
}
