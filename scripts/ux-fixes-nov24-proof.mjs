import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'dist', 'ui-screenshots', 'ux-fixes-nov24');
fs.mkdirSync(outDir, { recursive: true });
const APP = process.env.APP_URL || 'http://localhost:8081';
const email = `ux.nov24.${Date.now()}@example.com`;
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

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  await onboard(page);

  // 1 — date picker on Add dose / change-dose
  await goto(page, '/change-dose');
  await page.waitForTimeout(1000);
  const dateInput = page.locator('input[type="date"]').first();
  if (await dateInput.count()) {
    await dateInput.focus();
  }
  await shot(page, '01-add-dose-date-picker');

  // 2 + 6 — Shot Days + Entire week + time picker
  await goto(page, '/injection-schedules');
  await page.getByText(/Add a product/i).first().click().catch(() => {});
  await page.waitForTimeout(800);
  await shot(page, '02-shot-days-entire-week');
  const timeInput = page.locator('input[type="time"]').first();
  if (await timeInput.count()) {
    await timeInput.focus();
    await timeInput.fill('09:00');
  }
  await shot(page, '06-shot-days-time-picker');

  // 3–5 — Food with Add / Edit / Delete affordances
  await goto(page, '/food');
  await page.waitForTimeout(1500);
  try {
    const addBtn = page.getByText('+ Add').first();
    if (await addBtn.count()) {
      await addBtn.click({ timeout: 5000 });
      await page.waitForTimeout(1500);
      const search = page.locator('input').first();
      if (await search.count()) {
        await search.fill('egg');
        await page.waitForTimeout(2500);
        const plus = page.getByLabel(/Select Egg/i).first();
        if (await plus.count()) {
          await plus.click({ force: true });
        } else {
          await page.getByText(/Egg/i).first().click({ force: true });
        }
        await page.waitForTimeout(1000);
        await page.getByText(/Add to breakfast/i).first().click({ force: true, timeout: 8000 });
        await page.waitForTimeout(3000);
      }
    }
  } catch (e) {
    console.warn('food add flow skipped', e.message);
  }
  await goto(page, '/food');
  await page.waitForTimeout(2000);
  await shot(page, '03-05-food-add-edit-delete');

  // 7 — Add progress photo screen (date field + save UI)
  await goto(page, '/add-progress-photo');
  await page.waitForTimeout(1000);
  await shot(page, '07-add-progress-photo');

  // 8 — Progress photos compare without Before/After Seg
  await goto(page, '/progress');
  await page.waitForTimeout(1000);
  const photosTab = page.getByText('Photos', { exact: true }).first();
  if (await photosTab.count()) {
    await photosTab.click();
    await page.waitForTimeout(1500);
  }
  await shot(page, '08-progress-compare-no-seg');

  // 9 — Report sheet with Cancel (⋯ opens report for others' posts)
  await goto(page, '/community');
  await page.waitForTimeout(2500);
  const dots = page.getByText('⋯');
  if (await dots.count()) {
    await dots.first().click({ force: true });
    await page.waitForTimeout(1000);
  }
  await shot(page, '09-report-sheet-cancel');

  await browser.close();
  console.log('done →', outDir);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
