import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve(process.cwd(), 'dist-review');
const OUT_DIR = path.resolve(process.cwd(), 'docs/review/stage-2.6-deployment');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

function startStaticServer(port) {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // SPA rewrite fallback /* -> /index.html
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

const results = [];
const consoleErrors = [];
const pageErrors = [];
const forbiddenRequests = [];

function record(id, name, pass, note = '') {
  results.push({ id, name, pass, note });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${id} ${name}${note ? ` - ${note}` : ''}`);
}

async function main() {
  const port = 4179;
  const server = await startStaticServer(port);
  const BASE = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push({ text: m.text(), url: page.url() });
  });
  page.on('pageerror', (e) => pageErrors.push({ text: e.message, url: page.url() }));

  // Isolate review test from localhost:5173, emulators, and Firebase endpoints
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (
      url.includes('5173') ||
      url.includes(':9099') ||
      url.includes(':8080') ||
      url.includes(':5001') ||
      url.includes('firestore.googleapis.com') ||
      url.includes('identitytoolkit.googleapis.com') ||
      url.includes('securetoken.googleapis.com') ||
      url.includes('firebaseinstallations.googleapis.com') ||
      url.includes('firebaseio.com')
    ) {
      forbiddenRequests.push(url);
      return route.abort();
    }
    return route.continue();
  });

  await page.goto(BASE, { waitUntil: 'networkidle' });
  const hasNoIndex = await page.evaluate(
    () => document.querySelector('meta[name="robots"]')?.getAttribute('content') === 'noindex, nofollow',
  );
  const hasPreviewBanner = await page.getByText(/Development Preview — UNHACKABLE 2027/i).isVisible();
  const hasHeroArtwork =
    (await page
      .locator('[data-signal-webgl="true"] canvas:visible, [data-signal-fallback="true"] svg:visible, [data-particle-webgl="true"] canvas:visible, [data-particle-fallback="true"] svg:visible')
      .count()) > 0;
  record('REV-01', 'Homepage, 3D Digital Nexus / fallback, noindex meta & preview banner render', hasNoIndex && hasPreviewBanner && hasHeroArtwork);
  await page.screenshot({ path: path.join(OUT_DIR, 'review-01-home-dark-1440.png') });

  // Light theme & Low-Data Mode
  await page.getByRole('button', { name: /Switch to light theme/i }).first().click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT_DIR, 'review-02-home-light-1440.png') });
  await page.getByRole('button', { name: /Switch to dark theme/i }).first().click();

  await page.getByRole('button', { name: /Enable low-data mode/i }).first().click();
  const lowDataHidden = await page.getByText(/Low-Data Active/i).isVisible();
  record('REV-02', 'Low-Data Mode works in standalone review build', lowDataHidden);
  await page.getByRole('button', { name: /Disable low-data mode/i }).first().click();

  // Direct nested route + reload (SPA rewrite check)
  await page.goto(`${BASE}/schedule`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  record('REV-03', 'SPA rewrite supports direct route & reload on /schedule', await page.locator('h1').isVisible());

  // Safe Auth Preview (/login & /activate)
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  const loginDisabledNotice = await page.getByText(/Live Authentication Disabled/i).isVisible();
  record('REV-04', 'Login page disables live auth and links to demo', loginDisabledNotice);

  // Participant Demo (/demo/participant)
  await page.goto(`${BASE}/demo/participant`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const partDemoOk = await page.getByText(/Participant Portal Demonstration/i).isVisible();
  await page.getByRole('button', { name: /Digital Pass & Venue/i }).first().click();
  await page.waitForTimeout(200);
  const nonOpPass = await page.getByText(/Non-Operational Preview Pass/i).isVisible();
  record('REV-05', 'Participant Demo renders with non-operational QR pass', partDemoOk && nonOpPass);
  await page.screenshot({ path: path.join(OUT_DIR, 'review-03-participant-demo.png') });

  // Organizer Demo (/demo/organizer)
  await page.goto(`${BASE}/demo/organizer`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const orgDemoOk = await page.getByText(/Organizer Operations Demonstration/i).isVisible();
  record('REV-06', 'Organizer Demo renders isolated read-only dashboard', orgDemoOk);
  await page.screenshot({ path: path.join(OUT_DIR, 'review-04-organizer-demo.png') });

  // Responsive check on homepage 320..1920
  await page.goto(BASE, { waitUntil: 'networkidle' });
  for (const [w, h] of [
    [320, 568],
    [375, 812],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(100);
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    record(`REV-R-${w}`, `Zero horizontal overflow at ${w}x${h}`, ok);
    if (w === 375) {
      await page.screenshot({ path: path.join(OUT_DIR, 'review-05-mobile-375.png') });
    }
  }

  record('REV-NET', 'Zero forbidden requests to emulators/5173/Firebase', forbiddenRequests.length === 0, JSON.stringify(forbiddenRequests));

  await ctx.close();
  await browser.close();
  server.close();

  const failed = results.filter((r) => !r.pass).length;
  console.log(`\nReview Build Summary: ${results.length - failed}/${results.length} passed, ${failed} failed`);
  console.log(`Console errors: ${consoleErrors.length}, Page errors: ${pageErrors.length}`);
  fs.writeFileSync(
    path.join(OUT_DIR, 'review-build-verification.json'),
    JSON.stringify({ results, consoleErrors, pageErrors, forbiddenRequests }, null, 2),
  );
  if (failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
