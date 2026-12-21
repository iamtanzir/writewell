# HANDOFF

- **Date:** 2026-12-21
- **Commit:** 84d4224 (main, CI-verified)

## Done

- Agent Space introduced (this directory).
- Release integrity hardened: internal version gate in `scripts/verify-release.py`, CI drift check, legacy run-id releases auto-deleted.
- Social preview is now the W. mark only; both worker URLs serve it.
- zod upgraded to 4.6.7; audit clean.

## Verified

- Local gates on ab596e5: `npx tsc --noEmit` exit 0; `npm test` 15/15; `npm run build` and `build:dev` green.
- Release run 49052690966 (commit 3b93a16): all jobs green; artifacts internally 2.0.0.
- CI run 50747400001 (commit 2e64504, workflow `ci.yml`): success.
- CI run 50751395618 (commit 84d4224): `check` and `bun-lockfile` jobs green; the deploy platform's frozen bun install now passes.
- Live: both worker URLs return 200 and their `og:image` PNG returns 200.

## Not verified

- Native artifacts have not been rebuilt after ab596e5 (web-only changes) — dispatch the release workflow if needed.
- Preview appearance in WhatsApp/Telegram (platform cache) — re-share the link.
- APK on a physical device.

## Next move

1. Fill `ARTIFACTS.md` hashes from the current v2.0.0 assets.
2. Owner: choose one worker URL, then remove the duplicate.
