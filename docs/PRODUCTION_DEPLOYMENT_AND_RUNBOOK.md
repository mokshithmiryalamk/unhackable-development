# UNHACKABLE 2027 — Production Deployment Plan & Operational Runbook

## 1. Production Architecture & Hosting Comparison

| Layer | Planned Production Service | Notes & Isolation |
|---|---|---|
| Frontend Static Hosting | **Render Static Site** (existing `unhackable2027`, `dist-review` for preview) OR **Firebase Hosting** (`dist`) | Render is already configured with `render.yaml` and manual deploys (`review` branch). Firebase Hosting is recommended for final launch if unified custom-domain SSL, same-origin `/__/auth/` handlers, and atomic rollbacks alongside Rules/Functions are desired. Keep `review` isolated from production Firebase. |
| Authentication | **Firebase Authentication** (Email/Password + Email Verification) | Individual participant accounts activated only after confirmed registration + verified email (`activateParticipantAccount`). |
| Database | **Cloud Firestore** (`firestore.rules` + `firestore.indexes.json`) | Deny-by-default rules, cross-team isolation, immutable `audit_logs`, backend-only `rate_limits`, and `sync_runs` restricted to `super_admin`/`organizer`. |
| Trusted Backend | **Cloud Functions for Firebase (v2)** (`functions/src/index.ts`) | Handles `checkRegistrationStatus`, `activateParticipantAccount`, `approveRegistration`, `approveProfileCorrection`, `verifyAndCheckInPass`, `revokeTeamMembership`, `lookupCheckInRoster`, `processScheduledPublications`, and `syncRegistrationsFromSource`. |
| Future Sheets Sync (Stage 3.0B) | **Google Sheets API (Read-Only) via Cloud Functions + Firebase Secret Manager** | Service account JSON / OAuth credentials stored strictly in Firebase Secrets (`defineSecret`), never in `.env` or Git. |

## 2. Billing, Free-Tier Limits & Estimated Costs

- **Firebase Spark (Free) vs Blaze (Pay-as-you-go):**
  - Spark includes generous free tiers for Auth (50k MAU) and Firestore (50k reads/day, 20k writes/day, 1 GiB storage).
  - **Blaze Plan is required** to deploy Cloud Functions v2 (Artifact Registry / Cloud Run) and to make outbound network calls (future Google Sheets API in Stage 3.0B).
- **Estimated Operational Cost (250–2000 participants):**
  - Within a 1–2 month hackathon window, typical usage remains largely inside Blaze free-tier allowances; expected cost is **\$0–\$15/month** (with a mandatory Google Cloud billing budget alert at \$5 / \$15).
- **Required Approvals Before Production Provisioning:**
  1. Faculty / Organizing Committee approval to create the production Firebase project and enable Blaze with a capped budget alert.
  2. Overall EC approval of the final registration link, spreadsheet access, and payment verification SOP.

## 3. Environment Variables, Domain & Monitoring

- **Frontend (`VITE_*`):** `VITE_DATA_SOURCE_MODE=firebase` plus public Firebase Web SDK config (`VITE_FIREBASE_API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`). Never commit `.env.local` or service-account keys.
- **HTTPS & Domain:** Both Render Static Site and Firebase Hosting provision managed TLS certificates automatically; add custom domain to Firebase Auth Authorized Domains before launch.
- **Monitoring:** Enable Firebase Functions error alerts + Cloud Logging; audit sensitive organizer actions via immutable `audit_logs` and `sync_runs`.

## 4. Synthetic Capacity Findings & Limitations

Measured locally (Node/Vitest, client/shared logic only) for 250, 500, 1000, and 2000 synthetic participants (`tests/capacityBenchmark.test.ts`):
- **250 pax (63 teams):** `9.9 ms` total (`import 4.4ms`, `stats 0.3ms`, `csv 1.0ms`, `backup 1.1ms`, `syncPreview 3.0ms`).
- **500 pax (125 teams):** `10.1 ms` total (`import 2.3ms`, `stats 0.0ms`, `csv 1.2ms`, `backup 1.4ms`, `syncPreview 5.2ms`).
- **1000 pax (250 teams):** `19.4 ms` total (`import 5.6ms`, `stats 0.1ms`, `csv 2.5ms`, `backup 2.6ms`, `syncPreview 8.7ms`).
- **2000 pax (500 teams):** `41.0 ms` total (`import 10.4ms`, `stats 0.1ms`, `csv 1.6ms`, `backup 6.3ms`, `syncPreview 22.7ms`).
- **UI Pagination & Backend Caps:** `DataTable` paginates at 10 rows/page (`DataTable.tsx`); `syncRegistrationsFromSource` caps batches at 1,000 rows/call and enforces transactional rate limits (`rate_limits/{key}`).
- *Limitation:* Local benchmarks do not measure live Google Cloud cold starts, Firestore network RTT, or concurrent browser WebSocket fan-out.

## 5. Operational & Contingency Runbook

1. **Failed Synchronization Recovery:**
   - Check `Recent Sync Runs` in `Imports & Approvals`. If `partial_failure`, fix/inspect the error summary and click `Run Authorized Sync` again — `sourceId` + `sourceFingerprint` ensure 100% idempotent retry without duplicates.
   - If a stale lock blocks sync (`FAILED_PRECONDITION`), locks auto-expire after **60 seconds**.
2. **Manual CSV/XLSX Import Fallback:**
   - Export responses from Google Sheets as `.csv` or `.xlsx` and upload via `Import Registrations (Google Form CSV / XLSX)` in `Imports & Approvals`.
3. **Backup & Non-Destructive Restoration:**
   - Before major bulk operations, click `Export Backup JSON` (`schemaVersion: "2.9b"`).
   - To recover missing records, upload the `.json` file under `Validate registration backup JSON` and click `Restore Missing Record(s)` (merges missing `registrationRef`/`teamId` records only; never overwrites or deletes existing records).
4. **Offline Event-Day Check-In & Reconciliation:**
   - Before gate opening, download `Export Minimal Offline Roster CSV` (PII-free: `teamId, teamName, domain, registrationStatus, venueRoom, checkedIn`).
   - During internet/Firebase outages, record check-ins on the offline CSV. When connectivity returns, upload via `Offline Check-In Reconciliation`; already checked-in teams are skipped automatically to prevent duplicate attendance records.
5. **Deployment Rollback & Standard Emulator Verification:**
   - **Frontend Rollback:** Re-deploy the previous tagged commit/release on Render (`review-stage-2.7`, etc.) or `firebase hosting:rollback`.
   - **Standard Emulator Verification Command:** Always run `npm run test:emulators` (`vitest run --no-file-parallelism`) with `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` and `RUN_EMULATOR_INTEGRATION=1` so `firestoreRules.test.ts` and `functionsIntegration.test.ts` execute sequentially against `demo-unhackable-2027`.
