# UNHACKABLE 2027

Official cybersecurity hackathon information portal for **KLH University**.

> **Current Status:** Stage 2.2 — Flagship UI/UX Transformation Complete.  
> All public routes, editorial layouts, bespoke hero artwork, React Bits integrations, lightweight usability features, and responsive compositions are verified. Firebase integration and the private organizer admin portal are planned for Stage 3+.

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

**External UI Components (Zero-Dependency Registry Integrations)**
- React Bits (`reactbits.dev`, MIT + Commons Clause): `LightRays`, `ElectricBorder`

**Planned Backend & Testing (Stage 3+)**
- Firebase Firestore, Authentication, Hosting (and Storage only if required)
- Vitest, Playwright, Firebase Emulator Suite, Grafana k6, Better Stack

---

## Design System & Typography

- **Creative Direction:** *UNHACKABLE — The Future of Digital Defence* (internal creative direction complementing the official taglines *Think Different. Build Better.* / *Innovate. Compete. Conquer.*).
- **Colour Tokens (`src/styles/index.css`):**
  - Abyssal Obsidian: `#020817` (`--bg-abyss`)
  - Midnight Navy: `#03122E` (`--bg-primary`)
  - Deep Navy: `#062453` (`--bg-secondary`)
  - Cobalt Slate: `#0B1F44` (`--surface-elevated`)
  - Electric Blue: `#0878F9` (`--accent-primary`)
  - Cyber Cyan: `#00C8F5` (`--accent-secondary`)
  - Ice Blue: `#DCEEFF` (`--text-secondary`)
  - Cloud White: `#F7FAFF` (`--text-primary`)
  - Muted Text (WCAG AA): `#93B4D8` (`--text-muted`)
- **Typography:** `Space Grotesk` (display/headings), `Plus Jakarta Sans` (body), `JetBrains Mono` (selective technical labels, timestamps, codes).

---

## Public Routes & Usability Features

- `/` — Main flagship portal (Cinematic Hero with bespoke `hero-monolith.jpg` + `LightRays`, Announcement Ticker, Event Scale & Countdown, Editorial Mission, Interactive Tracks Dossier, Sculptural Prize Monolith with `ElectricBorder`, Venue & Directory)
- `/schedule` — 24-hour event timeline (`Asia/Kolkata` / IST) with pending state
- `/challenges` — Tracks & filterable problem statements
- `/guidelines` — Rules, eligibility, evaluation criteria, official documents, and accessible FAQs
- `/updates` — Full announcement feed with priority filtering (`all`, `pinned`, `emergency`)
- `/results` — Round-wise shortlists and final results (configurable visibility + pending state)
- `/admin` — Inactive Stage 1 placeholder (reserved for Stage 3/4 Firebase Auth + CMS)
- **Usability Enhancements:** Top `ScrollProgressBar`, contextual `QuickAccessDock` with Back-to-Top, route-transition Motion wrapper, and `ShareEventButton` (Web Share API + clipboard fallback, safe against sharing `localhost`).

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
- [x] Stage 2.1: React Bits Integration & Visual Refinement
- [x] Stage 2.2: Flagship UI/UX Transformation
- [ ] Stage 3: Firebase Integration, Security Rules & Live Content Sync
- [ ] Stage 4: Private Organizer Admin Portal & Hardening
- [ ] Stage 5: Testing, Performance Hardening & Production Deployment
