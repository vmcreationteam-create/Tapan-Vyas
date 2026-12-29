import { expect, test } from '@playwright/test';

const SITE = 'https://www.tapanvyas.com';
const FORM_URL = 'https://script.google.com/**';

// Tests must never reach the real contact form, which sends real email.
test.beforeEach(async ({ page }) => {
  await page.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort());
  await page.addInitScript(() => localStorage.getItem('analytics-choice') ?? localStorage.setItem('analytics-choice', 'declined'));
});

test('every page exists and has no broken links', async ({ request }) => {
  test.setTimeout(90_000);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(SITE, '') || '/');
  expect(pages).toEqual(expect.arrayContaining(['/', '/portfolio', '/about', '/services', '/contact']));

  const titles = new Set();
  const links = new Set();
  for (const path of pages) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const html = await res.text();
    expect(html.match(/<h1/g), `${path} has one main heading`).toHaveLength(1);
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    for (const [, link] of html.matchAll(/(?:src|href)="(\/[^"#]*)/g)) links.add(link);
  }
  expect(titles.size, 'every page has its own title').toBe(pages.length);

  for (const link of links) {
    const res = await request.head(link);
    expect(res.status(), link).toBe(200);
    if (link.startsWith('/portfolio/')) expect(pages, 'film is in the sitemap').toContain(link);
  }
});

test('unknown addresses give a 404', async ({ request }) => {
  for (const path of ['/nope', '/portfolio/nope', '/.env']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

for (const [device, viewport] of [['phone', { width: 390, height: 844 }], ['computer', { width: 1440, height: 900 }]]) {
  test.describe(device, () => {
    test.use({ viewport });
    for (const path of ['/', '/portfolio', '/services', '/about', '/contact', '/portfolio/lakiro']) {
      test(`${path} opens, fits and scrolls to the end`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, 'sideways overflow').toBeLessThanOrEqual(0);

        await page.mouse.move(viewport.width / 2, viewport.height / 2);
        await expect(async () => {
          await page.mouse.wheel(0, 3000);
          const left = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
          expect(left).toBeLessThan(5);
        }).toPass({ timeout: 20_000, intervals: [250] });
        expect(errors).toEqual([]);
      });
    }
  });
}

test('Back returns to the same place on the page', async ({ page }) => {
  await page.goto('/portfolio');
  const film = page.locator('a[href^="/portfolio/"]').nth(8);
  await film.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(200);
  await film.click();
  await expect(page).toHaveURL(/\/portfolio\/.+/);
  await page.waitForTimeout(1000);
  await page.goBack();
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(60);
});

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
    await page.getByLabel('Name').fill('Test Person');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Project type').selectOption('Web series');
    await page.getByLabel('Subject').fill('Hello');
    await page.getByLabel('Message').fill('A test message');
  });

  test('sends the message and says so', async ({ page }) => {
    let sent;
    await page.route(FORM_URL, (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: { result: 'success' }, headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByText('Message sent.')).toBeVisible();
    expect(sent).toEqual({ name: 'Test Person', email: 'test@example.com', subject: 'Web series: Hello', message: 'A test message' });
  });

  test('drops messages from bots that fill the hidden field', async ({ page }) => {
    let requests = 0;
    await page.route(FORM_URL, (route) => { requests += 1; return route.abort(); });
    await page.locator('#leave_blank').fill('spam', { force: true });
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByText('Message sent.')).toBeVisible();
    expect(requests).toBe(0);
  });
});
