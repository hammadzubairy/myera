import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'dialogs-gender-ux');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `dialogs.gender.${Date.now()}@example.com`;
const password = 'MyEraAudit123!';

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved', file);
}

async function goto(page, route) {
  for (const url of [`${APP}${route}`, `${APP}/(tabs)${route}`]) {
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
      await page.waitForTimeout(2000);
      return;
    } catch (e) {
      console.warn('goto', url, e.message);
    }
  }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  // Sign up → land on onboarding profile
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

  // Wait for profile setup
  for (let i = 0; i < 10 && !(await page.getByText(/Set up your profile/i).count()); i++) {
    await page.waitForTimeout(1000);
  }

  // Fill enough to see gender, select Female for the shot
  if (await page.getByText(/Set up your profile/i).count()) {
    await page.getByRole('textbox', { name: 'Full name' }).fill('Dialogs Tester');
    await page.getByLabel('Female').click({ force: true }).catch(async () => {
      await page.getByText('Female', { exact: true }).click({ force: true });
    });
    await page.waitForTimeout(500);
    // Scroll gender into view if needed
    await page.getByText('Gender', { exact: true }).first().scrollIntoViewIfNeeded().catch(() => undefined);
    await page.waitForTimeout(400);
    await shot(page, '01-onboarding-gender');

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

  // Regimen + schedule for injection modal
  await goto(page, '/change-dose');
  await page.waitForTimeout(1000);
  const inputs = page.locator('input');
  if (await inputs.count()) {
    await inputs.nth(0).fill('Minoxidil');
    if ((await inputs.count()) > 1) await inputs.nth(1).fill('2.5');
    await page.getByText('Save', { exact: true }).first().click();
    await page.waitForTimeout(2500);
  }

  await goto(page, '/injection-schedules');
  await page.waitForTimeout(1200);
  await page.getByText('Add a product', { exact: true }).click({ force: true });
  await page.waitForTimeout(1000);
  await page.locator('input').nth(0).fill('Minoxidil');
  await page.getByText('Entire week', { exact: true }).click({ force: true });
  await page.getByText('Save schedule', { exact: true }).click({ force: true });
  await page.waitForTimeout(2500);

  await page.evaluate(() => {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.includes('injection_popup_shown')) localStorage.removeItem(k);
    }
  });
  await page.goto(`${APP}/community`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(5000);
  await shot(page, '02-injection-equal-buttons');

  // Dismiss modal if present
  if (await page.getByText(/Got it|Next/i).count()) {
    await page.getByText(/Got it|Next/i).first().click({ force: true });
    await page.waitForTimeout(800);
  }

  // Branded AppDialog via empty measurement save
  await goto(page, '/add-measurement');
  await page.waitForTimeout(1200);
  await page.getByText('Save', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(1200);
  await shot(page, '03-branded-dialog');

  // Confirm-style branded dialog (delete post flow needs a post; use me delete account cancel)
  await goto(page, '/me');
  await page.waitForTimeout(1500);
  const del = page.getByText('Delete account', { exact: true });
  if (await del.count()) {
    await del.scrollIntoViewIfNeeded();
    await del.click({ force: true });
    await page.waitForTimeout(1200);
    await shot(page, '04-branded-confirm');
    if (await page.getByText('Cancel', { exact: true }).count()) {
      await page.getByText('Cancel', { exact: true }).first().click({ force: true });
    }
  }

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
