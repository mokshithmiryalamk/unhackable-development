import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const HOSTED_URL = 'https://unhackable2027.onrender.com';
const OUT_DIR = path.resolve(process.cwd(), 'docs/review/stage-2.6-deployment');
fs.mkdirSync(OUT_DIR, { recursive: true });

const results = [];
const consoleErrors = [];
const pageErrors = [];
const forbiddenRequests = [];

function record(id, name, pass, note = '') {
  results.push({ id, name, pass, note });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${id} ${name}${note ? ` - ${note}` : ''}`);
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push({ text: m.text(), url: page.url() });
  });
  page.on('pageerror', (e) => pageErrors.push({ text: e.message, url: page.url() }));
  page.on('request', (req) => {
    const url = req.url();
    if (
      url.includes('localhost') ||
      url.includes('127.0.0.1') ||
      url.includes(':9099') ||
      url.includes(':8080') ||
      url.includes(':5001') ||
      url.includes('firestore.googleapis.com') ||
      url.includes('identitytoolkit.googleapis.com')
    ) {
      forbiddenRequests.push(url);
    }
  });

  await page.goto(HOSTED_URL, { waitUntil: 'networkidle' });
  const hasPreviewBanner = await page.getByText(/Development Preview — UNHACKABLE 2027/i).isVisible();
  const hasHeroNexus = await page.evaluate(() => {
    const img = document.querySelector('img[src*="hero-nexus"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  const hasNavDropdowns =
    (await page.getByRole('button', { name: /^Event$/i }).count()) > 0 &&
    (await page.getByRole('button', { name: /^Participants$/i }).count()) > 0;

  record('HOST-01', 'Hosted homepage, hero-nexus, navbar & preview notice load', hasPreviewBanner && hasHeroNexus && hasNavDropdowns);
  await page.screenshot({ path: path.join(OUT_DIR, 'hosted-01-home-dark-1440.png') });

  // Light theme
  await page.getByRole('button', { name: /Switch to light theme/i }).first().click();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT_DIR, 'hosted-02-home-light-1440.png') });
  await page.getByRole('button', { name: /Switch to dark theme/i }).first().click();

  // Low-Data Mode
  await page.getByRole('button', { name: /Enable low-data mode/i }).first().click();
  const lowDataOk = (await page.locator('img[src*="hero-nexus"]').count()) === 0;
  record('HOST-02', 'Low-Data Mode works on hosted site', lowDataOk);
  await page.getByRole('button', { name: /Disable low-data mode/i }).first().click();

  // Direct route access & browser refresh
  await page.goto(`${HOSTED_URL}/schedule`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  record('HOST-03', 'Direct route access & refresh on /schedule (SPA rewrite)', await page.locator('h1').isVisible());

  // Safe Auth Preview (/login)
  await page.goto(`${HOSTED_URL}/login`, { waitUntil: 'networkidle' });
  record('HOST-04', 'Auth disabled notice on hosted /login', await page.getByText(/Live Authentication Disabled/i).isVisible());

  // Participant Demo (/demo/participant)
  await page.goto(`${HOSTED_URL}/demo/participant`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const partOk = await page.getByText(/Participant Portal Demonstration/i).isVisible();
  await page.getByRole('button', { name: /Digital Pass & Venue/i }).first().click();
  await page.waitForTimeout(200);
  const nonOpPass = await page.getByText(/Non-Operational Preview Pass/i).isVisible();
  record('HOST-05', 'Hosted /demo/participant & non-operational QR pass', partOk && nonOpPass);
  await page.screenshot({ path: path.join(OUT_DIR, 'hosted-04-participant-demo.png') });

  // Organizer Demo (/demo/organizer)
  await page.goto(`${HOSTED_URL}/demo/organizer`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const orgOk = await page.getByText(/Organizer Operations Demonstration/i).isVisible();
  record('HOST-06', 'Hosted /demo/organizer read-only dashboard', orgOk);
  await page.screenshot({ path: path.join(OUT_DIR, 'hosted-05-organizer-demo.png') });

  // Mobile responsiveness
  await page.goto(HOSTED_URL, { waitUntil: 'networkidle' });
  for (const [w, h] of [
    [320, 568],
    [375, 812],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    record(`HOST-R-${w}`, `Zero horizontal overflow at ${w}x${h}`, noOverflow);
    if (w === 375) {
      await page.screenshot({ path: path.join(OUT_DIR, 'hosted-03-mobile-375.png') });
    }
  }

  record('HOST-NET', 'Zero localhost/emulator/Firebase requests on hosted site', forbiddenRequests.length === 0, JSON.stringify(forbiddenRequests));

  await ctx.close();
  await browser.close();

  const failed = results.filter((r) => !r.pass).length;
  console.log(`\nHosted Verification Summary: ${results.length - failed}/${results.length} passed, ${failed} failed`);
  console.log(`Console errors: ${consoleErrors.length}, Page errors: ${pageErrors.length}`);
  fs.writeFileSync(
    path.join(OUT_DIR, 'hosted-verification.json'),
    JSON.stringify({ url: HOSTED_URL, results, consoleErrors, pageErrors, forbiddenRequests }, null, 2),
  );
  if (failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
