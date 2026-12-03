import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const BASE_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(process.cwd(), 'docs/review/stage-2.6');
fs.mkdirSync(OUT_DIR, { recursive: true });

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

const adminApp =
  getApps().find((a) => a.name === 'e2e-verify-26') ??
  initializeApp({ projectId: 'demo-unhackable-2027' }, 'e2e-verify-26');
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

const results = [];
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

function record(id, category, name, pass, details = {}) {
  results.push({ id, category, name, pass, ...details });
  const tag = pass ? 'PASS' : 'FAIL';
  console.log(`[${tag}] ${id} ${name}`, details.note ? `- ${details.note}` : '');
}

function attachListeners(page, label) {
  let ignoreOfflineErrors = false;
  let ignoreBadAuthErrors = false;
  page._setIgnoreOffline = (v) => {
    ignoreOfflineErrors = v;
  };
  page._setIgnoreBadAuth = (v) => {
    ignoreBadAuthErrors = v;
  };
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (ignoreOfflineErrors && txt.includes('ERR_INTERNET_DISCONNECTED')) return;
      if (ignoreBadAuthErrors && txt.includes('status of 400')) return;
      consoleErrors.push({ label, text: txt, url: page.url() });
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push({ label, text: err.message, url: page.url() });
  });
  page.on('requestfailed', (req) => {
    const errText = req.failure()?.errorText ?? '';
    if (!errText.includes('ERR_INTERNET_DISCONNECTED') && !errText.includes('ERR_ABORTED')) {
      failedRequests.push({ label, url: req.url(), method: req.method(), errText });
    }
  });
}

async function shot(page, filename, fullPage = false) {
  const filePath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: filePath, fullPage });
  return `docs/review/stage-2.6/${filename}`;
}

async function main() {
  try {
    const oldWolf = await adminAuth.getUserByEmail('e2e.wolf@example.test');
    await adminAuth.deleteUser(oldWolf.uid);
    await adminDb.doc(`team_members/${oldWolf.uid}`).delete().catch(() => undefined);
    await adminDb.doc(`participant_passes/${oldWolf.uid}`).delete().catch(() => undefined);
  } catch {
    // ignore
  }
  await adminDb.doc('teams/TEAM-E2E-777').delete().catch(() => undefined);
  const oldRegs = await adminDb
    .collection('registrations')
    .where('registrationRef', '==', 'UNH-E2E-777')
    .get();
  for (const d of oldRegs.docs) await d.ref.delete();

  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  // 1. PUBLIC WEBSITE TRANSFORMATION & RESPONSIVENESS
  const publicCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const publicPage = await publicCtx.newPage();
  attachListeners(publicPage, 'public');

  let totalBytes = 0;
  let requestCount = 0;
  publicPage.on('response', async (res) => {
    requestCount += 1;
    try {
      const buf = await res.body();
      totalBytes += buf.length;
    } catch {
      // ignore
    }
  });

  await publicPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  await publicPage.waitForTimeout(600);

  const heroCheck = await publicPage.evaluate(() => {
    const img = document.querySelector('img[src*="hero-nexus"]');
    return img
      ? {
          found: true,
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          opacity: getComputedStyle(img).opacity,
        }
      : { found: false };
  });
  record(
    'V26-01',
    'Public Visuals',
    'Stage 2.6 hero-nexus artwork renders in dark mode',
    Boolean(heroCheck.found && heroCheck.complete && heroCheck.naturalWidth > 0),
    { note: JSON.stringify(heroCheck) },
  );
  await shot(publicPage, 'public-01-hero-dark-1440.png', false);
  await shot(publicPage, 'public-02-homepage-full-1440.png', true);

  const navHasEventDropdown = (await publicPage.getByRole('button', { name: /^Event$/i }).count()) > 0;
  const navHasPartDropdown =
    (await publicPage.getByRole('button', { name: /^Participants$/i }).count()) > 0;
  record(
    'V26-02',
    'Navigation',
    'Refined 6-item navbar with Event & Participants dropdowns',
    navHasEventDropdown && navHasPartDropdown,
  );

  // Domain & Prize screenshots
  await publicPage.locator('#tracks').scrollIntoViewIfNeeded();
  await publicPage.waitForTimeout(300);
  await shot(publicPage, 'public-03-domains-1440.png', false);

  await publicPage.locator('#prizes').scrollIntoViewIfNeeded();
  await publicPage.waitForTimeout(300);
  await shot(publicPage, 'public-04-prizes-1440.png', false);

  // Light theme
  await publicPage.evaluate(() => window.scrollTo(0, 0));
  await publicPage.getByRole('button', { name: /Switch to light theme/i }).first().click();
  await publicPage.waitForTimeout(300);
  await shot(publicPage, 'public-05-hero-light-1440.png', false);
  await publicPage.getByRole('button', { name: /Switch to dark theme/i }).first().click();
  await publicPage.waitForTimeout(200);

  // Low-data mode
  await publicPage.getByRole('button', { name: /Enable low-data mode/i }).first().click();
  await publicPage.waitForTimeout(200);
  const lowDataHidden = (await publicPage.locator('img[src*="hero-nexus"]').count()) === 0;
  record('V26-03', 'Public Visuals', 'Low-Data Mode uses lightweight SVG wireframe', lowDataHidden);
  await publicPage.getByRole('button', { name: /Disable low-data mode/i }).first().click();

  // Responsive widths 320..1920
  for (const [w, h] of [
    [320, 568],
    [375, 812],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await publicPage.setViewportSize({ width: w, height: h });
    await publicPage.waitForTimeout(150);
    const ov = await publicPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    record(`R26-${w}`, 'Responsive', `Zero horizontal overflow at ${w}x${h}`, ov);
    if (w === 375) {
      await shot(publicPage, 'public-06-mobile-375.png', false);
    }
  }
  await publicPage.setViewportSize({ width: 1440, height: 900 });

  // Supporting pages screenshots
  await publicPage.goto(`${BASE_URL}/live`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  await shot(publicPage, 'public-07-live-hub.png', false);

  await publicPage.goto(`${BASE_URL}/schedule`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  await shot(publicPage, 'public-08-schedule.png', false);

  await publicPage.goto(`${BASE_URL}/challenges`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  await shot(publicPage, 'public-09-challenges.png', false);

  await publicPage.goto(`${BASE_URL}/results`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  await shot(publicPage, 'public-10-results.png', false);

  await publicPage.goto(`${BASE_URL}/register-status`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('#reg-ref', { timeout: 10000 });
  await publicPage.locator('#reg-ref').fill('UNH-DEMO-101');
  await publicPage.locator('#reg-email').fill('alpha.leader@example.test');
  await publicPage.getByRole('button', { name: /Verify Status/i }).click();
  await publicPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
  await shot(publicPage, 'public-11-register-status.png', false);

  await publicPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('#login-email', { timeout: 10000 });
  await shot(publicPage, 'public-12-login.png', false);

  // 2. PARTICIPANT PORTAL TRANSFORMATION (ALPHA & BETA)
  const alphaCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const alphaPage = await alphaCtx.newPage();
  attachListeners(alphaPage, 'alpha');

  await alphaPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await alphaPage.locator('#login-email').fill('alpha.leader@example.test');
  await alphaPage.locator('#login-password').fill('AlphaPass!2027');
  await alphaPage.getByRole('button', { name: /Sign In/i }).click();
  await alphaPage.waitForURL('**/participant', { timeout: 10000 });
  await alphaPage.waitForSelector('text=Participant Action Centre', { timeout: 10000 });
  await shot(alphaPage, 'participant-01-overview-1440.png', false);
  record('P26-01', 'Participant', 'Collapsible PortalShell + Action Centre render', true);

  await alphaPage.setViewportSize({ width: 375, height: 812 });
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, 'participant-02-mobile-375.png', false);
  await alphaPage.setViewportSize({ width: 1440, height: 900 });

  await alphaPage.getByRole('button', { name: /My Team & Profile/i }).first().click();
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, 'participant-03-my-team.png', false);

  await alphaPage.getByRole('button', { name: /My Schedule/i }).first().click();
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, 'participant-04-schedule.png', false);

  await alphaPage.getByRole('button', { name: /Digital Pass & Venue/i }).first().click();
  await alphaPage.waitForTimeout(250);
  await shot(alphaPage, 'participant-05-digital-pass.png', false);

  await alphaPage.getByRole('button', { name: /Support Tickets/i }).first().click();
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, 'participant-06-support.png', false);

  // 3. ORGANIZER OPERATIONS CENTRE & AUDIENCE TARGETING
  const orgCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const orgPage = await orgCtx.newPage();
  attachListeners(orgPage, 'organizer');
  orgPage.on('dialog', (d) => d.accept());

  await orgPage.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' });
  await orgPage.locator('#admin-email').fill('super@example.test');
  await orgPage.locator('#admin-password').fill('SuperPass!2027');
  await orgPage.getByRole('button', { name: /Sign In to Organizer Console/i }).click();
  await orgPage.waitForSelector('text=Organizer Action Centre', { timeout: 10000 });
  await shot(orgPage, 'admin-01-overview-1440.png', false);
  record('O26-01', 'Organizer', 'Organizer PortalShell + Action Centre render', true);

  // Collapsed sidebar screenshot
  await orgPage.getByRole('button', { name: 'Collapse sidebar' }).click();
  await orgPage.waitForTimeout(200);
  await shot(orgPage, 'admin-02-collapsed-sidebar.png', false);
  await orgPage.getByRole('button', { name: 'Expand sidebar' }).click();

  // Command palette test
  await orgPage.keyboard.press('Control+k');
  await orgPage.waitForSelector('text=Jump to organizer module', { timeout: 5000 }).catch(() => null);
  const cmdVisible = await orgPage.getByPlaceholder('Jump to organizer module...').isVisible();
  await orgPage.keyboard.press('Escape');
  record('O26-02', 'Organizer', 'Organizer Command Palette (Ctrl+K) opens & closes', cmdVisible);

  // Registration DataTable
  await orgPage.getByRole('button', { name: /Imports & Approvals/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, 'admin-03-registrations-table.png', false);

  // Teams DataTable + Individual Team Profile Drawer
  await orgPage.getByRole('button', { name: /Teams & Corrections/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, 'admin-04-teams-table.png', false);
  const profileBtn = orgPage.getByRole('button', { name: /Profile/i }).first();
  if (await profileBtn.count()) {
    await profileBtn.click();
    await orgPage.waitForTimeout(200);
    await shot(orgPage, 'admin-05-team-profile-drawer.png', false);
    await orgPage.getByRole('button', { name: 'Close team profile' }).click();
  }

  // Event Control Room
  await orgPage.getByRole('button', { name: /Phase, Timer & Display/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, 'admin-06-control-room.png', false);

  // Audience-Targeted Announcement test (team: TEAM-ALPHA)
  await orgPage.getByRole('button', { name: /^Announcements$/i }).first().click();
  await orgPage.waitForTimeout(250);
  const targetedTitle = `Alpha Private Briefing ${Date.now()}`;
  await orgPage.getByPlaceholder('Title').first().fill(targetedTitle);
  await orgPage.getByLabel('Announcement audience').selectOption('team');
  await orgPage.getByPlaceholder('Target Team ID (e.g. TEAM-ALPHA)').fill('TEAM-ALPHA');
  await orgPage.getByPlaceholder('Announcement message...').fill('Private Team Alpha room update.');
  await orgPage.getByRole('button', { name: /Save Draft/i }).click();
  await orgPage.waitForTimeout(600);
  await shot(orgPage, 'admin-07-announcements-composer.png', false);

  const annCard = orgPage
    .locator('div')
    .filter({ hasText: targetedTitle })
    .filter({ has: orgPage.getByRole('button', { name: /^Publish$/i }) })
    .last();
  await annCard.getByRole('button', { name: /^Publish$/i }).first().click();
  await orgPage.waitForTimeout(600);

  // Verify NOT visible on public /updates, AND IS visible in Alpha Announcements!
  await publicPage.goto(`${BASE_URL}/updates`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const hiddenFromPublic = !(await publicPage.locator('body').innerText()).includes(targetedTitle);

  await alphaPage.reload({ waitUntil: 'domcontentloaded' });
  await alphaPage.waitForSelector('text=Participant Action Centre', { timeout: 10000 });
  await alphaPage.getByRole('button', { name: /Announcements/i }).first().click();
  await alphaPage.waitForSelector(`text=${targetedTitle}`, { timeout: 8000 }).catch(() => null);
  const visibleToAlpha = (await alphaPage.locator('body').innerText()).includes(targetedTitle);
  record(
    'E26-01',
    'Audience Targeting',
    'Team-targeted announcement hidden from public & delivered to TEAM-ALPHA',
    hiddenFromPublic && visibleToAlpha,
    { note: `hiddenFromPublic=${hiddenFromPublic}, visibleToAlpha=${visibleToAlpha}` },
  );

  // Cleanup targeted announcement
  const pubCard = orgPage
    .locator('div')
    .filter({ hasText: targetedTitle })
    .filter({ has: orgPage.getByRole('button', { name: /Delete/i }) })
    .last();
  await pubCard.getByRole('button', { name: /Delete/i }).first().click();
  await orgPage.waitForTimeout(400);

  // Support Inbox & Results & System Health
  await orgPage.getByRole('button', { name: /Support Queue/i }).first().click();
  await orgPage.waitForTimeout(200);
  await shot(orgPage, 'admin-08-support-inbox.png', false);

  await orgPage.getByRole('button', { name: /^Results$/i }).first().click();
  await orgPage.waitForTimeout(200);
  await shot(orgPage, 'admin-09-results.png', false);

  await orgPage.getByRole('button', { name: /Analytics & Audit/i }).first().click();
  await orgPage.waitForTimeout(200);
  const sysHealthOk = await orgPage.getByText(/System Health & Connectivity/i).isVisible();
  record('O26-03', 'Organizer', 'System Health & Authorized Exports panel renders', sysHealthOk);
  await shot(orgPage, 'admin-10-system-health.png', false);

  // Light theme & Mobile Admin screenshots
  await orgPage.getByRole('button', { name: /Switch to light theme/i }).first().click();
  await orgPage.waitForTimeout(200);
  await shot(orgPage, 'admin-11-light-theme.png', false);
  await orgPage.getByRole('button', { name: /Switch to dark theme/i }).first().click();

  await orgPage.setViewportSize({ width: 375, height: 812 });
  await orgPage.waitForTimeout(200);
  await shot(orgPage, 'admin-12-mobile-375.png', false);

  await publicCtx.close();
  await alphaCtx.close();
  await orgCtx.close();
  await browser.close();

  const summary = {
    total: results.length,
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length,
    transferKB: Math.round(totalBytes / 1024),
    requestCount,
    consoleErrors,
    pageErrors,
    failedRequests,
    results,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'verification-results-26.json'), JSON.stringify(summary, null, 2));
  console.log(`\nStage 2.6 Summary: ${summary.passed}/${summary.total} passed, ${summary.failed} failed`);
  console.log(`Console errors: ${consoleErrors.length}, Page errors: ${pageErrors.length}, Failed requests: ${failedRequests.length}`);
  if (summary.failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
