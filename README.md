# UNHACKABLE 2027

Official cybersecurity hackathon information portal for **KLH University**.

> **Current Status:** Stage 2 — Public Frontend Implementation Complete.  
> All public routes, responsive layouts, design tokens, motion components, and content-layer bindings are implemented and verified. Firebase integration and the private organizer admin portal are planned for Stage 3+.

---

## Technology Stack

**Frontend**
- React `19.3.1`
- TypeScript `5.9.3` (strict mode enabled)
- Vite `8.4.1`
- Tailwind CSS `4.3.5` (`@tailwindcss/vite`)
- React Router DOM `7.18.7`
- Motion `14.14.0`
- Lucide React `1.86.0`
- ESLint `10.16.0` + `typescript-eslint` `8.74.0`

**Planned Backend & Testing (Stage 3+)**
- Firebase Firestore, Authentication, Hosting (and Storage only if required)
- Vitest, Playwright, Firebase Emulator Suite, Grafana k6, Better Stack

---

## Design System & Typography

- **Colour Palette (Provisional):**
  - Midnight Navy `#03122E` (`--bg-primary`)
  - Deep Navy `#062453` (`--bg-secondary`)
  - Electric Blue `#0878F9` (`--accent-primary`)
  - Cyber Cyan `#00C8F5` (`--accent-secondary`)
  - Ice Blue `#DCEEFF` (`--text-secondary`)
  - Cloud White `#F7FAFF` (`--text-primary`)
- **Typography:** `Space Grotesk` (display/headings), `Plus Jakarta Sans` (body), `JetBrains Mono` (technical labels, timestamps, codes).

---

## Public Routes

- `/` — Main event portal (Hero, Announcement Ticker, Event Overview & Countdown, About, Proposed Tracks, Prize Showcase, Venue & Portal Directory)
- `/schedule` — 24-hour event timeline (`Asia/Kolkata` / IST) with pending state
- `/challenges` — Tracks & filterable problem statements
- `/guidelines` — Rules, eligibility, evaluation criteria, official documents, and accessible FAQs
- `/updates` — Full announcement feed with priority filtering (`all`, `pinned`, `emergency`)
- `/results` — Round-wise shortlists and final results (configurable visibility + pending state)
- `/admin` — Inactive Stage 1 placeholder (reserved for Stage 3/4 Firebase Auth + CMS)

---

## Development & Build Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Run TypeScript project build check (`tsc -b`) and production bundle (`vite build`) |
| `npm run typecheck` | Run TypeScript type checking (`tsc -b`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Implementation Status

- [x] Stage 1: Project Setup and Application Foundation
- [x] Stage 2: Public Portal UI/UX Design & Interactive Sections
- [ ] Stage 3: Firebase Integration, Security Rules & Live Content Sync
- [ ] Stage 4: Private Organizer Admin Portal
- [ ] Stage 5: Testing, Performance Hardening & Production Deployment
