# UNHACKABLE 2027 — Project Context

This document serves as the persistent architectural and scope reference for **UNHACKABLE 2027**.

---

## 1. Project Objectives

Build a cybersecurity hackathon platform for **KLH University** with three interfaces:

1. **Public Website** — Event information, schedules, announcements, handbook, and published results.
2. **Participant Portal** — Individual accounts and private team workspaces for readiness, digital passes, and support.
3. **Organizer Operations Centre** — Backend-enforced role-based access for registration operations, publishing, check-in, and support.

Registration remains external. Actual project submissions, automated judging, and certificate issuance are outside the approved scope. The current baseline is Stage 2.7 (`63e037d`, `review-stage-2.7`).

---

## 2. Preliminary Event Information (Unconfirmed)

> **Important:** All details below are preliminary planning values and must be confirmed against official organizer-approved materials before public launch.

- **Event:** UNHACKABLE 2027
- **Institution:** KLH University
- **Category:** National Level Cybersecurity Hackathon
- **Primary Tagline:** Think Different. Build Better.
- **Secondary Tagline:** Innovate. Compete. Conquer.
- **Proposed Duration:** 24 hours
- **Proposed Dates:** January 23–24, 2027 (exact start/end times pending)
- **Proposed Venue:** Aziz Nagar Campus
- **Proposed Tracks:** Cybersecurity, Networking, Artificial Intelligence
- **Preliminary Prize Pool:** ₹30,000 total (First: ₹15,000, Second: ₹10,000, Third: ₹5,000 — dynamically summed from prize entries)
- **Introductory About Copy:** Neutral draft copy in `src/data/mockPortalData.ts`, requiring official organizer approval.

---

## 3. Creative Direction & Design System

The [Stage 2.7 design direction](STAGE_2_7_DESIGN_DIRECTION.md) uses ETHGlobal as the primary public reference, Hack the North and TreeHacks for creative inspiration, and Devfolio for portal workflows. Stage 2.7 uses editorial topology artwork and preserves the existing palette in light and dark themes. The Stage 2.2 notes below record the earlier direction.

- **Internal Creative Concept:** *UNHACKABLE — The Future of Digital Defence*.
- **Inspected Design References:**
  - `awwwards.com` (cybersecurity & tech event dark-mode sites, layered data depth, clear high-contrast CTAs)
  - `godly.website` (editorial typography systems, sub-surface obsidian tones, `1px` hairline structural dividers, asymmetric hero framing)
  - `21st.dev` (dark hero grid compositions, interactive bento/dossier patterns)
  - `reactbits.dev` (`LightRays` and `ElectricBorder` TS+TW registry components)
- **Colour Palette (`src/styles/index.css`):** Abyssal Obsidian (`#020817`), Midnight Navy (`#03122E`), Deep Navy (`#062453`), Cobalt Slate (`#0B1F44`), Electric Blue (`#0878F9`), Cyber Cyan (`#00C8F5`), Ice Blue (`#DCEEFF`), Cloud White (`#F7FAFF`), Muted Text (`#93B4D8`).
- **Typography:** `Space Grotesk` (display/headings, `clamp(2.25rem, 10vw, 8.25rem)` hero), `Plus Jakarta Sans` (body), `JetBrains Mono` (selective technical labels/timestamps).
- **Graphical Assets:** Bespoke generated hero architectural artwork (`src/assets/hero-monolith.jpg`, not an official university/event logo) + custom SVG domain schematics in `TracksSection.tsx`.

---

## 4. Architecture, Usability & Accessibility

- **Data Boundary:** All public components consume `usePortalContent()` backed by `contentService` (`ContentProvider`) and `cacheService` (`localStorage` + memory fallback).
- **Runtime Modes:** Local full-stack development uses Firebase Auth, Firestore, and Functions emulators. The standalone review build uses fictional local data and isolated demos.
- **Usability Enhancements:** `ScrollProgressBar`, `QuickAccessDock` (with Back-to-Top), `ShareEventButton` (`VITE_PUBLIC_SITE_URL` configurable; prevents sharing `localhost`), and route-entry Motion transitions.
- **Performance & Accessibility:** `MotionConfig reducedMotion="user"`, CSS `prefers-reduced-motion`, mobile static fallback for `LightRays`, route-level `React.lazy`, `ErrorBoundary` isolation, WCAG AA contrast, and verified zero overflow at `320px`, `375px`, and `1440px`.

---

## 5. Missing Official Assets & Confirmations

1. Official UNHACKABLE 2027 logo and KLH University official logo (`public/branding/`).
2. Official posters, sponsor logos, and faculty/judge/mentor profiles.
3. Confirmed event dates, exact IST kickoff/closing times, and 24-hour session schedule.
4. Confirmed venue room details and campus map URL.
5. Confirmed rules, eligibility, evaluation criteria, FAQs, downloadable rulebooks/PDFs, and official contact email/social links.
6. Official problem statements per track and `VITE_PUBLIC_SITE_URL` production domain.
