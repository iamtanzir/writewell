# DECISIONS

Append-only. A newer entry supersedes an older one when they conflict.

## 2026-12-21 · Adopt Agent Space as the single project memory

- **Decision:** `.agent-space/` (STATE, ARTIFACTS, DECISIONS, HANDOFF, evidence) is the canonical durable state for this repo.
- **Why:** chat context is disposable; a fresh agent must resume from repo facts, not guesses.
- **Alternatives rejected:** chat-only memory; a second PLAN.md at the root (competing truth).

## 2026-12-15 · Version single source of truth

- **Decision:** `version.json` (`{version, build}`) drives every manifest; releases use `vX.Y.Z` tags; the version changes only when the owner asks.
- **Why:** a hardcoded `MARKETING_VERSION` had shipped a wrong Safari build number.
- **Alternatives rejected:** per-platform manual versions (drifted silently).

## 2026-12-15 · Republish assets under the same tag

- **Decision:** a new build of the same app version replaces the assets on its tag, keeping `releases/latest/download/*` stable.
- **Why:** owner policy plus stable download links; version bumps require an explicit owner request.
- **Note:** this intentionally overrides the generic "never overwrite a published version" guidance.

## 2026-12-15 · zod 3.25.76 → 4.6.7

- **Decision:** accept the breaking major upgrade.
- **Why:** GHSA-mrhx-c7xc-m3w5 (high); after the upgrade tsc 0, 15/15 tests, both builds green, schema smoke (valid / invalid / trim) OK, `npm audit` 0.
- **Rollback:** revert commit 0508e12 and run `npm install --legacy-peer-deps`.

## 2026-12-15 · Social preview image

- **Decision:** `og:image` = 1200×630 PNG rendered from `public/og-image.svg` (W. mark only, brand green).
- **Why:** social crawlers reject SVG; the owner asked for the logo only.
- **Alternatives rejected:** SVG banners (not rendered by platforms); text-heavy banner (unreadable at preview size).

## 2026-12-15 · Canonical web URL

- **Decision:** `https://writewell.tanzir-ahmed.workers.dev` is the documented live URL (one constant in `src/lib/credits.ts`, guarded by a test against README/PRODUCT drift).
- **Why:** it is the URL the owner shares and the docs already used; the deploy target worker was named `iamtanzir-writewell` by the generated nitro config, so both workers are kept in sync until consolidation.
- **Alternatives rejected:** hardcoding the URL in several files (drifted immediately).
