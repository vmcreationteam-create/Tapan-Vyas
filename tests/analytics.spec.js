import { expect, test } from '@playwright/test';

const LIVE = 'https://www.tapanvyas.com';
const COPY = 'http://127.0.0.1:4802';

// Shows the built site at the live address, and records Analytics without letting it load.
async function open(page, address) {
  const loads = [];
  await page.route((url) => url.hostname !== '127.0.0.1', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === LIVE) return route.fulfill({ response: await route.fetch({ url: COPY + url.pathname }) });
    if (url.hostname.includes('google')) loads.push(url.href);
    return route.abort();
  });
  await page.goto(`${address}/about`);
  return loads;
}

const bar = (page) => page.getByRole('region', { name: 'Cookie choice' });

test('Analytics loads only after Accept, and the choice is remembered', async ({ page }) => {
  const loads = await open(page, LIVE);
  await expect(bar(page)).toBeVisible();
  await page.waitForTimeout(500);
  expect(loads).toEqual([]);

  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(bar(page)).toBeHidden();
  await expect.poll(() => loads.length).toBe(1);
  expect(loads[0]).toContain('gtag/js?id=G-');

  await page.reload();
  await expect.poll(() => loads.length).toBe(2);
  await expect(bar(page)).toBeHidden();
});

test('Decline keeps Analytics off until the visitor changes their mind', async ({ page }) => {
  const loads = await open(page, LIVE);
  await page.getByRole('button', { name: 'Decline' }).click();
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await expect(bar(page)).toBeHidden();
  expect(loads).toEqual([]);

  await page.getByRole('button', { name: 'Cookie settings' }).click();
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect.poll(() => loads.length).toBe(1);
});

test('test copies of the site never load Analytics', async ({ page }) => {
  const loads = await open(page, COPY);
  await page.getByRole('button', { name: 'Accept' }).click();
  await page.waitForTimeout(500);
  expect(loads).toEqual([]);
});
