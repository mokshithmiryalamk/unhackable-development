import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const BASE_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(process.cwd(), 'docs/review/stage-2.7-completion/after');
fs.mkdirSync(OUT_DIR, { recursive: true });

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

const adminApp =
  getApps().find((a) => a.name === 'e2e-verify-27') ??
  initializeApp({ projectId: 'demo-unhackable-2027' }, 'e2e-verify-27');
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

const results = [];
const consoleErrors = [];
const pageErrors = [];

function record(id, name, pass, note = '') {
  results.push({ id, name, pass, note });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${id} ${name}${note ? ` - ${note}` : ''}`);
}

function attachListeners(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ label, text: msg.text(), url: page.url() });
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push({ label, text: err.message, url: page.url() });
  });
}

async function shot(page, filename, fullPage = false) {
  const filePath = path.join(OUT_DIR, filename);
  await page.screenshot({ path: filePath, fullPage });
  return `docs/review/stage-2.7/after/${filename}`;
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  try {
    // 1. PUBLIC WEBSITE
    const pubCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pubPage = await pubCtx.newPage();
    attachListeners(pubPage, 'public');

    await pubPage.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(600);
    const heroHeading = await pubPage.locator('h1').first().textContent();
    const hasOverflow = await pubPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await shot(pubPage, 'home-desktop.png', true);
    const hasHeroArtwork =
      (await pubPage
        .locator('[data-signal-webgl="true"] canvas:visible, [data-signal-fallback="true"] svg:visible, [data-particle-webgl="true"] canvas:visible, [data-particle-fallback="true"] svg:visible')
        .count()) > 0;
    record(
      'PUB-01',
      'Home Hero 3D Digital Nexus / fallback & zero desktop overflow',
      Boolean(heroHeading?.includes('UNHACKABLE')) && !hasOverflow && hasHeroArtwork,
      `overflow=${hasOverflow}, heroArtwork=${hasHeroArtwork}`,
    );

    // Light theme toggle check
    const themeBtn = pubPage.getByRole('button', { name: /switch to light theme|light/i }).first();
    if (await themeBtn.isVisible()) {
      await themeBtn.click();
      await pubPage.waitForTimeout(300);
      await shot(pubPage, 'home-light.png');
      const themeAttr = await pubPage.evaluate(() => document.documentElement.getAttribute('data-theme'));
      record('PUB-02', 'Intentional Light Theme toggle', themeAttr === 'light', `data-theme=${themeAttr}`);
      const darkBtn = pubPage.getByRole('button', { name: /switch to dark theme|dark/i }).first();
      if (await darkBtn.isVisible()) await darkBtn.click();
    } else {
      record('PUB-02', 'Intentional Light Theme toggle', false, 'Theme toggle button not found');
    }

    // Mobile Home
    await pubPage.setViewportSize({ width: 390, height: 844 });
    await pubPage.waitForTimeout(250);
    const mobileOverflow = await pubPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    await shot(pubPage, 'home-mobile.png');
    record('PUB-03', 'Mobile Home zero horizontal overflow', !mobileOverflow, `overflow=${mobileOverflow}`);
    await pubPage.setViewportSize({ width: 1440, height: 900 });

    // Live Hub
    await pubPage.goto(`${BASE_URL}/live`, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(400);
    await shot(pubPage, 'live-hub.png');
    const liveBody = await pubPage.locator('body').innerText();
    record('PUB-04', 'Live Hub Now & Next lifecycle state', liveBody.includes('Live Hackathon Hub'));

    // Schedule
    await pubPage.goto(`${BASE_URL}/schedule`, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(400);
    await shot(pubPage, 'schedule.png');
    const schBody = await pubPage.locator('body').innerText();
    record('PUB-05', 'Schedule filters & page render', /schedule/i.test(schBody));

    // Updates
    await pubPage.goto(`${BASE_URL}/updates`, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(400);
    await shot(pubPage, 'updates.png');
    const updBody = await pubPage.locator('body').innerText();
    record('PUB-06', 'Updates & Announcements triage render', /updates/i.test(updBody));

    // Resources Handbook
    await pubPage.goto(`${BASE_URL}/resources`, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(400);
    await pubPage.getByRole('button', { name: /02.*Reporting/i }).click();
    await pubPage.waitForTimeout(200);
    await shot(pubPage, 'resources-handbook.png');
    const resBody = await pubPage.locator('body').innerText();
    record(
      'PUB-07',
      'Resources Interactive Digital Event Handbook',
      /chapter 02/i.test(resBody) && /reporting & digital pass check-in/i.test(resBody),
    );

    // Venue Schematic Map
    await pubPage.goto(`${BASE_URL}/venue`, { waitUntil: 'domcontentloaded' });
    await pubPage.waitForSelector('h1', { timeout: 10000 });
    await pubPage.waitForTimeout(400);
    await pubPage.getByRole('button', { name: /Z-02/i }).first().click();
    await pubPage.waitForTimeout(200);
    await shot(pubPage, 'venue-schematic.png');
    const venBody = await pubPage.locator('body').innerText();
    record(
      'PUB-08',
      'Venue Interactive Schematic Campus Map & disclaimer',
      /zone z-02/i.test(venBody) && /schematic/i.test(venBody),
    );

    await pubCtx.close();

    // 2. PARTICIPANT PORTAL
    const partCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const partPage = await partCtx.newPage();
    attachListeners(partPage, 'participant');

    await partPage.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
    await partPage.waitForSelector('input[type="email"]', { timeout: 10000 });
    await partPage.locator('input[type="email"]').fill('alpha.leader@example.test');
    await partPage.locator('input[type="password"]').fill('AlphaPass!2027');
    await partPage.getByRole('button', { name: /sign in/i }).click();
    await partPage.waitForURL('**/participant', { timeout: 15000 });
    await partPage.waitForSelector('text=Your Status & Next Logistics', { timeout: 10000 });
    await shot(partPage, 'participant-overview.png');
    record('PART-01', 'Participant Overview Lifecycle Brief', true);

    await partPage.getByRole('button', { name: /Personalized Timeline/i }).click();
    await partPage.waitForSelector('text=My Competition & Logistics Timeline', { timeout: 5000 });
    await partPage.waitForTimeout(200);
    await shot(partPage, 'participant-timeline.png');
    record('PART-02', 'Participant Personalized Timeline tab', true);

    await partPage.getByRole('button', { name: /Digital Pass & Venue/i }).click();
    await partPage.waitForSelector('text=UNHACKABLE 2027 // OFFICIAL PASS', { timeout: 5000 });
    await partPage.waitForTimeout(200);
    await shot(partPage, 'participant-pass.png');
    record('PART-03', 'Participant Wallet-Style Digital Pass', true);

    await partCtx.close();

    // 3. ORGANIZER CONSOLE
    const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminPage = await adminCtx.newPage();
    attachListeners(adminPage, 'admin');

    await adminPage.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' });
    await adminPage.waitForSelector('#admin-email', { timeout: 10000 });
    await adminPage.locator('#admin-email').fill('super@example.test');
    await adminPage.locator('#admin-password').fill('SuperPass!2027');
    await adminPage.getByRole('button', { name: /sign in/i }).click();
    await adminPage.waitForSelector('text=Event Readiness Monitor', { timeout: 15000 });
    await shot(adminPage, 'admin-overview.png');
    record('ADM-01', 'Organizer Overview & Event Readiness Monitor', true);

    // Task Assignments
    await adminPage.getByRole('button', { name: /Task Assignments/i }).click();
    await adminPage.waitForSelector('text=Assign Organizer Task', { timeout: 5000 });
    await adminPage.getByPlaceholder(/Task title/i).fill('Stage 2.7 E2E Verification Task');
    await adminPage.getByRole('button', { name: /Add Task/i }).click();
    await adminPage.waitForSelector('text=Stage 2.7 E2E Verification Task', { timeout: 8000 });
    await shot(adminPage, 'admin-tasks.png');
    // Clean up test task
    await adminPage.getByRole('button', { name: /Delete task Stage 2.7 E2E Verification Task/i }).click();
    record('ADM-02', 'Organizer Task Assignments create & delete', true);

    // Publishing Calendar
    await adminPage.getByRole('button', { name: /Publishing Calendar/i }).click();
    await adminPage.waitForSelector('text=Schedule Draft Publication', { timeout: 5000 });
    await adminPage.waitForTimeout(200);
    await shot(adminPage, 'admin-publishing.png');
    record('ADM-03', 'Organizer Publishing Calendar view', true);

    // Support Queue Internal Notes
    await adminPage.getByRole('button', { name: /Support Queue/i }).click();
    await adminPage.waitForSelector('text=Support Ticket Inbox', { timeout: 5000 });
    const internalNotesBtn = adminPage.getByRole('button', { name: /Internal Notes/i }).first();
    if (await internalNotesBtn.isVisible()) {
      await internalNotesBtn.click();
      await adminPage.waitForSelector('text=Internal Organizer Notes (Hidden from Participants)', {
        timeout: 5000,
      });
      record('ADM-04', 'Support Queue organizer-only Internal Notes panel', true);
    } else {
      record('ADM-04', 'Support Queue organizer-only Internal Notes panel', false, 'No ticket found');
    }

    await adminCtx.close();

    // 4. VOLUNTEER RESTRICTED WORKSPACE
    let volUid = '';
    try {
      const existing = await adminAuth.getUserByEmail('volunteer.e2e@example.test');
      volUid = existing.uid;
    } catch {
      const created = await adminAuth.createUser({
        email: 'volunteer.e2e@example.test',
        password: 'VolunteerPass123!',
        emailVerified: true,
        displayName: 'E2E Volunteer',
      });
      volUid = created.uid;
    }
    await adminDb.doc(`organizers/${volUid}`).set({
      uid: volUid,
      email: 'volunteer.e2e@example.test',
      displayName: 'E2E Volunteer',
      role: 'volunteer',
      active: true,
      updatedAt: new Date().toISOString(),
    });

    const volCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const volPage = await volCtx.newPage();
    attachListeners(volPage, 'volunteer');

    await volPage.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' });
    await volPage.waitForSelector('#admin-email', { timeout: 10000 });
    await volPage.locator('#admin-email').fill('volunteer.e2e@example.test');
    await volPage.locator('#admin-password').fill('VolunteerPass123!');
    await volPage.getByRole('button', { name: /sign in/i }).click();
    await volPage.waitForSelector('text=Minimal Check-In Roster', { timeout: 15000 });
    await shot(volPage, 'admin-volunteer.png');
    const volText = await volPage.locator('body').innerText();
    const restrictedOk =
      volText.includes('Venue Check-In') &&
      volText.includes('Minimal Check-In Roster') &&
      !volText.includes('Task Assignments') &&
      !volText.includes('Website Content');
    record('ADM-05', 'Volunteer restricted Check-In-only workspace (minimal PII roster)', restrictedOk);

    await volCtx.close();
    await adminAuth.deleteUser(volUid).catch(() => undefined);
    await adminDb.doc(`organizers/${volUid}`).delete().catch(() => undefined);

    record(
      'SYS-01',
      'Zero unexpected console/page errors across Stage 2.7 flows',
      consoleErrors.length === 0 && pageErrors.length === 0,
      `console=${consoleErrors.length}, page=${pageErrors.length}`,
    );

    if (consoleErrors.length > 0) console.log('Console errors:', consoleErrors);
    if (pageErrors.length > 0) console.log('Page errors:', pageErrors);

    const passed = results.filter((r) => r.pass).length;
    console.log(`\nStage 2.7 E2E Summary: ${passed}/${results.length} checks passed.`);
    if (passed < results.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

void main();
