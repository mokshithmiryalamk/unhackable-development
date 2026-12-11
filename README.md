# UNHACKABLE 2027

Official cybersecurity hackathon information and live event management portal for **KLH University**.

> **Current status** — Stage 2.7 Polish & Review Release (`63e037d`, `review-stage-2.7`). The platform includes the public website, a participant portal with private team workspaces, and a role-based organizer operations centre. The [external review build](docs/REVIEW_DEPLOYMENT.md) uses fictional data and runs independently of Firebase.

---

## Technology Stack

**Frontend**
- React `19.3.1` • TypeScript `5.9.3` (strict) • Vite `8.4.1` • Tailwind CSS `4.3.5`
- React Router DOM `7.18.7` • Motion `14.14.0` • Lucide React `1.86.0` • QRCode `1.5.x`
- React Bits (`LightRays`, `ElectricBorder`)

**Backend & Security Foundation**
- Firebase SDK (`firebase` — Auth, Firestore, Messaging)
- `firestore.rules` (deny-by-default RBAC, draft/published separation, immutable audit logs)
- `firebase.json` (Firestore Rules and Auth, Firestore, and Functions emulators)

**Testing & Linting**
- Vitest `4.1.12` • Playwright verification scripts • ESLint `10.16.0` + `typescript-eslint` `8.74.0`

---

## Public, Participant & Organizer Routes

- `/` — Event overview, topology artwork, countdown, mission, competition domains, participation steps, prizes, and venue
- `/about` — Expanded About page (`/#about` anchor also works across all routes)
- `/live` — Live Hackathon Hub (event phase, current round, countdowns, alerts, updates)
- `/schedule` — 24-hour timeline (`Asia/Kolkata`) with local bookmarks & `.ics` calendar export
- `/challenges` — Tracks & filterable problem statements
- `/guidelines` — Rules, eligibility, evaluation rubric, resources, and FAQs
- `/updates` — Full announcement feed with priority filtering
- `/results` — Searchable & filterable round-wise shortlists and winners
- `/resources` — Official handbooks & downloadable documents
- `/venue` — Venue & Campus Guide
- `/gallery` — Category-filtered event gallery with lightbox
- `/faq` — Dedicated FAQs page
- `/display` — Full-screen auditorium/projector display mode
- `/register-status`, `/activate`, `/login`, `/participant/*` — External registration status, individual account activation and sign-in, and the private team workspace
- `/admin` — Role-based organizer operations centre

---

## Firebase & Organizer Provisioning

1. Copy `.env.example` to `.env.local`.
2. For local full-stack development, set `VITE_DATA_SOURCE_MODE=emulator`, run `npm run emulators:start`, and seed fictional data with `npm run emulators:seed`.
3. For live Firebase, set `VITE_DATA_SOURCE_MODE=firebase` and populate `VITE_FIREBASE_*` keys.
4. Provision the initial `super_admin` in Firebase Auth and create `organizers/{uid}` in Firestore with `{ uid, email, displayName, role: "super_admin", active: true, updatedAt }`.
5. Deploy `firestore.rules` via `firebase deploy --only firestore:rules` before opening public writes/reads.

---

## Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Run `tsc -b` and `vite build` |
| `npm run build:review` | Build the standalone review site in `dist-review` |
| `npm run typecheck` | Run TypeScript strict check |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest, with emulators required for integration coverage |
| `npm run test:rules` | Run Firestore rules checks with the Firestore emulator |
| `npm run preview` | Preview production `dist/` build |
