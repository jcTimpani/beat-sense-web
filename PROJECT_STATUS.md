# Beat Sense — Project Status

_Last updated: 2027-01-01. Baseline code: `c013cac` (Refine tempo selector UI and controls)._

This document is the persistent source of truth for project context. Update it after meaningful implementation or architecture changes; verify live deployment state against GitHub and hosting dashboards rather than assuming this snapshot is always current.

## Project goal

Beat Sense is a full-stack tempo ear-training platform for musicians. The primary experience will let users hear a tempo without seeing its BPM, make a guess using the tempo selector, submit it, and receive feedback on their accuracy. The project is currently at the tempo-selector and infrastructure stage, not a completed training app.

## Repository and hosting

| Component | Current setup |
| --- | --- |
| Repository | [jcTimpani/beat-sense-web](https://github.com/jcTimpani/beat-sense-web) |
| Stable branch | `main` |
| Frontend | Vercel; project root `frontend/`; automatic deployment from GitHub |
| Public frontend | https://beat-sense-web.vercel.app |
| Backend | Northflank service `beatsense-backend`; Dockerized Spring Boot; deployed from `main` |
| Public backend health | https://p01--beatsense-backend--s9b9r8kdhpyl.code.run/actuator/health |
| Database | PostgreSQL 17 on Northflank; local PostgreSQL 17 via Docker Compose |
| Continuous integration | GitHub Actions, `.github/workflows/ci.yml` |

The Vercel and Northflank checks for `c013cac` both reported success. Deployment history on GitHub is expected. Do not store database credentials, access tokens, or private environment values in this public repository.

The frontend uses `BACKEND_URL` to proxy `/api/health` to the backend's `/actuator/health` and `/api/*` to the backend API. Its local fallback is `http://localhost:8080`. Verify the production environment configuration before changing it.

## Technology stack and structure

- Frontend: Next.js 16.5.2, React 19.3.1, TypeScript, CSS Modules and Tailwind CSS tooling.
- Backend: Spring Boot 4.2.0, Java 25, Maven wrapper, JPA, Flyway, PostgreSQL; Actuator for health.
- Development: Node.js 26 (CI), Docker Compose for the local database, Git and GitHub.
- Main tempo UI: `frontend/src/components/BpmSelector.tsx` and `BpmSelector.module.css`.
- Shared dial math: `frontend/src/lib/bpm-dial.ts`.
- Automated dial tests: `frontend/tests/bpm-dial.test.mjs`.
- Next.js-generated contributor guidance: `frontend/AGENTS.md`; preserve its generated instructions.

## Completed / verified

- [x] Initialized the full-stack monorepo and local development environment.
- [x] Set up production frontend, backend and PostgreSQL infrastructure.
- [x] Set up GitHub Actions CI with frontend dependency install, BPM tests, lint and build, and Maven backend verification.
- [x] Built the reusable, controlled tempo selector (30–300 BPM, default 120).
- [x] Added rotary drag with speed-sensitive movement, wheel input, keyboard shortcuts, direct numeric entry, step buttons and synchronized native range slider.
- [x] Configured four matching major ticks at 20 BPM intervals and 12 minor ticks at 5 BPM intervals; 120 is the top reference, one revolution is 80 BPM, and the moving accent marker draws above the fixed ticks.
- [x] Refined the approved visual design: flat charcoal surfaces, sage-green accent, restrained type, no decorative gradients, simple dial, responsive touch controls and reset action.
- [x] Centralized the accent token (`--accent`) for future theme customization; no color picker yet.
- [x] Added 10 automated BPM logic tests, including tick spacing. The latest implementation passed those tests locally and is present on `main`.

## Design and architectural decisions

- Preserve the current distinct, minimal music-utility visual identity. The design is Material-inspired, not a copy of another app. Avoid unnecessary cards, decorative effects or duplicate labels.
- Keep components controlled and reusable; share dial logic instead of duplicating it.
- Build responsively with touch targets, pointer support, keyboard access and clear state feedback. The current web application remains the primary implementation.
- Long-term mobile target: Android and iOS via Capacitor, using the same frontend where feasible and the shared backend API. Keep audio/tempo logic modular and consider offline use and native compatibility. Do not implement mobile packaging prematurely.
- Prefer free/low-cost hosting and the existing infrastructure. Do not switch providers or introduce paid services without approval.
- Keep `main` stable. Use short-lived feature branches for substantial new work and merge after tests/review. Verify actual deployed changes through GitHub checks and the live frontend.
- Do not expose target BPM during a hidden-tempo exercise. Keep audio generation/playback independent of UI rendering for accurate timing.

## Local development and verification

From the repository root on Windows PowerShell:

```powershell
git switch main
git pull origin main
docker compose up -d
```

Backend (separate terminal, with the appropriate local environment configuration):

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Frontend (separate terminal):

```powershell
cd frontend
npm ci
npm run dev
```

Frontend checks (run from `frontend/`):

```powershell
node --test tests/bpm-dial.test.mjs
npm run lint
npm run build
```

Backend checks (run from `backend/`):

```powershell
.\mvnw.cmd verify
```

Check the local frontend at http://localhost:3000 and the production frontend using the live URL above. For routine UI changes, test drag, slider, plus/minus, manual entry, reset and keyboard/touch behavior. Automated math tests do not replace browser and device testing.

## Next steps (not implemented)

1. Implement a modular, precise audio/metronome engine suitable for browser and eventual mobile use.
2. Implement the hidden-BPM tempo-guessing exercise: listen, guess, submit and receive meaningful accuracy feedback.
3. Build practice settings (tempo ranges, sound options and difficulty) and additional training modes only as agreed.
4. Add progress tracking and persistence with the backend/database when the training workflow is established.
5. Allow accent-color customization later, using the existing theme token; do not add a color picker prematurely.
6. Consider reducing unnecessary backend builds from frontend-only pushes, without disrupting the working deployment.
7. Eventually package for Android and iOS with Capacitor, with suitable audio lifecycle, offline and device-testing considerations.

## Workflow for future assistants

Before changing anything, read this document, check the actual repository/branch and applicable contributor instructions, and retrieve relevant earlier project decisions if needed. Treat this document as a useful snapshot, not permission to guess or override newer user instructions. Verify the relevant code and deployment before asking the user to repeat information. Update this document after significant changes, separating completed work, verified results, and planned work.
