import { expect, test } from '@playwright/test';

const CUSTOMER_EMAIL = process.env.E2E_CUSTOMER_EMAIL || 'customer@commerce.local';
const CUSTOMER_PASSWORD = process.env.E2E_CUSTOMER_PASSWORD || 'Customer1234!';

test.describe.serial('Commerce Storefront MVP E2E', () => {
  test('E2E-1: Home editorial render, catalog filter/sort, and PDP SSR JSON-LD SEO', async ({
    page,
    request,
    baseURL,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('本季精選單品').or(page.getByText('職人推薦作品'))).toBeVisible();

    // Hero image loads cleanly
    const heroImg = page.locator('section img').first();
    await expect
      .poll(async () => heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);

    // Filter & sort catalog
    await page.goto('/products?category=apparel&sort=price_desc');
    await expect(page.getByRole('heading', { name: '全系列商品' })).toBeVisible();
    await expect(page.getByText('美麗諾羊毛針織開衫')).toBeVisible();

    // Raw SSR HTML contains OG tags and schema.org Product JSON-LD
    const htmlResp = await request.get(`${baseURL}/products/heavyweight-organic-tee`);
    expect(htmlResp.ok()).toBeTruthy();
    const rawHtml = await htmlResp.text();
    expect(rawHtml).toContain('重磅有機棉短袖上衣');
    expect(rawHtml).toContain('og:title');
    expect(rawHtml).toContain('"@type":"Product"');

    // Interactive PDP loads image cleanly
    await page.goto('/products/heavyweight-organic-tee');
    await expect(page.getByRole('heading', { name: '重磅有機棉短袖上衣' })).toBeVisible();
    const pdpImg = page.locator('main img').first();
    await expect
      .poll(async () => pdpImg.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  });

  test('E2E-2: Guest cart -> register -> auto-merge -> Mock payment succeed -> PAID order', async ({
    page,
  }) => {
    const uniqueEmail = `e2e-buyer-${Date.now()}@example.com`;

    await page.goto('/products/heavyweight-organic-tee');
    await page.getByRole('button', { name: '加入購物車' }).click();

    const drawer = page.getByRole('dialog', { name: /購物車/ });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('重磅有機棉短袖上衣');
    await drawer.getByRole('link', { name: '前往結帳' }).click();

    // Should land on login with ?next=%2Fcheckout
    await expect(page).toHaveURL(/\/login\?next=/);
    await page.getByRole('link', { name: '建立新會員帳號' }).click();
    await expect(page).toHaveURL(/\/register\?next=/);

    await page.getByLabel('顯示姓名').fill('Playwright 買家');
    await page.getByLabel('電子郵件').fill(uniqueEmail);
    await page.getByLabel(/設定密碼/).fill('TestPass1234!');
    await page.getByRole('button', { name: '建立會員帳號' }).click();

    // Redirected to /checkout with guest cart merged!
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByRole('heading', { name: '填寫收件資訊與結帳' })).toBeVisible();
    await expect(page.locator('aside')).toContainText('重磅有機棉短袖上衣');

    await page.getByLabel('收件人姓名 *').fill('Playwright 買家');
    await page.getByLabel('聯絡電話 *').fill('0987654321');
    await page.getByLabel('郵遞區號 *').fill('106');
    await page.getByLabel('縣市 *').fill('台北市');
    await page.getByLabel('詳細收件地址 *').fill('大安區忠孝東路四段 1 號');
    await page.getByRole('button', { name: '前往 Mock 金流付款' }).click();

    // Redirected to payment-mock-service (:8081/checkout/ps_...)
    await expect(page).toHaveURL(/:8081\/checkout\/ps_/);
    await expect(page.getByRole('heading', { name: 'Mock Payment Simulator' })).toBeVisible();

    await page.getByRole('button', { name: '✓ 模擬付款成功' }).click();
    await expect(page.locator('#status-badge')).toContainText('SUCCEEDED');

    await page.getByRole('link', { name: '返回商店結果頁 →' }).click();
    await expect(page).toHaveURL(/\/checkout\/result\?orderId=/);

    // Polls asynchronous HMAC webhook until PAID
    await expect(page.getByText('付款成功，感謝您的訂購')).toBeVisible({ timeout: 20_000 });
    await page.getByRole('link', { name: '查看訂單詳情' }).click();
    await expect(page).toHaveURL(/\/account\/orders\//);
    await expect(page.getByText('已付款・待出貨')).toBeVisible();
    await expect(page.getByText('重磅有機棉短袖上衣')).toBeVisible();
  });

  test('E2E-3: Mock payment failure cancels order and restores SKU stock', async ({
    page,
    request,
    baseURL,
  }) => {
    // Capture initial stock of first active SKU on stoneware-pour-over-mug
    const prodBeforeResp = await request.get(`${baseURL}/api/v1/products/stoneware-pour-over-mug`);
    expect(prodBeforeResp.ok()).toBeTruthy();
    const prodBefore = (await prodBeforeResp.json()) as {
      skus: Array<{ id: string; skuCode: string; stockQty: number; isActive: boolean }>;
    };
    const targetSku = prodBefore.skus.find((s) => s.isActive && s.stockQty > 0)!;
    const stockBefore = targetSku.stockQty;

    // Login as seeded customer
    await page.goto('/login');
    await page.getByLabel('電子郵件').fill(CUSTOMER_EMAIL);
    await page.getByLabel('密碼', { exact: true }).fill(CUSTOMER_PASSWORD);
    await page.getByRole('button', { name: '登入會員' }).click();
    await expect(page).toHaveURL(/\/account$/);

    await page.goto('/products/stoneware-pour-over-mug');
    await page.getByRole('button', { name: '加入購物車' }).click();
    const drawer = page.getByRole('dialog', { name: /購物車/ });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: '前往結帳' }).click();

    await expect(page).toHaveURL(/\/checkout$/);
    await page.getByLabel('聯絡電話 *').fill('0911222333');
    await page.getByLabel('郵遞區號 *').fill('403');
    await page.getByLabel('縣市 *').fill('台中市');
    await page.getByLabel('詳細收件地址 *').fill('西區公益路 68 號');
    await page.getByRole('button', { name: '前往 Mock 金流付款' }).click();

    await expect(page).toHaveURL(/:8081\/checkout\/ps_/);
    await page.getByRole('button', { name: '✕ 模擬餘額不足' }).click();
    await expect(page.locator('#status-badge')).toContainText('FAILED');

    await page.getByRole('link', { name: '返回商店結果頁 →' }).click();
    await expect(page).toHaveURL(/\/checkout\/result\?orderId=/);
    await expect(page.getByText('付款未完成，訂單已取消並回補庫存')).toBeVisible({ timeout: 20_000 });

    // Verify stock was restored to exact original count
    await expect
      .poll(async () => {
        const resp = await request.get(`${baseURL}/api/v1/products/stoneware-pour-over-mug`);
        const json = (await resp.json()) as {
          skus: Array<{ id: string; stockQty: number }>;
        };
        return json.skus.find((s) => s.id === targetSku.id)?.stockQty;
      })
      .toBe(stockBefore);
  });

  test('E2E-4: Dark/light toggle, desktop + mobile zero overflow, and zero console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const routes = ['/', '/products', '/products/heavyweight-organic-tee', '/login', '/register'];

    await page.setViewportSize({ width: 1280, height: 800 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `desktop horizontal overflow on ${route}`).toBe(false);
    }

    // Theme toggle check
    await page.goto('/');
    await page.getByRole('button', { name: '切換為深色主題' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: '切換為淺色主題' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Mobile overflow check
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `mobile horizontal overflow on ${route}`).toBe(false);
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
