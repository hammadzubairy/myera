import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'lora-font-proof');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `lora.onboard.${Date.now()}@example.com`;
const password = 'MyEraAudit123!';

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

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

  // Stay on onboarding — fill enough to look like the screenshot, don't finish
  await page.waitForSelector('text=Set up your profile', { timeout: 60000 });
  await page.getByRole('textbox', { name: 'Full name' }).fill('Mubeed Bhatti');
  const feet = page.getByRole('textbox', { name: 'Height feet' });
  if (await feet.count()) {
    await feet.fill('5');
    await page.getByRole('textbox', { name: 'Height inches' }).fill('7');
  }
  await page.getByRole('textbox', { name: 'Current weight' }).fill('180');
  await page.getByRole('textbox', { name: 'Goal weight (optional)' }).fill('150');
  await page.waitForTimeout(800);

  const title = await page.getByText('Set up your profile', { exact: true }).evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fontFamily: cs.fontFamily, fontWeight: cs.fontWeight };
  });
  const cta = await page.getByText('Finish setup', { exact: true }).evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fontFamily: cs.fontFamily, fontWeight: cs.fontWeight };
  });
  console.log('title', title);
  console.log('cta', cta);

  const file = path.join(outDir, '06-onboarding-profile.png');
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved', file);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
