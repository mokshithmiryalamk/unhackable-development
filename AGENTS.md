# UNHACKABLE 2027 repository instructions

## Workspace and workflow

- Work in `D:\Moki\Hackathons\Unhackable` using the existing checkout. Preserve the directory structure, Git history and checkpoints. Do not create a worktree, clone or duplicate the project, reinitialize Git, or modify unrelated projects.
- Use `main` for development and `review` for approved external review releases. Stage 2.7 (`review-stage-2.7`, `63e037d`) is the handover baseline. Focus on targeted polish, usability, bug fixes, accessibility and performance. Wait for explicit instruction before starting Stage 2.8 or adding major features.
- Avoid unnecessary full-project audits and subagents. Maintain existing progress documentation and keep completion reports concise and evidence-based. Create new documentation only when needed. Preserve `docs/review/stage-2.7-deployment/` in place and leave its evidence untracked unless explicitly instructed otherwise.

## Implementation and verification

- Prefer the simplest implementation a CSE student can understand. Follow existing naming and formatting, use clear file and function names, and add concise comments for genuinely non-obvious logic. Simplicity must preserve security, correctness and maintainability.
- Reuse existing components, hooks, utilities and services. Edit existing files where appropriate and create files only when necessary. Avoid duplicate implementations, needless abstractions, wrappers, design patterns, file fragmentation and dependencies. Keep the existing architecture and dependencies unless the task justifies a change. Do not rewrite unrelated working code or restructure the project without explicit approval.
- Run targeted checks for each implementation and fix failures introduced by the change. Use comprehensive regression verification before release, including typecheck, lint, Vitest, emulator-backed rules and functions checks, Playwright verification scripts and the affected builds. Preserve meaningful test assertions.
- Keep the local Firebase Emulator Suite configuration for Auth, Firestore and Cloud Functions. Use fictional fixtures for local testing. Keep `npm run build:review` independent of both local emulators and production Firebase.

## Product and release boundaries

- Preserve the public website, participant portal and organizer operations centre. Keep existing colour tokens and both light and dark themes. Preserve individual participant authentication, cross-team data isolation, organizer role-based authorization and trusted backend operations.
- Keep registration external. Actual project submissions, automated judging and certificate issuance are outside the approved scope.
- Keep the development repository private. Do not expose credentials, private records, emulator services or privileged backend access. Do not enable billing, provision production infrastructure, or create or delete repositories.
- Preserve the existing Render review site and its manual deployment setup (`review`, `npm ci && npm run build:review`, `dist-review`). Deploy only with explicit release authorization.
