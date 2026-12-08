const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { setTimeout: delay } = require('node:timers/promises');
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
  const lockedUntil = account.lockOffsetSeconds == null
    ? null
    : new Date(Date.now() + account.lockOffsetSeconds * 1000).toISOString();
  db.prepare('INSERT INTO users (name, email, password, role, login_attempts, locked_until) VALUES (?, ?, ?, ?, ?, ?)')
    .run(account.name, account.email, account.password, 'user', account.attempts ?? 0, lockedUntil);
  return { ...account, lockedUntil };
}

function accountFor(db, scenario) {
  return addAccount(db, {
    ...data.account,
    ...scenario.account,
    email: `${scenario.id.toLowerCase()}@example.invalid`,
  });
}

function loginState(db, account) {
  return { ...db.prepare('SELECT login_attempts AS attempts, locked_until AS lockedUntil FROM users WHERE email = ?')
    .get(account.email) };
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

async function expectRejected(page, response) {
  expect(response.status(), 'HTTP từ chối đăng nhập').toBeGreaterThanOrEqual(400);
  expect(response.status(), 'Phản hồi không có lỗi server').toBeLessThan(500);
  const body = await response.json();
  expect(Boolean(body.token), 'Không cấp JWT').toBe(false);
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('main').getByText(data.messages.rejected, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('token') === null), 'Không lưu JWT').toBe(true);
  return body.error;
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
          page.reload({ waitUntil: 'domcontentloaded' }),
        ]);
        const profileStatus = profileResponse.status();
        expect(scenario.expected.profileStatuses, 'Phản hồi hồ sơ khi tải lại').toContain(profileStatus);
        const headers = await profileResponse.request().allHeaders();
        // A 304 has no JSON body. The rendered profile verifies the representation in either case.
        if (profileStatus === 200) {
          expect((await profileResponse.json()).email).toBe(account.email);
        }
        expect(headers.authorization === `Bearer ${token}`, 'Yêu cầu hồ sơ gửi đúng Bearer JWT').toBe(true);
        expect(await page.evaluate((savedToken) => localStorage.getItem('token') === savedToken, token), 'JWT giữ nguyên sau tải lại').toBe(true);
        await page.getByRole('navigation').getByRole('link', { name: `Chào, ${account.name}`, exact: true }).click();
        await expect(page).toHaveURL('/profile');
        await expect(page.getByRole('main').getByText('Email (Không đổi)', { exact: true }).locator('..').locator('input'))
          .toHaveValue(account.email);
      }
    });
  }
});

test.describe('FR-02 — Dữ liệu đăng nhập và trạng thái tài khoản', () => {
  for (const scenario of data.accountCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const login = await openForm(page);
      const account = accountFor(db, scenario);
      const initial = loginState(db, account);
      const errors = [];

      for (const attempt of scenario.attempts) {
        const current = attempt.secondAccount ? accountFor(db, {
          id: `${scenario.id}-secondary`, account: scenario.secondAccount,
        }) : account;
        const response = await submitLogin(page, login, attempt.email ?? current.email, attempt.password ?? current.password);
        if (attempt.outcome === 'signedIn') {
          await expectSession(page, response, current);
        } else {
          errors.push(await expectRejected(page, response));
        }
      }

      if (scenario.sameError) {
        expect(errors[0], 'Phản hồi lỗi là chuỗi có nội dung').toEqual(expect.any(String));
        expect(errors[0].trim().length).toBeGreaterThan(0);
        expect(errors[1], 'Cùng một lỗi cho email không tồn tại và mật khẩu sai').toBe(errors[0]);
      }
      if (scenario.expectedState === 'unchanged') {
        expect(loginState(db, account)).toEqual(initial);
      } else if (scenario.expectedState) {
        await expect.poll(() => loginState(db, account), { timeout: 2_000, message: 'Trạng thái tài khoản sau thao tác' })
          .toEqual(scenario.expectedState);
      }
    });
  }
});

test.describe('FR-02 — Ngưỡng và thời hạn khóa', () => {
  for (const scenario of data.thresholdCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const login = await openForm(page);
      const account = accountFor(db, scenario);

      for (const [index, expected] of scenario.steps.entries()) {
        const before = loginState(db, account);
        const response = await submitLogin(page, login, account.email, scenario.wrongPassword);
        await expectRejected(page, response);
        await expect.poll(() => loginState(db, account), { timeout: 2_000 }).not.toEqual(before);
        const actual = loginState(db, account);
        expect.soft(actual.attempts, `Bộ đếm sau lần sai thứ ${index + 1}`).toBe(expected.attempts);
        // Stop the sequence if actual lockout prevents testing the intended next transition.
        expect(actual.lockedUntil !== null, `Trạng thái khóa sau lần sai thứ ${index + 1}`).toBe(expected.locked);
      }

      const correctPassword = await submitLogin(page, login, account.email, account.password);
      if (scenario.expectedAfter === 'signedIn') {
        await expectSession(page, correctPassword, account);
      } else {
        await expectRejected(page, correctPassword);
      }
    });
  }

  const scenario = data.durationCase;
  test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
    test.setTimeout((scenario.retryAfterSeconds + 20) * 1000);
    test.info().annotations.push({ type: 'HW02', description: scenario.id });
    const login = await openForm(page);
    const account = accountFor(db, scenario);

    const before = Date.now();
    const response = await submitLogin(page, login, account.email, scenario.wrongPassword);
    const after = Date.now();
    await expectRejected(page, response);
    await expect.poll(() => loginState(db, account).lockedUntil, { timeout: 2_000 }).toEqual(expect.any(String));
    const lockEndsAt = Date.parse(loginState(db, account).lockedUntil);
    const expectedMs = scenario.expectedLockSeconds * 1000;
    const minMs = lockEndsAt - after;
    const maxMs = lockEndsAt - before;
    const duration = `${minMs}–${maxMs} ms`;
    test.info().annotations.push({ type: 'Khoảng thời gian khóa quan sát được', description: duration });
    expect.soft(minMs <= expectedMs && expectedMs <= maxMs, `Thời hạn khóa quan sát được ${duration}, mong đợi ${expectedMs} ms`).toBe(true);

    // Measure the specified elapsed time on the real server clock.
    const retryAt = after + scenario.retryAfterSeconds * 1000;
    await delay(Math.max(0, retryAt - Date.now()));
    const correctPassword = await submitLogin(page, login, account.email, account.password);
    await expectSession(page, correctPassword, account);
  });
});
