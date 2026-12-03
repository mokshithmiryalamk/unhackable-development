# UNHACKABLE 2027 — Stage 2.5 Comprehensive Verification Report

**Date:** 2026-12-03  
**Environment:** Local Firebase Emulators (`demo-unhackable-2027` — Auth `127.0.0.1:9099`, Firestore `127.0.0.1:8080`, Functions `127.0.0.1:5001`, UI `127.0.0.1:4000`) + Vite Dev Server (`http://localhost:5173/`)  
**Evidence Directory:** `docs/review/stage-2.5-verification/`  
**Automated E2E & Visual Results JSON:** `docs/review/stage-2.5-verification/verification-results.json`

---

## 1. Executive Summary

All Stage 2.5 verification suites passed against the running Firebase Emulator Suite and Vite dev server after resolving **three real functional/visual bugs** discovered during verification:

1. **Organizer Support Ticket Reply `PERMISSION_DENIED` (`OrganizerOpsModules.tsx`):** Replying to a ticket wrote `status: 'awaiting_participant'`, which was rejected by `firestore.rules` (`isValidSupportTicket` permits `open | in_progress | resolved | closed`). Fixed by setting `status: 'in_progress'`.
2. **Stale `email_verified` Token During Participant Activation (`participantService.ts`):** `activateAfterVerification()` called `currentUser.reload()` without `currentUser.getIdToken(true)`, causing `activateParticipantAccount` Cloud Function to see `request.auth.token.email_verified === false` immediately after verification. Fixed by calling `await runtime.auth.currentUser.getIdToken(true)`.
3. **Light Theme Hero Artwork Washout & Ticker Badge Contrast (`src/styles/index.css`):** Overly opaque `html.light` gradient scrims (`via-[#020817]/84` at `0.92`, `to-[#020817]/30` at `0.65`) obscured `hero-monolith.jpg` in Light Theme, and `bg-[#062453]` lacked a light override while `text-[#DCEEFF]` became `#102b5b`, producing dark-on-dark text in `PORTAL NOTICE`. Fixed both overrides in `src/styles/index.css`.

Additionally, `tests/firestoreRules.test.ts` was updated to clean up its temporary `profile_corrections/corr1` doc in `beforeAll` so repeated runs against a persistent Firestore emulator remain idempotent.

---

## 2. Verification Suite Summary

| Check | Command | Result | Scope & Notes |
| :--- | :--- | :--- | :--- |
| Frontend TypeScript | `npm run typecheck` | **PASS (0 errors)** | Full strict `tsc -b` check |
| ESLint | `npm run lint` | **PASS (0 errors)** | Full repo lint |
| Unit Tests | `npm test` | **PASS (7/7)** | `registrationImport.test.ts` (1), `countdownAndIcs.test.ts` (6) |
| Firestore Security Rules | `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm test` | **PASS (9/9)** | `tests/firestoreRules.test.ts` against live emulator |
| Cloud Functions Integration | `RUN_EMULATOR_INTEGRATION=1 npm test` | **PASS (5/5)** | `tests/functionsIntegration.test.ts` testing all 6 Cloud Functions |
| Cloud Functions Build | `cd functions && npm run build` | **PASS** | `tsc` compilation of `functions/src/index.ts` |
| Production Build | `npm run build` | **PASS (594ms)** | `HomePage` 48.89 kB (`13.33 kB` gzip), `index.js` 271.82 kB (`87.13 kB` gzip), `hero-monolith.jpg` 440.99 kB |
| Playwright E2E + Visuals | `node scripts/verifyStage25.mjs` | **PASS (40/40)** | 4 independent browser contexts, 0 console errors, 0 page errors, 0 failed requests |

**Initial Homepage Load Metrics (Vite Dev / Localhost):**
- Requests: `82` | Transferred (dev unbundled modules): `19,809 KB` | `domContentLoaded`: `277ms` | `loadEvent`: `279ms`

---

## 3. Hero Artwork Investigation

- **Finding:** `src/assets/hero-monolith.jpg` (`1376×768`) loads cleanly (`complete: true`, `naturalWidth: 1376`, `opacity: 0.8`) in Dark Mode with Low-Data Mode disabled.
- **Why it appeared absent in some views:**
  1. **Low-Data Mode (`V-02`):** `HeroSection.tsx` intentionally suppresses heavy media (`{!lowDataMode && <img src={heroMonolithImg} ... />}`).
  2. **Light Theme (`V-03`):** `src/styles/index.css` applied `0.92` and `0.65` opaque light-gray gradients over the image, washing it out. Fixed in `src/styles/index.css` (`0.78` / `0.20` / `0.55`).

---

## 4. Workflow Verification Matrix

| Workflow | Test Performed | Expected vs Actual | Result | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **A. Authentication** | Unauthenticated `/participant` & `/admin` gating, invalid login alert, Alpha/Beta/Super Admin login, session persistence, newly imported participant activation (`UNH-E2E-777`), sign-out | Initially failed on newly imported activation due to stale ID token; fixed `getIdToken(true)`, retested **PASS** | **PASS** | **Fully verified end-to-end** |
| **B. Registration** | Public `/register-status` (`UNH-DEMO-101` + anti-enumeration), CSV import, preview, commit, organizer approval (`UNH-E2E-777`), `approveRegistration` CF | All UI + backend CF + Firestore writes succeeded | **PASS** | **Fully verified end-to-end** |
| **C. Team Workspaces** | Alpha leader profile edit + reload persistence, Beta isolated session (no Alpha team or tickets visible), Firestore Rules cross-team/non-leader denial | Real-time Firestore persistence & isolation verified | **PASS** | **Fully verified end-to-end** |
| **D. Announcements** | Organizer draft creation, verify hidden on `/updates`, publish in UI, verify real-time arrival on public `/updates` **without reload**, delete cleanup | Real-time `onSnapshot` propagation verified | **PASS** | **Fully verified end-to-end** |
| **E. Timers & Lifecycle** | `Phase, Timer & Display` tab verified (`17-organizer-timers.png`), countdown & `/display` verified | UI + `/live` + `/display` rendering verified | **PASS** | **UI verified + Backend rules verified** |
| **F. Competition Ops** | Challenges, Schedule, Results tabs rendered; `firestore.rules` unpublished results & draft denial verified (Test 1 in `firestoreRules.test.ts`) | Draft/unpublished isolation enforced by rules | **PASS** | **Backend verified + UI verified** |
| **G. Venue & Check-In** | Digital Pass & QR render in Alpha Portal (`UNH27-DEMOALPHA01`), `verifyAndCheckInPass` CF tested (first scan, duplicate scan, invalid pass, revoked pass, unauthorized participant) | CF transactions + QR rendering verified; physical camera requires hardware | **PASS** | **Fully verified (QR/manual); Camera requires physical hardware** |
| **H. Support Tickets** | Alpha creates ticket -> Organizer replies & resolves -> Alpha sees organizer reply after reload; Beta cannot see Alpha tickets | Initially failed on `awaiting_participant` status; fixed to `in_progress`, retested **PASS** | **PASS** | **Fully verified end-to-end** |
| **I. Organizer Roles** | `super_admin`, `organizer`, `editor` tested in `firestoreRules.test.ts` (Test 8) & `functionsIntegration.test.ts` (`editor` denied `approveRegistration`) | Backend rules & CF reject unauthorized roles | **PASS** | **Backend verified** |
| **J. 17 Public Features** | Global search (`Ctrl+K`), Notification Centre, `#about` anchor & history, mobile menu (`375px`), `/live`, `/schedule`, `/guidelines` search, `/resources` modal, `/gallery`, `/venue`, `/faq`, `/display`, `/manifest.webmanifest`, offline banner, Light/Dark themes, Low-Data Mode, responsive `320px`–`1920px` (0 overflow) | All 14 Playwright public checks + 5 responsive widths **PASS** | **PASS** | **Fully verified end-to-end** |
| **K. Private Data Protection** | Public search checked for `TEAM-ALPHA`/`UNH-DEMO-101` leaks (none), `revokeTeamMembership` CF tested, immutable `audit_logs` tested in `firestoreRules.test.ts` (Test 9) | Zero private leaks; audit log tampering denied | **PASS** | **Fully verified end-to-end** |

---

## 5. Cloud Functions Verification (`tests/functionsIntegration.test.ts`)

All 6 Cloud Functions in `functions/src/index.ts` were executed directly against `127.0.0.1:5001` with real Emulator Auth ID tokens:

1. `checkRegistrationStatus`: Input validation (`INVALID_ARGUMENT`), anti-enumeration (`not_found` on wrong email), case-insensitive match (`confirmed`/`received`).
2. `activateParticipantAccount`: Rejects unauthenticated (`UNAUTHENTICATED`), unverified email (`FAILED_PRECONDITION`), unmatched email (`PERMISSION_DENIED`); activates confirmed verified participant & creates `team_members` + `teams` + `participant_passes` atomically.
3. `approveRegistration`: Rejects unauthenticated, participant, and `editor` (`PERMISSION_DENIED`), missing `regId` (`INVALID_ARGUMENT`), missing doc (`NOT_FOUND`); organizer confirms registration & writes `audit_logs`.
4. `approveProfileCorrection`: Rejects participant (`PERMISSION_DENIED`); `super_admin` approves `teamName` correction & updates `teams/{teamId}`.
5. `revokeTeamMembership`: Rejects participant (`PERMISSION_DENIED`); `super_admin` sets `activationStatus: 'revoked'` and pass `status: 'revoked'`.
6. `verifyAndCheckInPass`: Rejects participant (`PERMISSION_DENIED`), unknown pass (`NOT_FOUND`); confirms first scan (`alreadyCheckedIn: false`), flags duplicate (`alreadyCheckedIn: true`), and blocks revoked pass (`FAILED_PRECONDITION`).

---

## 6. Consolidated Unfinished Stage 2.4 / 2.5 Inventory (For Stage 2.6 Planning)

- **Physical Camera QR Scanner Hardware Test:** `BarcodeDetector` camera stream check requires physical webcam hardware; manual opaque-token & Cloud Function check-in is verified.
- **Production FCM Push Broadcasts & Media Uploads:** Server-side FCM topic broadcast triggers and Firebase Storage media uploads remain deferred (require Blaze billing / production deployment).
- **Accessibility Polish:** Some form labels in `ParticipantPortalPage.tsx` (e.g., `Project Working Title`) lack explicit `htmlFor`/`id` bindings; recommended for Stage 2.6 accessibility pass.
- **Bundle Chunking:** `firebase-vendor` (`779 kB` uncompressed / `230 kB` gzip) triggers Vite's >500 kB chunk notice (expected for Firebase SDK vendor chunk; lazy-loaded dynamically).

---

## 7. Screenshot Evidence (`docs/review/stage-2.5-verification/`)

- `01-home-dark-1440.png` — Public homepage (Dark theme, Low-Data disabled, `1440×900`)
- `02-home-low-data-1440.png` — Public homepage (Low-Data Mode enabled)
- `03-home-light-1440.png` — Public homepage (Light theme after contrast & hero scrim fix)
- `04-home-mobile-375.png` — Mobile homepage (`375×812`)
- `05-live-hub.png` — Live Hub (`/live`)
- `06-register-status.png` — Registration status checker (`/register-status`)
- `07-login-activation.png` — Participant sign-in (`/login`)
- `08-participant-dashboard.png` — Authenticated Team Alpha dashboard (`/participant`)
- `09-team-profile.png` — Team Profile editor
- `10-team-progress.png` — Team Progress Tracker
- `11-digital-pass.png` — Digital Participant Pass & QR
- `12-participant-support.png` — Participant support conversations
- `13-organizer-overview.png` — Organizer Control Centre overview (`/admin`)
- `14-organizer-registrations.png` — Registration imports & approvals
- `15-organizer-teams.png` — Teams & corrections
- `16-organizer-announcements.png` — Announcement management
- `17-organizer-timers.png` — Phase, timer & display controls
- `18-organizer-checkin.png` — Venue check-in
- `19-organizer-support.png` — Support ticket queue
- `20-organizer-results.png` — Results management

---

## 8. Changed Files in Verification & Bug-Fix Pass

- `src/pages/admin/OrganizerOpsModules.tsx` — Fixed support reply status (`'in_progress'`), wired `verifyAndCheckInPass` to `getFirebaseFunctions()`
- `src/services/participantService.ts` — Added `getIdToken(true)` in `activateAfterVerification()`, wired to `getFirebaseFunctions()`
- `src/services/registrationService.ts` — Wired `checkRegistrationStatus` to `getFirebaseFunctions()`
- `src/services/firebaseClient.ts` & `src/config/env.ts` — Added Functions Emulator helper (`127.0.0.1:5001`)
- `src/styles/index.css` — Fixed Light Theme hero scrims and `bg-[#062453]` badge contrast
- `scripts/seedEmulator.mjs`, `firebase.json`, `package.json` — Admin SDK idempotent seeding & Functions Emulator config
- `tests/firestoreRules.test.ts` — Idempotent cleanup of `profile_corrections/corr1` in `beforeAll`
- `tests/functionsIntegration.test.ts` — Reusable Cloud Functions integration test suite (5 tests)
- `scripts/verifyStage25.mjs` — Reusable Playwright E2E & visual verification suite (40 checks + 20 screenshots)
