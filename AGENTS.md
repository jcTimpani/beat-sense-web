# Beat Sense contributor and assistant instructions

- Read [PROJECT_STATUS.md](PROJECT_STATUS.md) at the beginning of any substantive Beat Sense task. Check current GitHub branch, relevant source files and deployment configuration before relying on old assumptions.
- Preserve earlier user-approved design, hosting and architectural decisions. If a decision is unclear, consult the project history before asking the user to repeat it. The user's most recent explicit instructions take priority.
- Keep the charcoal/sage visual identity, reusable controlled UI, accurate shared BPM math, responsive touch and keyboard interactions, and future Android/iOS (Capacitor) compatibility. Do not implement deferred features or change hosting without approval.
- For frontend work, also follow `frontend/AGENTS.md`, including its Next.js-generated guidance. Do not overwrite or remove generated framework instructions.
- Prefer small, focused changes and feature branches for substantial work. Test relevant behavior, run available lint/build/test commands, and distinguish verified results from untested behavior.
- Update `PROJECT_STATUS.md` after significant changes to the stack, deployment, architecture, delivered features, or development plan. Record what really changed and what remains pending; do not claim unverified completion.
- Never commit credentials, tokens or private environment values. Keep `main` stable and verify the live site after deployment.
