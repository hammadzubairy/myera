import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'lora-font-proof');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `lora.proof.${Date.now()}@example.com`;
const password = 'MyEraAudit123!';

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log('saved', file);
  return file;
}

async function gotoTab(page, route) {
  const candidates = [`${APP}${route}`, `${APP}/(tabs)${route}`];
  for (const url of candidates) {
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
      await page.waitForTimeout(2500);
      return;
    } catch (e) {
      console.warn('goto fail', url, e.message);
    }
  }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  console.log('signing up as', email);
  await page.goto(`${APP}/sign-up`, { waitUntil: 'networkidle', timeout: 180000 });
  await page.waitForTimeout(2000);

  const inputs = page.locator('input');
  await inputs.nth(0).fill(email);
  await inputs.nth(1).fill(password);
  await page.getByText('Continue', { exact: true }).first().click();
  await page.waitForTimeout(5000);

  if (page.url().includes('sign-in')) {
    const ins = page.locator('input');
    await ins.nth(0).fill(email);
    await ins.nth(1).fill(password);
    await page.getByText('Sign in', { exact: true }).first().click();
    await page.waitForTimeout(5000);
  }

  if (await page.getByText(/Set up your profile/i).count()) {
    await page.getByRole('textbox', { name: 'Full name' }).fill('Babloo');
    // Default height unit is ft_in → feet + inches
    const feet = page.getByRole('textbox', { name: 'Height feet' });
    const inches = page.getByRole('textbox', { name: 'Height inches' });
    if (await feet.count()) {
      await feet.fill('5');
      await inches.fill('7');
    } else {
      await page.getByRole('textbox', { name: /Height/i }).first().fill('67');
    }
    await page.getByRole('textbox', { name: 'Current weight' }).fill('180');
    await page.getByRole('textbox', { name: 'Goal weight (optional)' }).fill('150');
    await page.getByText('Woman', { exact: true }).first().click().catch(() => {});
    await page.getByText(/Finish setup/i).first().click();
    await page.waitForTimeout(5000);
  }

  await gotoTab(page, '/today');
  await shot(page, '01-today');

  await gotoTab(page, '/progress');
  await shot(page, '02-progress');

  await gotoTab(page, '/food');
  await shot(page, '03-food');

  await gotoTab(page, '/community');
  await shot(page, '04-community');

  await gotoTab(page, '/me');
  await page.waitForTimeout(1000);
  // Scroll so Sign out + Delete account are visible
  await page.evaluate(() => {
    const scrollables = Array.from(document.querySelectorAll('[data-testid], div, main'));
    for (const el of scrollables) {
      if (el.scrollHeight > el.clientHeight + 40) {
        el.scrollTop = el.scrollHeight;
      }
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.getByText(/Delete account/i).first().scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(800);
  await shot(page, '05-me');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
