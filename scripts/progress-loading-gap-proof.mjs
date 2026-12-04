import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'progress-loading-gaps');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `proof.gaps.${Date.now()}@example.com`;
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

  // Welcome (hero closer to Era)
  await page.goto(`${APP}/welcome`, { waitUntil: 'networkidle', timeout: 180000 }).catch(() =>
    page.goto(`${APP}/(auth)/welcome`, { waitUntil: 'networkidle', timeout: 180000 })
  );
  await page.waitForTimeout(2500);
  await shot(page, '01-welcome-hero');

  await onboard(page);

  // Header gap screens
  for (const [route, name] of [
    ['/me', '02-me-header-gap'],
    ['/community', '03-community-header-gap'],
    ['/food', '04-food-header-gap'],
  ]) {
    await goto(page, route);
    await page.waitForTimeout(1200);
    await shot(page, name);
  }

  // Progress loaded states
  await goto(page, '/progress');
  await page.getByText('Weight', { exact: true }).first().click({ force: true }).catch(() => undefined);
  await page.waitForTimeout(1500);
  await shot(page, '05-progress-weight');

  await page.getByText('Measurements', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(1500);
  await shot(page, '06-progress-measurements');

  // Capture spinners by delaying chart/summary APIs, then hard-navigating Progress
  await page.route('**/weights/chart**', async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.continue();
  });
  await page.route('**/measurements/summary**', async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.continue();
  });

  // Force a cold load: wipe in-memory by full navigation after clearing site data-ish
  await page.evaluate(() => {
    // Soft hint — Expo web keeps React state; reload after route delay setup
    sessionStorage.clear();
  });
  await page.goto(`${APP}/progress`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  // Shoot quickly while spinner should be visible
  await page.waitForTimeout(600);
  await shot(page, '07-progress-weight-loading');

  await page.getByText('Measurements', { exact: true }).first().click({ force: true }).catch(() => undefined);
  await page.waitForTimeout(400);
  await shot(page, '08-progress-measurements-loading');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
