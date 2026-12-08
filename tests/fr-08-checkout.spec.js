const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { test: base, expect } = require('@playwright/test');
const data = require('../test-data/fr-08-checkout.json');

const backend = 'http://localhost:3000';
const checkoutPath = '/api/checkout';
const isCheckout = (response) => response.request().method() === 'POST' && new URL(response.url()).pathname === checkoutPath;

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

function createAccount(db, scenario, suffix = 'buyer') {
  const email = `${scenario.id.toLowerCase()}-${suffix}@example.invalid`;
  const { name, password } = data.account;
  const inserted = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
    .run(name, email, password, 'user');
  return { id: inserted.lastInsertRowid, name, email, password };
}

function itemsFor(db, scenario) {
  return data.carts[scenario.cart].map((line) => {
    const product = data.catalog[line.id];
    const seeded = db.prepare('SELECT name, price FROM products WHERE id = ?').get(line.id);
    expect(seeded, `Dữ liệu sản phẩm ${line.id} trong SUT`).toMatchObject(product);
    return { ...product, ...line };
  });
}

const totalOf = (items) => items.reduce((total, item) => total + item.price * item.quantity, 0);
const readAmount = (text) => Number(text.replace(/[^0-9]/g, ''));

async function signIn(page, account) {
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  const form = page.getByRole('main').locator('form');
  await form.locator('label').filter({ hasText: /^(Username|Email)$/i }).locator('..').locator('input').fill(account.email);
  await form.locator('label').filter({ hasText: /^Mật khẩu$/i }).locator('..').locator('input').fill(account.password);
  await form.getByRole('button', { name: /^(Sign In|Đăng nhập)$/i }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: `Chào, ${account.name}`, exact: true })).toBeVisible();
}

function cartRows(page) {
  return page.getByRole('main').locator('tbody tr');
}

async function expectCartRows(page, items) {
  const rows = cartRows(page);
  await expect(rows).toHaveCount(items.length);
  for (const item of items) {
    const row = rows.filter({ has: page.getByRole('cell', { name: item.name, exact: true }) });
    await expect(row.getByRole('cell').nth(2)).toHaveText(String(item.quantity));
  }
}

async function addProductsThroughWeb(page, items) {
  for (const item of items) {
    await page.getByRole('link', { name: 'EShop', exact: true }).click();
    await page.getByRole('main').locator(`a[href="/product/${item.id}"]`).click();
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: item.name, exact: true })).toBeVisible();
    await main.getByRole('spinbutton').fill(String(item.quantity));
    const add = main.getByRole('button', { name: 'Thêm vào giỏ hàng', exact: true });
    const added = main.getByRole('button', { name: 'Đã thêm', exact: true });
    await add.click();
    // HW02 records that the current product detail ignores its first click.
    if (!await added.isVisible()) await add.click();
    await expect(added).toBeVisible();
  }
  await openCart(page);
  await expectCartRows(page, items);
}

async function openCart(page) {
  await page.getByRole('navigation').getByRole('link', { name: 'Giỏ hàng', exact: true }).click();
  await expect(page).toHaveURL('/cart');
}

async function prepareCheckout(page, items, account) {
  await signIn(page, account);
  await addProductsThroughWeb(page, items);
  await page.getByRole('button', { name: 'Tiến hành thanh toán', exact: true }).click();
  await expect(page).toHaveURL('/checkout');
  await expect(page.getByRole('heading', { name: 'Xác Nhận Đơn Hàng', exact: true })).toBeVisible();
}

const confirmCheckout = (page) => page.getByRole('button', { name: 'Xác Nhận Thanh Toán', exact: true });
const successHeading = (page) => page.getByRole('heading', { name: 'Thanh toán thành công!', exact: true });

function nextAlert(page) {
  return page.waitForEvent('dialog').then(async (dialog) => {
    const message = dialog.message();
    await dialog.accept();
    return message;
  });
}

async function submitCheckout(page) {
  const [response] = await Promise.all([page.waitForResponse(isCheckout), confirmCheckout(page).click()]);
  expect(response.status(), 'Checkout trả HTTP 200').toBe(200);
  await expect(successHeading(page)).toBeVisible();
  const { orderId } = await response.json();
  expect(Number.isInteger(orderId), 'Checkout trả mã đơn').toBe(true);
  return orderId;
}

function userOrders(db, account) {
  return db.prepare('SELECT id, user_id, total_amount FROM orders WHERE user_id = ? ORDER BY id').all(account.id);
}

const numberOfOrders = (db) => db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;

async function signedInToken(page) {
  const token = await page.evaluate(() => localStorage.getItem('token'));
  expect(typeof token === 'string' && token.split('.').length === 3, 'JWT của tài khoản thử').toBe(true);
  return token;
}

async function getAccountData(request, endpoint, token) {
  const response = await request.get(`${backend}${endpoint}`, { headers: { Authorization: `Bearer ${token}` } });
  expect(response.status(), `Đọc ${endpoint}`).toBe(200);
  return response.json();
}

const orderHistory = (request, token) => getAccountData(request, '/api/orders/my-orders', token);
const apiCart = (request, token) => getAccountData(request, '/api/cart', token);

async function signInFixture(request, account) {
  const response = await request.post(`${backend}/api/login`, { data: { email: account.email, password: account.password } });
  expect(response.status(), 'Đăng nhập tài khoản đối chứng').toBe(200);
  const session = await response.json();
  expect(session.user.id).toBe(account.id);
  expect(typeof session.token === 'string' && session.token.split('.').length === 3).toBe(true);
  return session.token;
}

async function seedApiCart(request, token, items) {
  for (const item of items) {
    const response = await request.post(`${backend}/api/cart`, {
      headers: { Authorization: `Bearer ${token}` },
      data: item,
    });
    expect(response.status(), 'Chuẩn bị giỏ API').toBe(200);
  }
  const cart = await apiCart(request, token);
  expect(cart).toEqual(items);
  return cart;
}

function expectNewOrder(db, account, orderId, amount, before) {
  expect(userOrders(db, account), 'Đơn mới thuộc tài khoản và lưu đúng tổng').toEqual([
    ...before,
    { id: orderId, user_id: account.id, total_amount: amount },
  ]);
}

async function expectTotal(page, items) {
  const total = page.getByRole('main').getByText(/^Tổng thanh toán:/);
  await expect(total).toBeVisible();
  expect(readAmount(await total.innerText()), 'Tổng tính độc lập từ giá × số lượng').toBe(totalOf(items));
}

test.describe('FR-08 — Tổng kết giỏ và thanh toán hợp lệ', () => {
  for (const scenario of data.checkoutCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const account = createAccount(db, scenario);
      const items = itemsFor(db, scenario);
      await prepareCheckout(page, items, account);

      if (scenario.check === 'items') {
        const lines = page.getByRole('heading', { name: 'Sản phẩm:', exact: true }).locator('..').getByRole('listitem');
        await expect(lines).toHaveCount(items.length);
        for (const item of items) {
          const line = lines.filter({ hasText: `${item.name} x ${item.quantity} —` });
          await expect(line).toHaveCount(1);
          expect(readAmount((await line.innerText()).split('—')[1])).toBe(item.price * item.quantity);
        }
        return;
      }

      await expectTotal(page, items);
      if (scenario.check === 'readOnly') {
        const field = page.getByText('Tổng tiền thanh toán (VND):', { exact: true }).locator('..').locator('input');
        if (await field.count()) await expect(field, 'Tổng chỉ đọc theo FR-08').not.toBeEditable({ timeout: 2_000 });
      }
      if (scenario.check === 'purchase') {
        const before = userOrders(db, account);
        const orderId = await submitCheckout(page);
        expectNewOrder(db, account, orderId, totalOf(items), before);
      }
    });
  }
});

test.describe('FR-08 — Điều kiện đăng nhập và xử lý thất bại', () => {
  for (const scenario of data.rejectionCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const items = itemsFor(db, scenario);
      const before = numberOfOrders(db);

      if (scenario.check === 'guest') {
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        await addProductsThroughWeb(page, items);
        const [message] = await Promise.all([
          nextAlert(page),
          page.getByRole('button', { name: 'Tiến hành thanh toán', exact: true }).click(),
        ]);
        expect(message).toBe(scenario.expectedMessage);
        await expect(page).toHaveURL('/login');
      } else {
        test.info().annotations.push({ type: 'Controlled failure', description: 'Playwright route returns HTTP 500 before checkout reaches the backend.' });
        const account = createAccount(db, scenario);
        await prepareCheckout(page, items, account);
        await page.route(`${backend}${checkoutPath}`, async (route) => {
          if (route.request().method() !== 'POST') {
            await route.continue();
            return;
          }
          await route.fulfill({
            status: scenario.simulatedStatus,
            headers: { 'access-control-allow-origin': new URL(page.url()).origin },
            json: { error: scenario.simulatedError },
          });
        });
        const [message, response] = await Promise.all([
          nextAlert(page), page.waitForResponse(isCheckout), confirmCheckout(page).click(),
        ]);
        expect(response.status()).toBe(scenario.simulatedStatus);
        expect(message).toContain(scenario.simulatedError);
        await expect(page).toHaveURL('/checkout');
      }

      await expect(successHeading(page)).toBeHidden();
      expect(numberOfOrders(db), 'Không phát sinh đơn').toBe(before);
      await openCart(page);
      await expectCartRows(page, items);
    });
  }
});

test.describe('FR-08 — Đối chiếu lịch sử đơn sau thanh toán Web', () => {
  for (const scenario of data.historyCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const account = createAccount(db, scenario);
      const items = itemsFor(db, scenario);
      await prepareCheckout(page, items, account);
      const token = await signedInToken(page);
      const before = await orderHistory(page.request, token);

      const orderId = await submitCheckout(page);
      const after = await orderHistory(page.request, token);
      expect(after).toHaveLength(before.length + 1);
      expect(after.find((order) => order.id === orderId)).toMatchObject({
        id: orderId, user_id: account.id, total_amount: totalOf(items),
      });
      expect(after).toEqual(expect.arrayContaining(before));
    });
  }
});

test.describe('FR-08 — Xóa giỏ sau thanh toán và cô lập theo tài khoản', () => {
  for (const scenario of data.cartCases) {
    test(`${scenario.id} — ${scenario.title}`, async ({ page, db }) => {
      test.info().annotations.push({ type: 'HW02', description: scenario.id });
      const account = createAccount(db, scenario);
      const items = itemsFor(db, scenario);
      await prepareCheckout(page, items, account);
      const before = userOrders(db, account);

      if (scenario.check === 'web') {
        const orderId = await submitCheckout(page);
        expectNewOrder(db, account, orderId, totalOf(items), before);
        await page.getByRole('button', { name: 'Quay lại trang chủ', exact: true }).click();
        await openCart(page);
        await expect(cartRows(page), 'Giỏ Web phải rỗng trong cùng phiên').toHaveCount(0, { timeout: 2_000 });
        await expect(page.getByRole('heading', { name: 'Giỏ hàng của bạn đang trống', exact: true })).toBeVisible();
        return;
      }

      const request = page.request;
      const buyerToken = await signedInToken(page);
      await seedApiCart(request, buyerToken, items);
      if (scenario.check === 'isolation') {
        const other = createAccount(db, scenario, 'comparison');
        const otherItems = itemsFor(db, { cart: scenario.comparisonCart });
        const otherToken = await signInFixture(request, other);
        const otherCart = await seedApiCart(request, otherToken, otherItems);
        const insertOrder = db.prepare('INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)');
        insertOrder.run(account.id, totalOf(items), 'pending');
        insertOrder.run(other.id, totalOf(otherItems), 'pending');
        const priorBuyerOrders = userOrders(db, account);
        const priorOtherOrders = await orderHistory(request, otherToken);
        expect(priorOtherOrders).toHaveLength(1);

        const orderId = await submitCheckout(page);
        expectNewOrder(db, account, orderId, totalOf(items), priorBuyerOrders);
        expect(await orderHistory(request, otherToken), 'Đơn của tài khoản đối chứng giữ nguyên').toEqual(priorOtherOrders);
        expect(await apiCart(request, otherToken), 'Giỏ tài khoản đối chứng giữ nguyên').toEqual(otherCart);
      } else {
        const orderId = await submitCheckout(page);
        expectNewOrder(db, account, orderId, totalOf(items), before);
      }
      expect(await apiCart(request, buyerToken), 'Giỏ API của người mua phải rỗng').toEqual([]);
    });
  }
});
