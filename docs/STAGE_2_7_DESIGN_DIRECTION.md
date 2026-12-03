# Stage 2.7 Design Direction — UNHACKABLE 2027

## 1. Researched References & Adapted Patterns
- **ETHGlobal (Primary Public Reference):** Crisp developer-first editorial hierarchy, modular event hubs (Overview / Schedule / Domains / Prizes / Venue / FAQ), clean typography contrast, deliberate whitespace, and restrained accent usage instead of repetitive glowing boxes.
- **Hack the North (Creative & Schedule Reference):** Distinct event personality, multi-category schedule filtering (Ceremonies, Workshops, Meals, Logistics, Deadlines), and clear phase-aware hero actions.
- **TreeHacks (Storytelling & Domain Identity Reference):** Distinct visual identity per track/domain with clear evaluation pillars.
- **Devfolio (Functional Participant & Organizer Reference):** High-density operational organizer tables, individual-level check-in clarity (`Volunteer` least-privilege role), clear registration-to-activation onboarding, and unified support/logistics workflows.

## 2. Preserved Brand Palette (Mandatory)
- **Obsidian:** `#020817` | **Midnight Navy:** `#03122E` | **Deep Navy:** `#062453`
- **Electric Blue:** `#0878F9` | **Cyber Cyan:** `#00C8F5` | **Ice Blue:** `#DCEEFF` | **Ice White:** `#F7FAFF`
- **Intentional Light Mode:** Warm-cool architectural slate-white canvas (`#F5F8FD`), crisp elevated paper (`#FFFFFF`), tinted structural bays (`#EBF2FC`), deep ink (`#03122E`), secondary ink (`#3B5278`), hairline borders (`rgba(3, 18, 46, 0.12)`), and deep accessible cobalt/cyan accents (`#0666D6` / `#0284C7`) — never a raw CSS color inversion.

## 3. Architectural & Layout Decisions
1. **Less Boxy Cards, More Editorial Structure:** Use `1px` hairline structural rules, asymmetric split grids, typographic scale (`Space Grotesk` display + `Plus Jakarta Sans` prose + `JetBrains Mono` telemetry), and alternating surface bands (`#020817` ↔ `#03122E` in dark; `#F5F8FD` ↔ `#FFFFFF` in light).
2. **Signature Hero & Coherent Domain Visuals:** Pair a refined editorial split-hero (monumental `UNHACKABLE 2027` + bespoke interactive multi-layer SVG/Motion computational lattice + live `Now & Next` / countdown) with three distinct, high-craft domain illustrations (`Cybersecurity` bastion perimeter, `Networking` distributed packet mesh, `AI` neural tensor lattice).
3. **Unified `Now & Next` & Shared Lifecycle Model:** One authoritative selector (`src/utils/eventLifecycle.ts`) driving Homepage, Live Hub, Schedule, Display, and Participant Dashboard.
