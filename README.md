# UNHACKABLE 2027

Official cybersecurity hackathon information and live event management portal for **KLH University**.

> **Current Status:** Stage 2.3 — Advanced UI/UX, Feature Expansion & Integrated Firebase Foundation.  
> All 17 approved public features, About anchor navigation fix, Light/Dark theme toggle, Live Hub, Venue Display, PWA manifest/SW, Firebase Firestore/Auth/Security Rules foundation, and Organizer Control Centre are implemented. Local mode is active until Firebase project credentials (`.env.local`) are supplied.

---

## Technology Stack

**Frontend**
- React `19.3.1` • TypeScript `5.9.3` (strict) • Vite `8.4.1` • Tailwind CSS `4.3.5`
- React Router DOM `7.18.7` • Motion `14.14.0` • Lucide React `1.86.0` • QRCode `1.5.x`
- React Bits (`LightRays`, `ElectricBorder`)

**Backend & Security Foundation**
- Firebase SDK (`firebase` — Auth, Firestore, Messaging)
- `firestore.rules` (deny-by-default RBAC, draft/published separation, immutable audit logs)
- `firebase.json` (Firestore Rules + Auth/Firestore Emulator Suite config)

**Testing & Linting**
- Vitest `4.1.12` • ESLint `10.16.0` + `typescript-eslint` `8.74.0`

---

## Public & Organizer Routes

- `/` — Flagship portal (Hero + Countdown, Announcement Ticker, Event Scale, Mission `#about`, Tracks Dossier, Prize Monolith, Venue & Directory)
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
- `/admin` — Firebase Auth-gated Organizer Control Centre

---

## Firebase & Organizer Provisioning

1. Copy `.env.example` to `.env.local`.
2. For local emulator testing, set `VITE_DATA_SOURCE_MODE=emulator` and run Firebase Emulators (`firebase.json` configures Auth `9099` and Firestore `8080`).
3. For live Firebase, set `VITE_DATA_SOURCE_MODE=firebase` and populate `VITE_FIREBASE_*` keys.
4. Provision the initial `super_admin` in Firebase Auth and create `organizers/{uid}` in Firestore with `{ uid, email, displayName, role: "super_admin", active: true, updatedAt }`.
5. Deploy `firestore.rules` via `firebase deploy --only firestore:rules` before opening public writes/reads.

---

## Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Run `tsc -b` and `vite build` |
| `npm run typecheck` | Run TypeScript strict check |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |
| `npm run preview` | Preview production `dist/` build |
