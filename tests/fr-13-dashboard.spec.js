const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { test: base, expect } = require('@playwright/test');
const data = require('../test-data/fr-13-dashboard.json');

const isOrderList = (response) => response.request().method() === 'GET'
  && new URL(response.url()).pathname === '/api/admin/orders';

const test = base.extend({
  db: async ({}, use) => {
    const db = new DatabaseSync(path.join(process.env.HW04_SUT_SANDBOX, 'backend', 'database.sqlite'));
    db.exec('PRAGMA busy_timeout = 2000');
    try {
      await use(db);
    } finally {
      db.close();
    }
  },
});

async function withScenario(db, scenario, run) {
  const orders = [];
  const accounts = new Map();
  const insertUser = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
  const insertOrder = db.prepare('INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)');
  const deleteOrder = db.prepare('DELETE FROM orders WHERE id = ?');
  const deleteUser = db.prepare('DELETE FROM users WHERE id = ?');
  const accountFor = (key) => {
    if (!accounts.has(key)) {
      const account = data.accounts[key];
      const email = `${scenario.id.toLowerCase()}-${key.toLowerCase()}@example.invalid`;
      const inserted = insertUser.run(account.name, email, account.password, account.role);
      accounts.set(key, { ...account, id: inserted.lastInsertRowid, email });
    }
    return accounts.get(key);
  };

  expect(db.prepare('SELECT COUNT(*) AS total FROM orders').get().total, 'Sandbox bắt đầu không có đơn').toBe(0);
  try {
    const input = scenario.orders ?? data.orderSets[scenario.orderSet];
    for (const [index, row] of input.entries()) {
      const owner = accountFor(row.owner);
      const status = index < (scenario.deliveredCount ?? 0) ? 'delivered' : row.status;
      const inserted = insertOrder.run(owner.id, row.amount, status);
      orders.push({ id: inserted.lastInsertRowid, user_id: owner.id, total_amount: row.amount, status, key: row.key });
    }
    await run(orders, accountFor);
  } finally {
    for (const order of orders) deleteOrder.run(order.id);
    for (const account of accounts.values()) deleteUser.run(account.id);
  }
}

async function fillLogin(page, account) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Admin Login', exact: true }).waitFor();
  await page.getByPlaceholder('Email', { exact: true }).fill(account.email);
  await page.getByPlaceholder('Password', { exact: true }).fill(account.password);
}

const loginButton = (page) => page.getByRole('button', { name: 'Login', exact: true });

async function openDashboard(page, account) {
  await fillLogin(page, account);
  const [response] = await Promise.all([page.waitForResponse(isOrderList), loginButton(page).click()]);
  return response;
}

const dashboard = (page) => page.getByRole('heading', { name: 'Dashboard', exact: true });
const metricValue = (page, heading) => page.getByRole('heading', { name: heading, exact: true }).locator('..').locator('p');
const revenueLabel = 'Tổng doanh thu (Delivered)';
const countLabel = 'Tổng số đơn hàng';

async function checkDashboard(page, response, orders, phase = 'Dashboard') {
  expect(response.status(), `${phase}: tải danh sách đơn`).toBe(200);
  const result = (await response.json()).map(({ id, user_id, total_amount, status }) => ({ id, user_id, total_amount, status }));
  const expected = orders.map(({ key, ...order }) => order);
  expect(result.sort((a, b) => a.id - b.id), `${phase}: API trả đúng các đơn từ fixture`).toEqual(expected);
  await expect(dashboard(page)).toBeVisible();
  await expect(metricValue(page, countLabel), `${phase}: đếm mọi trạng thái đơn`).toHaveText(String(orders.length));

  const revenue = await metricValue(page, revenueLabel).innerText();
  expect(revenue, `${phase}: doanh thu hiển thị số tiền VND`).toMatch(/^\d+(?:[,.\s]\d{3})*\s*₫$/u);
  const actual = Number(revenue.replace(/[^0-9]/g, ''));
  const wanted = orders.filter((order) => order.status === 'delivered').reduce((sum, order) => sum + order.total_amount, 0);
  expect.soft(actual, `${phase}: mỗi đơn đã giao chỉ được cộng một lần`).toBe(wanted);
  return actual;
}

function dashboardCases(title, scenarios) {
  test.describe(title, () => {
    for (const scenario of scenarios) {
      test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
        test.info().annotations.push({ type: 'HW02', description: scenario.id });
        await withScenario(db, scenario, async (orders, accountFor) => {
          const response = await openDashboard(page, accountFor('admin'));
          await checkDashboard(page, response, orders);
        });
      });
    }
  });
}

dashboardCases('FR-13 — Doanh thu và số đơn theo trạng thái', data.domainCases);
dashboardCases('FR-13 — Giá trị biên của Dashboard', data.boundaryCases);

async function completeOrder(page, order, change) {
  await page.getByText('Đơn hàng', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Quản lý Đơn hàng', exact: true })).toBeVisible();
  const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name: `#${order.id}`, exact: true }) });
  const [response] = await Promise.all([
    page.waitForResponse((res) => res.request().method() === 'PUT' && new URL(res.url()).pathname === `/api/admin/orders/${order.id}/status`),
    row.getByRole('button', { name: change.button, exact: true }).click(),
  ]);
  expect(response.status(), 'Admin hoàn thành đơn theo luồng hợp lệ').toBe(200);
  // Let the Orders tab finish its own refresh before listening for the Dashboard reload.
  await expect(row.getByRole('cell', { name: change.statusLabel, exact: true })).toBeVisible();
}

test.describe('FR-13 — Cập nhật doanh thu sau thay đổi đơn', () => {
  for (const scenario of data.changeCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      await withScenario(db, scenario, async (orders, accountFor) => {
        // Keep both order-list reads uncached so each can be checked against its fixture.
        await page.route('http://localhost:3000/api/admin/orders', (route) => route.continue());
        const initial = await openDashboard(page, accountFor('admin'));
        const before = await checkDashboard(page, initial, orders, 'Trước thay đổi');
        const change = scenario.change;
        const order = orders.find((item) => item.key === change.key);
        expect(order, 'Đơn cần thay đổi có trong bộ fixture').toBeDefined();

        if (change.button) {
          await completeOrder(page, order, change);
          order.status = change.status;
        } else {
          db.prepare('UPDATE orders SET total_amount = ? WHERE id = ?').run(change.amount, order.id);
          order.total_amount = change.amount;
        }
        const saved = db.prepare('SELECT total_amount, status FROM orders WHERE id = ?').get(order.id);
        expect(saved).toMatchObject({ total_amount: order.total_amount, status: order.status });

        const [response] = await Promise.all([
          page.waitForResponse(isOrderList),
          page.reload({ waitUntil: 'domcontentloaded' }),
        ]);
        const after = await checkDashboard(page, response, orders, 'Sau thay đổi');
        expect.soft(after - before, 'Chênh lệch doanh thu do thay đổi đơn').toBe(change.delta);
      });
    });
  }
});

test.describe('FR-13 — Điều kiện truy cập qua form Web Admin', () => {
  for (const scenario of data.accessCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      await withScenario(db, scenario, async (_, accountFor) => {
        if (scenario.account) {
          const account = accountFor(scenario.account);
          await fillLogin(page, account);
          const notice = page.waitForEvent('dialog').then(async (dialog) => {
            const message = dialog.message();
            await dialog.accept();
            return message;
          });
          const [response, message] = await Promise.all([
            page.waitForResponse((res) => res.request().method() === 'POST' && new URL(res.url()).pathname === '/api/login'),
            notice,
            loginButton(page).click(),
          ]);
          expect(response.status(), 'Tài khoản thử đã được xác thực').toBe(200);
          expect((await response.json()).user.role).toBe(account.role);
          expect(message, 'Web Admin thông báo từ chối vai trò người mua').toBe(scenario.notice);
        } else {
          await page.goto('/', { waitUntil: 'domcontentloaded' });
        }

        await expect(page.getByRole('heading', { name: 'Admin Login', exact: true })).toBeVisible();
        await expect(dashboard(page)).toBeHidden();
        await expect(metricValue(page, countLabel)).toBeHidden();
        expect(await page.evaluate(() => localStorage.getItem('adminToken') === null), 'Trình duyệt chưa có phiên Admin').toBe(true);
      });
    });
  }
});
