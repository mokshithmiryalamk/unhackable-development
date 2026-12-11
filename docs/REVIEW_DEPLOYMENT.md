# UNHACKABLE 2027 — External Review Deployment Guide

The Stage 2.7 external review release (`63e037d`) is hosted on a **Render Static Site** connected to the **private GitHub repository** `unhackable-development`. Faculty, organizers, and reviewers can evaluate the platform using isolated fictional data.

---

## 1. Repository & Branch Strategy

- **Private Repository:** `mokshithmiryalamk/unhackable-development` (Private)
- **`main` (Development Branch):** Ongoing local development, Firebase Emulator integration, and automated tests.
- **`review` (Review Branch):** Deliberately approved review checkpoints only. Connected to Render Static Site with `autoDeploy: false` so unfinished `main` commits are never published automatically.
- **Release Tags:** `review-stage-2.6` (prior), `review-stage-2.7` (current Stage 2.7 release)

### Updating the Review Website (Same URL)
1. Complete and verify changes on `main` (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build:review`).
2. Fast-forward or merge approved commit into `review` (`git checkout review && git merge --ff-only main && git push origin review && git checkout main`).
3. Tag the release (e.g., `git tag review-stage-2.7 && git push origin review-stage-2.7`).
4. Trigger a manual deploy in Render Dashboard for the existing `unhackable2027` Static Site.

### Rollback Procedure
- In Render Dashboard → `unhackable2027` → **Events / Deploys**, select the previous successful deploy and click **Rollback to this deploy**, OR reset `review` to the prior release tag (`git push origin <prior-tag>:review`) and trigger manual deploy.

---

## 2. Isolated Review Build (`npm run build:review`)

- **Build Command:** `npm ci && npm run build:review`
- **Publish Directory:** `dist-review`
- **Node.js Version:** `22.14.0` (LTS)
- **Compile-Time Isolation (`vite.config.ts`):** When `mode === 'review'`, `vite.config.ts` forces:
  - `VITE_REVIEW_MODE="true"`
  - `VITE_DATA_SOURCE_MODE="local"`
  - All `VITE_FIREBASE_*` and `VITE_*_EMULATOR_*` variables forced to `""` so `.env.local` cannot leak into `dist-review`.
  - `<meta name="robots" content="noindex, nofollow" />` injected into `dist-review/index.html`.
- **Service Worker Cache Isolation (`public/sw.js`):** Registers `/sw.js?review=1` in review mode, using cache namespace `unhackable-2027-review-v1` (distinct from `unhackable-2027-public-v1`). Before production launch, remove `VITE_REVIEW_MODE` so clients transition cleanly to the production cache namespace.

---

## 3. Review Demonstrations & Security Precautions

- **Development Preview Banner (`ReviewPreviewBanner.tsx`):** Displays `"Development Preview — UNHACKABLE 2027. Event information and functionality are subject to change."` and links to `/demo/participant` and `/demo/organizer` only in review mode.
- **Sanitized Demonstrations (`src/data/reviewDemoData.ts`):**
  - `/demo/participant` (`DemoParticipantPage.tsx`) — Read-only/local-simulated Participant Portal with `PREVIEW-NON-OPERATIONAL-PASS`.
  - `/demo/organizer` (`DemoOrganizerPage.tsx`) — Read-only/local-simulated Organizer Operations Centre.
  - Both routes are excluded from normal production builds (`appEnv.isReviewMode` guard in `src/App.tsx`).
- **Authentication Routes (`/login`, `/activate`, `/admin`, `/participant`):** Live Firebase Auth is disabled in review mode; `/login` and `/activate` display a preview notice directing reviewers to `/demo/participant`.

---

## 4. Render Static Site Configuration (`render.yaml`)

- **Hosted Review URL:** `https://unhackable2027.onrender.com`
- **Participant Demo URL:** `https://unhackable2027.onrender.com/demo/participant`
- **Organizer Demo URL:** `https://unhackable2027.onrender.com/demo/organizer`
- **Render Dashboard Service URL:** `https://dashboard.render.com/static/srv-dc8l8nui0phs73d25hd0`
- **Blueprint URL:** `https://dashboard.render.com/blueprint/exs-dc8l8f2fngtc739ctkf0`
- **Service Type:** Static Site (Free tier, HTTPS enabled, `autoDeploy: false`, no paid compute/DB/workers)
- **SPA Rewrite:** `/*` → `/index.html` (`rewrite`)
- **Cache Headers:** `no-cache, no-store, must-revalidate` on `/index.html` and `/sw.js`; immutable 1-year cache on `/assets/*`.
- **Hosted verification** — The saved Stage 2.7 run of `scripts/verifyHostedReview.mjs` recorded 10/10 passes, zero console or page errors, and zero localhost, emulator, or Firebase requests. Local screenshots and JSON are in `docs/review/stage-2.7-deployment/`. Prior Stage 2.6 evidence is in `docs/review/stage-2.6-deployment/`.

---

## 5. Future Public Release & Private Repo Retirement Strategy (Not Executed Yet)

1. When UNHACKABLE 2027 is finalized and approved for official launch, create a **brand-new public repository** (`unhackable-2027`) with clean production source, docs, and zero development artifacts/logs.
2. Connect the production frontend to live Firebase (`VITE_DATA_SOURCE_MODE=firebase`), deploy `firestore.rules` and Cloud Functions, and remove review-only routes/banners.
3. Point the Render Static Site (or final host) to `unhackable-2027` while preserving the shared URL.
4. Only after verifying production hosting and backing up private history locally, obtain explicit approval and delete `unhackable-development`.
