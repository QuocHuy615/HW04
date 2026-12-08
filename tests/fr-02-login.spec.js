const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { test: base, expect } = require('@playwright/test');
const data = require('../test-data/fr-02-login.json');

const loginPath = '/api/login';
const profilePath = '/api/users/me';
const isLoginRequest = (request) => request.method() === 'POST' && new URL(request.url()).pathname === loginPath;

const test = base.extend({
  db: async ({}, use) => {
    const db = new DatabaseSync(path.join(process.env.HW04_SUT_SANDBOX, 'backend', 'database.sqlite'));
    try {
      await use(db);
    } finally {
      db.close();
    }
  },
});

function addAccount(db, account) {
  db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
    .run(account.name, account.email, account.password, 'user');
  return account;
}

function accountFor(db, scenario) {
  return addAccount(db, {
    ...data.account,
    ...scenario.account,
    email: `${scenario.id.toLowerCase()}@example.invalid`,
  });
}

async function openForm(page) {
  await page.goto('/login');
  const form = page.getByRole('main').locator('form');
  // The current labels are siblings of the inputs and have no for/id association.
  return {
    form,
    email: form.locator('label').filter({ hasText: /^(Username|Email)$/i }).locator('..').locator('input'),
    password: form.locator('label').filter({ hasText: /^Mật khẩu$/i }).locator('..').locator('input'),
    submit: form.getByRole('button', { name: /^(Sign In|Đăng nhập)$/i }),
  };
}

async function submitLogin(page, login, email, password) {
  await login.email.fill(email);
  await login.password.fill(password);
  const [response] = await Promise.all([
    page.waitForResponse((response) => isLoginRequest(response.request())),
    login.submit.click(),
  ]);
  return response;
}

async function expectSession(page, response, account) {
  expect(response.status(), 'HTTP status của đăng nhập').toBe(200);
  const result = await response.json();
  expect(result.user.email).toBe(account.email);
  expect(typeof result.token === 'string' && result.token.split('.').length === 3, 'JWT được cấp').toBe(true);
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('navigation').getByText(`Chào, ${account.name}`, { exact: true })).toBeVisible();
  expect(await page.evaluate((token) => localStorage.getItem('token') === token, result.token), 'JWT được lưu').toBe(true);
  return result.token;
}

test.describe('FR-02 — Biểu mẫu và phiên đăng nhập', () => {
  for (const scenario of data.formCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const login = await openForm(page);

      if (scenario.check === 'emailType') {
        await expect(login.email, 'FR-02 yêu cầu type=email').toHaveAttribute('type', scenario.expected.type, { timeout: 2_000 });
        expect(await login.form.evaluate((form) => form.noValidate)).toBe(false);
        return;
      }

      if (scenario.check === 'nativeValidation') {
        await login.email.fill(scenario.input.email ?? data.account.emailForValidation);
        await login.password.fill(scenario.input.password ?? data.account.password);
        await login.form.evaluate((form) => {
          form.addEventListener('submit', () => { form.dataset.hw04Submitted = 'true'; });
        });
        const sent = [];
        page.on('request', (request) => {
          if (isLoginRequest(request)) sent.push(request);
        });
        await login.submit.click();
        const invalid = await login[scenario.expected.field].evaluate((input, reason) => input.validity[reason], scenario.expected.reason);
        expect.soft(invalid, `HTML5 ${scenario.expected.reason}`).toBe(true);
        expect.soft(await login.form.evaluate((form) => form.dataset.hw04Submitted), 'HTML5 chặn submit').toBeUndefined();
        expect(sent.length, 'Số yêu cầu đăng nhập tới server').toBe(0);
        return;
      }

      const account = accountFor(db, scenario);
      const response = await submitLogin(page, login, account.email, account.password);
      const token = await expectSession(page, response, account);
      if (scenario.check === 'persistedSession') {
        const [profileResponse] = await Promise.all([
          page.waitForResponse((res) => new URL(res.url()).pathname === profilePath && res.request().method() === 'GET'),
          page.reload(),
        ]);
        expect(profileResponse.status()).toBe(200);
        expect((await profileResponse.json()).email).toBe(account.email);
        const headers = await profileResponse.request().allHeaders();
        expect(headers.authorization === `Bearer ${token}`, 'Yêu cầu hồ sơ gửi đúng Bearer JWT').toBe(true);
        await expect(page.getByRole('navigation').getByText(`Chào, ${account.name}`, { exact: true })).toBeVisible();
      }
    });
  }
});
