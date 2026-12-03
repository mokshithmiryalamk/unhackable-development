# UNHACKABLE 2027 — Project Context

This document serves as the persistent architectural and scope reference for **UNHACKABLE 2027**.

---

## 1. Project Objectives

Build a production-grade, publicly accessible cybersecurity hackathon information portal for **KLH University** with two strictly separated interfaces:

1. **Public-Facing Portal** — Read-only access without authentication.
2. **Private Admin Portal** — Backend-enforced organizer authentication and dynamic publishing (Stage 3/4).

Core principle: **Organizers publish, participants view.**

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
- **Introductory About Copy:** Neutral draft copy in `src/data/mockPortalData.ts` (`aboutHeadline`, `aboutSummary`), requiring official organizer approval.

---

## 3. Explicit Scope Exclusions

Do not implement: participant registration, participant login/signup, team formation, project submissions, payments, online evaluation systems, participant dashboards, chat systems, or AI chatbots/APIs.

---

## 4. Design System & Architecture (Stage 2)

- **CSS Tokens (`src/styles/index.css`):** Midnight Navy (`#03122E`), Deep Navy (`#062453`), Electric Blue (`#0878F9`), Cyber Cyan (`#00C8F5`), Ice Blue (`#DCEEFF`), Cloud White (`#F7FAFF`), semantic status colors, gradients, and motion variables.
- **Fonts:** `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` (loaded with `display=swap`).
- **Custom & React Bits-Inspired Components (`src/components/animations/`):**
  - `CyberGridBackdrop`: Single hero ambient grid + subtle beam with static reduced-motion fallback.
  - `SplitHeadline`: Transform/opacity word entrance.
  - `SpotlightSurface`: Pointer-tracked radial highlight on track/prize surfaces.
  - `CountUpNumber`: `requestAnimationFrame` numeric reveal with cleanup and reduced-motion fallback.
- **Data Boundary:** All pages and sections consume `usePortalContent()` backed by `contentService` and `cacheService`. `startDateIso` and `endDateIso` are intentionally omitted until organizers confirm exact IST kickoff/closing times.

---

## 5. Missing Official Assets & Confirmations

1. Official UNHACKABLE 2027 logo and KLH University official logo (`public/branding/`).
2. Official posters, sponsor logos, and faculty/judge/mentor profiles.
3. Confirmed event dates, exact IST kickoff/closing times, and 24-hour session schedule.
4. Confirmed venue room details and campus map URL.
5. Confirmed rules, eligibility, evaluation criteria, FAQs, downloadable rulebooks/PDFs, and official contact email/social links.
6. Official problem statements per track.
