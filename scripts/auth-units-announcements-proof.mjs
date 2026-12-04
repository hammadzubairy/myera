import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'auth-units-announcements');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `proof.auth.${Date.now()}@example.com`;
const password = 'MyEraAudit123!';

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved', file);
}

async function goto(page, route) {
  for (const url of [`${APP}${route}`, `${APP}/(tabs)${route}`]) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForTimeout(1800);
      return;
    } catch (e) {
      console.warn('goto', url, e.message);
    }
  }
}

async function onboard(page) {
  await page.goto(`${APP}/sign-up`, { waitUntil: 'networkidle', timeout: 180000 });
  await page.waitForTimeout(1500);
  await page.locator('input').nth(0).fill(email);
  await page.locator('input').nth(1).fill(password);
  await page.getByText('Continue', { exact: true }).first().click();
  await page.waitForTimeout(5000);
  if (page.url().includes('sign-in')) {
    await page.locator('input').nth(0).fill(email);
    await page.locator('input').nth(1).fill(password);
    await page.getByText('Sign in', { exact: true }).first().click();
    await page.waitForTimeout(5000);
  }
  if (await page.getByText(/Set up your profile/i).count()) {
    await page.getByRole('textbox', { name: 'Full name' }).fill('UX Tester');
    const feet = page.getByRole('textbox', { name: 'Height feet' });
    if (await feet.count()) {
      await feet.fill('5');
      await page.getByRole('textbox', { name: 'Height inches' }).fill('7');
    }
    await page.getByRole('textbox', { name: 'Current weight' }).fill('180');
    await page.getByRole('textbox', { name: 'Goal weight (optional)' }).fill('150');
    await page.getByText(/Finish setup/i).first().click();
    await page.waitForTimeout(5000);
  }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  // 1 — Welcome fade
  await page.goto(`${APP}/welcome`, { waitUntil: 'networkidle', timeout: 180000 }).catch(() =>
    page.goto(`${APP}/(auth)/welcome`, { waitUntil: 'networkidle', timeout: 180000 })
  );
  await page.waitForTimeout(2500);
  await shot(page, '01-welcome-fade');

  // 2 — Create account header
  await page.goto(`${APP}/sign-up`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(1500);
  await shot(page, '02-create-account-header');

  // 3 — Sign in header
  await page.goto(`${APP}/sign-in`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(1500);
  await shot(page, '03-sign-in-header');

  await onboard(page);

  // 4 — Units modal + spinner (delay PATCH)
  await goto(page, '/me');
  await page.waitForTimeout(1000);
  await page.getByText('Units', { exact: true }).first().click({ force: true }).catch(async () => {
    await page.getByText(/lb, in|kg, cm/i).first().click({ force: true });
  });
  await page.waitForTimeout(800);
  await shot(page, '04-units-modal');

  await page.route('**/me/profile', async (route) => {
    if (route.request().method() === 'PATCH') {
      await new Promise((r) => setTimeout(r, 2500));
    }
    await route.continue();
  });
  const metric = page.getByText(/Metric/i).first();
  if (await metric.count()) {
    await metric.click({ force: true });
    await page.waitForTimeout(500);
    await shot(page, '05-units-spinner');
    await page.waitForTimeout(3000);
  }

  // 5 — Announcements actions
  await goto(page, '/announcements');
  await page.waitForTimeout(2000);
  await shot(page, '06-announcements-actions');

  // Mark as Read / Clear if buttons exist
  const markBtn = page.getByText('Mark as Read', { exact: true });
  if (await markBtn.count()) {
    await markBtn.click({ force: true });
    await page.waitForTimeout(1200);
    await shot(page, '07-announcements-marked');
  }
  const clearBtn = page.getByText('Clear', { exact: true });
  if (await clearBtn.count()) {
    await clearBtn.click({ force: true });
    await page.waitForTimeout(1200);
    await shot(page, '08-announcements-cleared');
  }

  await goto(page, '/community');
  await page.waitForTimeout(2000);
  await shot(page, '09-community-badge');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
