# STATE

- **Objective:** Keep Writewell correct and shipping-ready under the no-breakage rule, run with Agent Space + Agent Harness discipline.
- **Phase:** shipped (v2.0.0) / verifying
- **Last checkpoint:** 2026-12-21
- **Version:** 2.0.0 (build 2)

## Done (verified)

- v2.0.0 release: every artifact carries 2.0.0 internally; publish gate + CI drift check active (release run 49052690966 green).
- Social preview: W. mark only, `public/og-image.svg` → `og-image.png`, live on both worker URLs (200, image/png).
- Security: zod 4.6.7; `npm audit --omit=dev` = 0 vulnerabilities.
- Regression tests: `src/test/release.test.ts` (version sync, latest/download URLs, OG image, docs URL); 15/15 tests pass.
- Fresh clone `ab596e5`: tsc 0, 15/15 tests, `npm run build` and `build:dev` green.
- `ARTIFACTS.md`: all 19 v2.0.0 assets hashed locally and matched against the release `SHA256SUMS.txt`.
- `.github/workflows/ci.yml`: push/PR gate (version drift, tsc, tests, build) added; first run 50747400001 green.
- `bun.lock` regenerated for zod 4.6.7 (the deploy platform's `bun install --frozen-lockfile` had failed on it); CI now runs that exact command as a gate (run 50751395618 green).

## Next move

1. Owner decision: consolidate the duplicate workers (`writewell` vs `iamtanzir-writewell`) to one.
2. Re-dispatch the release workflow when native artifacts should match the latest main.

## Blockers / not testable here

- Social preview appearance in WhatsApp/Telegram — platform-side cache; verify by re-sharing the link.
- APK behaviour on a real phone — verify by installing the latest APK.
