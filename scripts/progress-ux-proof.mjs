import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'progress-ux-fixes');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `progress.ux.${Date.now()}@example.com`;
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

async function ensureRegimen(page) {
  await goto(page, '/change-dose');
  await page.waitForTimeout(1000);
  const med = page.getByRole('textbox', { name: /medication|product|name/i }).first();
  if (await med.count()) {
    await med.fill('Minoxidil');
  } else {
    const inputs = page.locator('input');
    if (await inputs.count()) await inputs.nth(0).fill('Minoxidil');
  }
  const amount = page.getByRole('textbox', { name: /amount|dose|mg/i }).first();
  if (await amount.count()) {
    await amount.fill('2.5');
  }
  const save = page.getByText(/Save|Start|Continue/i).first();
  if (await save.count()) {
    await save.click({ force: true });
    await page.waitForTimeout(2500);
  }
}

async function ensureScheduleToday(page) {
  await goto(page, '/injection-schedules');
  await page.waitForTimeout(1000);
  await page.getByText('Add a product', { exact: true }).click({ force: true });
  await page.waitForTimeout(1000);
  await page.locator('input').nth(0).fill('Minoxidil');
  await page.getByText('Entire week', { exact: true }).click({ force: true });
  await page.getByText('Save schedule', { exact: true }).click({ force: true });
  await page.waitForTimeout(2500);
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  await onboard(page);
  await ensureRegimen(page);
  await ensureScheduleToday(page);

  // Clear shown flag + reload so InjectionDayModal re-checks due schedules
  await page.evaluate(() => {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.includes('injection_popup_shown')) localStorage.removeItem(k);
    }
  });
  await page.goto(`${APP}/community`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(5000);
  await shot(page, '01-injection-day-modal');
  if (await page.getByText(/Got it|Next/i).count()) {
    await page.getByText(/Got it|Next/i).first().click({ force: true });
    await page.waitForTimeout(800);
  }

  // Weight tab only
  await goto(page, '/progress');
  await page.waitForTimeout(1500);
  await page.getByText('Weight', { exact: true }).first().click({ force: true }).catch(() => undefined);
  await page.waitForTimeout(1200);
  await shot(page, '02-progress-weight-only');

  // Measurements tab only
  await page.getByText('Measurements', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(1200);
  await shot(page, '03-progress-measurements-only');

  // Add measurement free-text
  await goto(page, '/add-measurement');
  await page.waitForTimeout(1200);
  await shot(page, '04-add-measurement-freeform');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
