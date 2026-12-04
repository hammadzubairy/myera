import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'body-map-measurements');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `bodymap.${Date.now()}@example.com`;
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

  await page.goto(`${APP}/sign-up?t=${Date.now()}`, { waitUntil: 'networkidle', timeout: 180000 });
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
    await page.getByRole('textbox', { name: 'Full name' }).fill('Body Map Tester');
    await page.getByText('Female', { exact: true }).click({ force: true }).catch(() => undefined);
    const feet = page.getByRole('textbox', { name: 'Height feet' });
    if (await feet.count()) {
      await feet.fill('5');
      await page.getByRole('textbox', { name: 'Height inches' }).fill('7');
    }
    await page.getByRole('textbox', { name: 'Current weight' }).fill('180');
    await page.getByText(/Finish setup/i).first().click();
    await page.waitForTimeout(5000);
  }

  // Seed one measurement so list isn't all dashes
  await goto(page, '/add-measurement');
  await page.waitForTimeout(1000);
  await page.getByText('Waist', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(400);
  const inputs = page.locator('input');
  // value field — first numeric-ish after chips
  for (let i = 0; i < (await inputs.count()); i++) {
    const type = await inputs.nth(i).getAttribute('type');
    if (type === 'date') continue;
    await inputs.nth(i).fill('32');
    break;
  }
  await page.getByText('Save', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(2500);

  // Measurements body map
  await goto(page, '/progress');
  await page.waitForTimeout(1200);
  await page.getByText('Measurements', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(1500);
  await shot(page, '01-measurements-body-map');

  // Add measurement chips
  await goto(page, '/add-measurement');
  await page.waitForTimeout(1200);
  await shot(page, '02-add-measurement-chips');

  // Other selected
  await page.getByText('Other', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(800);
  await shot(page, '03-add-measurement-other');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
