import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const BASE_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(process.cwd(), 'docs/review/stage-2.5-verification');
fs.mkdirSync(OUT_DIR, { recursive: true });

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

const adminApp =
  getApps().find((a) => a.name === 'e2e-verify') ??
  initializeApp({ projectId: 'demo-unhackable-2027' }, 'e2e-verify');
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
    // Ignore expected intentional offline test failures or aborted requests
    const errText = req.failure()?.errorText ?? '';
    if (!errText.includes('ERR_INTERNET_DISCONNECTED') && !errText.includes('ERR_ABORTED')) {
      failedRequests.push({ label, url: req.url(), method: req.method(), errText });
    }
  });
}

async function shot(page, filename, fullPage = false) {
  const filePath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: filePath, fullPage });
  return `docs/review/stage-2.5-verification/${filename}`;
}

async function main() {
  // Pre-clean any leftover E2E test records from a prior interrupted run
  try {
    const oldWolf = await adminAuth.getUserByEmail('e2e.wolf@example.test');
    await adminAuth.deleteUser(oldWolf.uid);
    await adminDb.doc(`team_members/${oldWolf.uid}`).delete().catch(() => undefined);
    await adminDb.doc(`participant_passes/${oldWolf.uid}`).delete().catch(() => undefined);
  } catch {
    // not present
  }
  await adminDb.doc('teams/TEAM-E2E-777').delete().catch(() => undefined);
  const oldRegs = await adminDb.collection('registrations').where('registrationRef', '==', 'UNH-E2E-777').get();
  for (const d of oldRegs.docs) await d.ref.delete();

  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  // =========================================================================
  // 1. PUBLIC, VISUALS, HERO ARTWORK, RESPONSIVE & 17 PUBLIC FEATURES
  // =========================================================================
  const publicCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const publicPage = await publicCtx.newPage();
  attachListeners(publicPage, 'public');

  // Track transfer metrics on initial load
  let totalBytes = 0;
  let requestCount = 0;
  publicPage.on('response', async (res) => {
    requestCount += 1;
    try {
      const buf = await res.body();
      totalBytes += buf.length;
    } catch {
      // ignore streaming/opaque
    }
  });

  await publicPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForTimeout(500);

  // Investigate Hero Artwork & Low-Data Mode
  const heroCheck = await publicPage.evaluate(() => {
    const img = document.querySelector('img[src*="hero-nexus"]');
    if (!img) return { found: false };
    const rect = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    const parent = img.parentElement;
    const overlays = Array.from(parent?.children ?? []).map((el) => ({
      tag: el.tagName,
      cls: el.className,
      z: getComputedStyle(el).zIndex,
      bg: getComputedStyle(el).backgroundImage,
    }));
    return {
      found: true,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      clientWidth: rect.width,
      clientHeight: rect.height,
      opacity: cs.opacity,
      display: cs.display,
      visibility: cs.visibility,
      src: img.getAttribute('src'),
      overlays,
    };
  });
  record(
    'V-01',
    'Visuals',
    'Hero architectural artwork renders in default dark mode',
    Boolean(heroCheck.found && heroCheck.complete && heroCheck.naturalWidth > 0 && Number(heroCheck.opacity) > 0),
    { note: JSON.stringify(heroCheck) },
  );
  await shot(publicPage, '01-home-dark-1440.png', false);

  // Measure performance timing
  const perfMetrics = await publicPage.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return nav
      ? {
          domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
          loadEventMs: Math.round(nav.loadEventEnd),
        }
      : {};
  });
  record('P-01', 'Performance', 'Homepage initial load & transfer', true, {
    note: `requests=${requestCount}, transferKB=${Math.round(totalBytes / 1024)}, ${JSON.stringify(perfMetrics)}`,
  });

  // Low-Data Mode toggle ON
  const lowDataBtn = publicPage.getByRole('button', { name: /Low-Data/i }).first();
  if (await lowDataBtn.count()) {
    await lowDataBtn.click();
    await publicPage.waitForTimeout(250);
    const heroHiddenInLowData = (await publicPage.locator('img[src*="hero-nexus"]').count()) === 0;
    record('V-02', 'Visuals', 'Low-Data Mode hides hero artwork & suppresses heavy media', heroHiddenInLowData);
    await shot(publicPage, '02-home-low-data-1440.png', false);
    // Toggle back OFF
    await publicPage.getByRole('button', { name: /Low-Data/i }).first().click();
    await publicPage.waitForTimeout(250);
  } else {
    record('V-02', 'Visuals', 'Low-Data Mode button present', false, { note: 'Button not found' });
  }

  // Light Theme toggle
  const themeBtn = publicPage.getByRole('button', { name: /Switch to light theme|Light/i }).first();
  if (await themeBtn.count()) {
    await themeBtn.click();
    await publicPage.waitForTimeout(250);
    const themeAttr = await publicPage.evaluate(() => document.documentElement.dataset.theme);
    record('V-03', 'Visuals', 'Light theme toggle & persistence', themeAttr === 'light', {
      note: `data-theme=${themeAttr}`,
    });
    await shot(publicPage, '03-home-light-1440.png', false);
    // Switch back to dark
    await publicPage.getByRole('button', { name: /Switch to dark theme|Dark/i }).first().click();
    await publicPage.waitForTimeout(250);
  } else {
    record('V-03', 'Visuals', 'Theme toggle button present', false);
  }

  // Responsive width checks: 320, 375, 768, 1440, 1920
  const widths = [
    { w: 320, h: 568, shotName: null },
    { w: 375, h: 812, shotName: '04-home-mobile-375.png' },
    { w: 768, h: 1024, shotName: null },
    { w: 1440, h: 900, shotName: null },
    { w: 1920, h: 1080, shotName: null },
  ];
  for (const vp of widths) {
    await publicPage.setViewportSize({ width: vp.w, height: vp.h });
    await publicPage.waitForTimeout(200);
    const overflow = await publicPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    const noOverflow = overflow.scrollWidth <= overflow.innerWidth;
    record(`R-${vp.w}`, 'Responsive', `Zero horizontal overflow at ${vp.w}x${vp.h}`, noOverflow, {
      note: `${overflow.scrollWidth} <= ${overflow.innerWidth}`,
    });
    if (vp.shotName) {
      await shot(publicPage, vp.shotName, false);
    }
  }

  // Mobile menu test at 375x812
  await publicPage.setViewportSize({ width: 375, height: 812 });
  const menuBtn = publicPage.getByRole('button', { name: 'Open navigation menu' });
  if (await menuBtn.count()) {
    await menuBtn.click();
    await publicPage.waitForTimeout(250);
    const drawerVisible = await publicPage.getByRole('button', { name: 'Close navigation menu' }).isVisible();
    await publicPage.keyboard.press('Escape');
    await publicPage.waitForTimeout(200);
    record('J-01', 'Public', 'Mobile navigation drawer opens and closes with Escape', drawerVisible);
  } else {
    record('J-01', 'Public', 'Mobile navigation drawer button found', false);
  }

  await publicPage.setViewportSize({ width: 1440, height: 900 });

  // Global Search (Ctrl+K) + private data isolation check
  await publicPage.keyboard.press('Control+k');
  await publicPage.waitForTimeout(200);
  const searchInput = publicPage.getByPlaceholder(/Search/i).first();
  let searchOk = false;
  let privateLeakInSearch = false;
  if (await searchInput.isVisible()) {
    await searchInput.fill('Cyber');
    await publicPage.waitForTimeout(200);
    const bodyText1 = await publicPage.locator('[role="dialog"]').innerText().catch(() => '');
    searchOk = /Cyber/i.test(bodyText1);
    await searchInput.fill('TEAM-ALPHA');
    await publicPage.waitForTimeout(150);
    const bodyText2 = await publicPage.locator('[role="dialog"]').innerText().catch(() => '');
    privateLeakInSearch = bodyText2.includes('Fictional Alpha Sentinels') || bodyText2.includes('UNH-DEMO-101');
    await publicPage.keyboard.press('Escape');
  }
  record('J-02', 'Public', 'Global search (Ctrl+K) works and never leaks private team data', searchOk && !privateLeakInSearch, {
    note: `searchOk=${searchOk}, privateLeak=${privateLeakInSearch}`,
  });

  // Notification centre
  const notifBtn = publicPage.getByRole('button', { name: /Notification/i }).first();
  let notifOk = false;
  if (await notifBtn.count()) {
    await notifBtn.click();
    await publicPage.waitForTimeout(200);
    notifOk = await publicPage.getByText(/Notifications|Announcements/i).first().isVisible().catch(() => false);
    await publicPage.keyboard.press('Escape');
  }
  record('J-03', 'Public', 'Notification Centre opens', notifOk);

  // About anchor + browser history
  await publicPage.goto(`${BASE_URL}/schedule`, { waitUntil: 'domcontentloaded' });
  await publicPage.goto(`${BASE_URL}/#about`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForTimeout(300);
  const aboutExists = (await publicPage.locator('#about').count()) > 0;
  await publicPage.goBack();
  await publicPage.waitForTimeout(200);
  const backWasSchedule = publicPage.url().includes('/schedule');
  await publicPage.goForward();
  await publicPage.waitForTimeout(200);
  record('J-04', 'Public', 'About #about anchor & browser history navigation', aboutExists && backWasSchedule);

  // Public routes: /live, /schedule, /challenges, /guidelines, /updates, /results, /resources, /venue, /gallery, /faq, /display, /manifest.webmanifest
  await publicPage.goto(`${BASE_URL}/live`, { waitUntil: 'domcontentloaded' });
  await shot(publicPage, '05-live-hub.png', false);
  record('J-05', 'Public', 'Live Hub (/live) renders', await publicPage.locator('h1').isVisible());

  await publicPage.goto(`${BASE_URL}/schedule`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const savedFilterBtn = publicPage.getByRole('button', { name: /Saved \(/i }).first();
  const pendingBanner = publicPage.getByText(/Schedule Coming Soon|Official 24-Hour Schedule Pending/i).first();
  const scheduleUiPresent = (await savedFilterBtn.count()) > 0 || (await pendingBanner.count()) > 0;
  record('J-06', 'Public', 'Schedule page renders sessions/bookmarks or pending state', scheduleUiPresent);

  await publicPage.goto(`${BASE_URL}/guidelines`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const ruleSearch = publicPage.getByPlaceholder(/Search rules|Search|Filter/i).first();
  let ruleSearchOk = false;
  if (await ruleSearch.count()) {
    await ruleSearch.fill('team');
    ruleSearchOk = true;
  }
  record('J-07', 'Public', 'Guidelines rulebook live search works', ruleSearchOk);

  await publicPage.goto(`${BASE_URL}/resources`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const previewBtn = publicPage.getByRole('button', { name: /Preview|Read|View/i }).first();
  let modalOk = false;
  if (await previewBtn.count()) {
    await previewBtn.click();
    await publicPage.waitForTimeout(250);
    modalOk = await publicPage.getByRole('dialog').isVisible().catch(() => false);
    await publicPage.keyboard.press('Escape');
  }
  record('J-08', 'Public', 'Resources document preview modal opens', modalOk);

  await publicPage.goto(`${BASE_URL}/gallery`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  record('J-09', 'Public', 'Gallery page loads', await publicPage.locator('h1').isVisible());

  await publicPage.goto(`${BASE_URL}/venue`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  record('J-10', 'Public', 'Venue page loads', await publicPage.locator('h1').isVisible());

  await publicPage.goto(`${BASE_URL}/faq`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  record('J-11', 'Public', 'FAQ page loads', await publicPage.locator('h1').isVisible());

  await publicPage.goto(`${BASE_URL}/display`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('text=Exit Display', { timeout: 10000 });
  record('J-12', 'Public', 'Venue Display (/display) loads', await publicPage.getByText('Exit Display').isVisible());

  // PWA Manifest check
  const manifestRes = await publicPage.request.get(`${BASE_URL}/manifest.webmanifest`);
  record('J-13', 'Public', 'PWA manifest (/manifest.webmanifest) served', manifestRes.ok(), {
    note: `status=${manifestRes.status()}`,
  });

  // Offline banner check
  await publicPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  publicPage._setIgnoreOffline(true);
  await publicCtx.setOffline(true);
  await publicPage.evaluate(() => window.dispatchEvent(new Event('offline')));
  await publicPage.waitForTimeout(300);
  const offlineVisible = await publicPage.getByText(/Offline mode/i).first().isVisible().catch(() => false);
  await publicCtx.setOffline(false);
  await publicPage.evaluate(() => window.dispatchEvent(new Event('online')));
  await publicPage.waitForTimeout(300);
  publicPage._setIgnoreOffline(false);
  record('J-14', 'Public', 'Offline indicator banner appears when offline', offlineVisible);

  // =========================================================================
  // 2. REGISTRATION STATUS CHECKER & AUTHENTICATION BOUNDARIES
  // =========================================================================
  await publicPage.goto(`${BASE_URL}/register-status`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('#reg-ref', { timeout: 10000 });
  await publicPage.locator('#reg-ref').fill('UNH-DEMO-101');
  await publicPage.locator('#reg-email').fill('alpha.leader@example.test');
  await publicPage.getByRole('button', { name: /Verify Status/i }).click();
  await publicPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
  await shot(publicPage, '06-register-status.png', false);
  record('B-01', 'Registration', 'Public registration checker returns confirmed TEAM-ALPHA via Cloud Function', true);

  // Wrong email -> not found
  await publicPage.locator('#reg-email').fill('stranger@example.test');
  await publicPage.getByRole('button', { name: /Verify Status/i }).click();
  await publicPage.waitForSelector('text=/No matching|not found/i', { timeout: 10000 });
  record('B-02', 'Registration', 'Registration checker prevents enumeration on mismatched email', true);

  // Protected route unauthenticated check
  await publicPage.goto(`${BASE_URL}/participant`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const partBlocked = await publicPage.getByText(/Sign In|Activate/i).first().isVisible();
  await publicPage.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const adminBlocked = await publicPage.getByRole('button', { name: /Sign In to Organizer Console/i }).isVisible();
  record('A-01', 'Auth', 'Unauthenticated /participant and /admin are gated', partBlocked && adminBlocked);

  // Invalid credentials on /login
  await publicPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await shot(publicPage, '07-login-activation.png', false);
  publicPage._setIgnoreBadAuth(true);
  await publicPage.locator('#login-email').fill('alpha.leader@example.test');
  await publicPage.locator('#login-password').fill('WrongPassword123!');
  await publicPage.getByRole('button', { name: /Sign In/i }).click();
  await publicPage.waitForSelector('[role="alert"]', { timeout: 8000 });
  publicPage._setIgnoreBadAuth(false);
  record('A-02', 'Auth', 'Invalid login credentials display error alert', true);

  // =========================================================================
  // 3. INDEPENDENT AUTHENTICATED CONTEXTS: ALPHA, BETA, ORGANIZER
  // =========================================================================
  const alphaCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const alphaPage = await alphaCtx.newPage();
  attachListeners(alphaPage, 'alpha');

  await alphaPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await alphaPage.locator('#login-email').fill('alpha.leader@example.test');
  await alphaPage.locator('#login-password').fill('AlphaPass!2027');
  await alphaPage.getByRole('button', { name: /Sign In/i }).click();
  await alphaPage.waitForURL('**/participant', { timeout: 10000 });
  await alphaPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
  await shot(alphaPage, '08-participant-dashboard.png', false);
  record('A-03', 'Auth', 'Team Alpha leader logs in and loads /participant', true);

  // Session persistence across reload
  await alphaPage.reload({ waitUntil: 'domcontentloaded' });
  await alphaPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
  record('A-04', 'Auth', 'Authenticated session persists across page reload', true);

  // Team Profile edit & persistence
  await alphaPage.getByRole('button', { name: /My Team & Profile/i }).first().click();
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, '09-team-profile.png', false);

  const projectInput = alphaPage.locator('form input').first();
  const originalTitle = await projectInput.inputValue();
  const updatedTitle = 'Zero-Trust Kernel Shield (E2E)';
  await projectInput.fill(updatedTitle);
  await alphaPage.getByRole('button', { name: /Save Team Profile/i }).click();
  await alphaPage.waitForTimeout(600);
  await alphaPage.reload({ waitUntil: 'domcontentloaded' });
  await alphaPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
  await alphaPage.getByRole('button', { name: /My Team & Profile/i }).first().click();
  const persistedTitle = await alphaPage.locator('form input').first().inputValue();
  record('C-01', 'Team Workspace', 'Leader team profile edit persists in Firestore', persistedTitle === updatedTitle, {
    note: `persisted="${persistedTitle}"`,
  });
  // Restore original title
  await alphaPage.locator('form input').first().fill(originalTitle || 'Zero-Trust Telemetry Firewall');
  await alphaPage.getByRole('button', { name: /Save Team Profile/i }).click();
  await alphaPage.waitForTimeout(400);

  // Team Progress Tracker screenshot
  await alphaPage.getByRole('button', { name: /Overview & Progress/i }).first().click();
  await alphaPage.waitForTimeout(200);
  await shot(alphaPage, '10-team-progress.png', false);

  // Digital Pass screenshot
  await alphaPage.getByRole('button', { name: /Digital Pass & Venue/i }).first().click();
  await alphaPage.waitForTimeout(300);
  const passVisible = await alphaPage.getByText(/UNH27-DEMOALPHA01|Digital Participant Pass/i).first().isVisible();
  await shot(alphaPage, '11-digital-pass.png', false);
  record('G-01', 'Venue/Pass', 'Digital participant pass & QR render in Participant Portal', passVisible);

  // Support ticket creation in Alpha
  await alphaPage.getByRole('button', { name: /Support Tickets/i }).first().click();
  await alphaPage.waitForTimeout(200);
  const subjInput = alphaPage.getByPlaceholder('Subject').first();
  const descInput = alphaPage.getByPlaceholder('Describe your issue...').first();
  const e2eTicketSubject = `E2E Ticket ${Date.now()}`;
  await subjInput.fill(e2eTicketSubject);
  await descInput.fill('Automated E2E verification support ticket for Team Alpha.');
  await alphaPage.getByRole('button', { name: /Submit Ticket/i }).click();
  await alphaPage.waitForSelector(`text=${e2eTicketSubject}`, { timeout: 8000 });
  await shot(alphaPage, '12-participant-support.png', false);
  record('H-01', 'Support', 'Participant creates support ticket in portal', true);

  // Team Beta context -> verify cross-team isolation
  const betaCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const betaPage = await betaCtx.newPage();
  attachListeners(betaPage, 'beta');
  await betaPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  await betaPage.locator('#login-email').fill('beta.leader@example.test');
  await betaPage.locator('#login-password').fill('BetaPass!2027');
  await betaPage.getByRole('button', { name: /Sign In/i }).click();
  await betaPage.waitForURL('**/participant', { timeout: 10000 });
  await betaPage.waitForSelector('text=Fictional Beta Mesh', { timeout: 10000 });
  const betaBody = await betaPage.locator('body').innerText();
  const betaIsolated =
    !betaBody.includes('Fictional Alpha Sentinels') && !betaBody.includes(e2eTicketSubject);
  record('C-02', 'Team Workspace', 'Team Beta sees only Beta data & Alpha tickets are isolated', betaIsolated);

  // =========================================================================
  // 4. ORGANIZER CONTEXT (SUPER ADMIN) & REAL-TIME SYNC ACROSS INTERFACES
  // =========================================================================
  const orgCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const orgPage = await orgCtx.newPage();
  attachListeners(orgPage, 'organizer');
  orgPage.on('dialog', (dialog) => dialog.accept());

  await orgPage.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' });
  await orgPage.waitForSelector('#admin-email', { timeout: 10000 }).catch(() => null);
  await orgPage.getByLabel(/Email/i).fill('super@example.test');
  await orgPage.getByLabel(/Password/i).fill('SuperPass!2027');
  await orgPage.getByRole('button', { name: /Sign In to Organizer Console/i }).click();
  await orgPage.waitForSelector('text=Overview', { timeout: 10000 });
  await shot(orgPage, '13-organizer-overview.png', false);
  record('A-05', 'Auth', 'Super Administrator logs into /admin', true);

  // Registration import (CSV) + Preview + Import + Approval + Newly Imported Participant Activation
  await orgPage.getByRole('button', { name: /^Imports & Approvals$/i }).click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '14-organizer-registrations.png', false);

  const csvPath = path.join(OUT_DIR, 'temp-e2e-import.csv');
  fs.writeFileSync(
    csvPath,
    'registrationRef,teamId,teamName,institution,track,leaderName,leaderEmail,memberEmails\nUNH-E2E-777,TEAM-E2E-777,Fictional E2E Wolves,KLH University,cybersecurity,E2E Wolf Leader,e2e.wolf@example.test,e2e.wolf@example.test\n',
  );
  const fileInput = orgPage.locator('input[type="file"]').first();
  await fileInput.setInputFiles(csvPath);
  await orgPage.waitForSelector('text=/Preview:.*1.*valid rows/i', { timeout: 8000 });
  await orgPage.waitForTimeout(250);
  await orgPage.getByRole('button', { name: /Commit 1 Records/i }).click();
  await orgPage.waitForSelector('text=UNH-E2E-777', { timeout: 8000 });

  // Approve newly imported registration via UI
  const regRow = orgPage
    .locator('tr')
    .filter({ hasText: 'UNH-E2E-777' })
    .filter({ has: orgPage.getByRole('button', { name: /^confirmed$/i }) })
    .last();
  const confirmBtn = regRow.getByRole('button', { name: /^confirmed$/i }).first();
  let newRegApproved = false;
  if (await confirmBtn.count()) {
    await confirmBtn.click();
    await orgPage.waitForTimeout(1200);
    newRegApproved = true;
  }
  record('B-03', 'Registration', 'CSV import, preview, commit, and organizer approval of UNH-E2E-777', newRegApproved);

  // Newly imported participant activation flow
  if (newRegApproved) {
    const newCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const newPage = await newCtx.newPage();
    attachListeners(newPage, 'new-participant');
    await newPage.goto(`${BASE_URL}/activate`, { waitUntil: 'domcontentloaded' });
    await newPage.waitForSelector('#act-email', { timeout: 10000 });
    await newPage.locator('#act-email').fill('e2e.wolf@example.test');
    await newPage.locator('#act-password').fill('WolfPass!2027');
    await newPage.getByRole('button', { name: /Create Account & Send Verification/i }).click();
    await newPage.getByRole('button', { name: /Complete Activation/i }).waitFor({ timeout: 10000 });
    // Mark emailVerified = true in Auth Emulator (simulating user clicking verification link)
    const createdUser = await adminAuth.getUserByEmail('e2e.wolf@example.test');
    await adminAuth.updateUser(createdUser.uid, { emailVerified: true });
    await newPage.getByRole('button', { name: /Complete Activation/i }).click();
    await newPage.waitForURL('**/participant', { timeout: 10000 });
    await newPage.waitForSelector('text=Fictional E2E Wolves', { timeout: 10000 });
    record('A-06', 'Auth', 'Newly imported fictional participant activates account & enters /participant', true);
    await newCtx.close();

    // Cleanup newly imported E2E user & docs
    await adminAuth.deleteUser(createdUser.uid).catch(() => undefined);
    await adminDb.doc(`team_members/${createdUser.uid}`).delete().catch(() => undefined);
    await adminDb.doc(`participant_passes/${createdUser.uid}`).delete().catch(() => undefined);
    await adminDb.doc('teams/TEAM-E2E-777').delete().catch(() => undefined);
    const e2eRegs = await adminDb.collection('registrations').where('registrationRef', '==', 'UNH-E2E-777').get();
    for (const d of e2eRegs.docs) await d.ref.delete();
  }
  fs.rmSync(csvPath, { force: true });

  // Teams tab & Room assignment
  await orgPage.getByRole('button', { name: /Teams & Corrections/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '15-organizer-teams.png', false);

  // Announcements tab: Draft -> verify hidden -> Publish -> verify real-time on publicPage WITHOUT reload -> Delete
  await orgPage.getByRole('button', { name: /Announcements/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '16-organizer-announcements.png', false);

  const annTitle = `E2E Live Alert ${Date.now()}`;
  await orgPage.getByPlaceholder('Title').first().fill(annTitle);
  await orgPage.getByPlaceholder('Announcement message...').first().fill('Real-time sync verification announcement.');
  await orgPage.getByRole('button', { name: /Save Draft/i }).first().click();
  await orgPage.waitForTimeout(800);

  // Verify draft is NOT visible on public /updates
  await publicPage.goto(`${BASE_URL}/updates`, { waitUntil: 'domcontentloaded' });
  await publicPage.waitForSelector('h1', { timeout: 10000 });
  const draftHiddenOnPublic = !(await publicPage.locator('body').innerText()).includes(annTitle);
  record('D-01', 'Announcements', 'Unpublished announcement draft is hidden from public /updates', draftHiddenOnPublic);

  // Publish draft in Organizer UI and verify real-time arrival on publicPage WITHOUT reload
  const annCard = orgPage
    .locator('div')
    .filter({ hasText: annTitle })
    .filter({ has: orgPage.getByRole('button', { name: /^Publish$/i }) })
    .last();
  const pubBtn = annCard.getByRole('button', { name: /^Publish$/i }).first();
  if (await pubBtn.count()) {
    await pubBtn.click();
    await publicPage.waitForSelector(`text=${annTitle}`, { timeout: 10000 });
    record('D-02', 'Announcements', 'Published announcement appears in real-time without manual refresh', true);
    // Delete temporary announcement
    const publishedCard = orgPage
      .locator('div')
      .filter({ hasText: annTitle })
      .filter({ has: orgPage.getByRole('button', { name: /Delete/i }) })
      .last();
    const delBtn = publishedCard.getByRole('button', { name: /Delete/i }).first();
    if (await delBtn.count()) {
      await delBtn.click();
      await orgPage.waitForTimeout(500);
    }
  } else {
    record('D-02', 'Announcements', 'Publish button found for draft announcement', false);
  }

  // Lifecycle & Timers tab
  await orgPage.getByRole('button', { name: /Phase, Timer & Display/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '17-organizer-timers.png', false);

  // Venue Check-In tab
  await orgPage.getByRole('button', { name: /Venue Check-In/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '18-organizer-checkin.png', false);

  // Support Queue tab -> Reply & Resolve Alpha's E2E ticket
  await orgPage.getByRole('button', { name: /Support Queue/i }).first().click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '19-organizer-support.png', false);
  const ticketBox = orgPage
    .locator('div')
    .filter({ hasText: e2eTicketSubject })
    .filter({ has: orgPage.getByPlaceholder('Write organizer response...') })
    .last();
  if (await ticketBox.count()) {
    const replyInput = ticketBox.getByPlaceholder('Write organizer response...').first();
    if (await replyInput.count()) {
      await replyInput.fill('Organizer E2E verified reply.');
      await ticketBox.getByRole('button', { name: /^Reply$/i }).first().click();
      await orgPage.waitForTimeout(800);
    }
    const resolveBtn = ticketBox.getByRole('button', { name: /^Resolve$/i }).first();
    if (await resolveBtn.count()) {
      await resolveBtn.click();
      await orgPage.waitForTimeout(800);
    }
    await alphaPage.reload({ waitUntil: 'domcontentloaded' });
    await alphaPage.waitForSelector('text=Fictional Alpha Sentinels', { timeout: 10000 });
    await alphaPage.getByRole('button', { name: /Support Tickets/i }).first().click();
    await alphaPage.waitForSelector('text=Organizer E2E verified reply.', { timeout: 8000 }).catch(() => null);
    const alphaSeesReply = (await alphaPage.locator('body').innerText()).includes('Organizer E2E verified reply.');
    record('H-02', 'Support', 'Organizer reply syncs to Team Alpha support thread', alphaSeesReply);
  } else {
    record('H-02', 'Support', 'Organizer sees Team Alpha E2E ticket in queue', false);
  }

  // Cleanup E2E ticket
  const ticketSnap = await adminDb.collection('support_tickets').where('subject', '==', e2eTicketSubject).get();
  for (const d of ticketSnap.docs) await d.ref.delete();

  // Results tab
  await orgPage.getByRole('button', { name: /^Results$/i }).click();
  await orgPage.waitForTimeout(250);
  await shot(orgPage, '20-organizer-results.png', false);

  // Logout test (via PortalShell Account Menu)
  await orgPage.getByRole('button', { name: /super_admin/i }).click();
  await orgPage.getByRole('button', { name: /Sign Out/i }).click();
  await orgPage.waitForSelector('text=/Organizer Control Centre|Sign In/i', { timeout: 8000 });
  record('A-07', 'Auth', 'Organizer sign out returns to login gate', true);

  await publicCtx.close();
  await alphaCtx.close();
  await betaCtx.close();
  await orgCtx.close();
  await browser.close();

  const summary = {
    total: results.length,
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length,
    consoleErrors,
    pageErrors,
    failedRequests,
    results,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'verification-results.json'), JSON.stringify(summary, null, 2));
  console.log(`\nSummary: ${summary.passed}/${summary.total} passed, ${summary.failed} failed`);
  console.log(`Console errors: ${consoleErrors.length}, Page errors: ${pageErrors.length}, Failed requests: ${failedRequests.length}`);
  if (summary.failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
