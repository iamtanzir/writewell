# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- People who write short-to-medium English text and want it clean before they send it: students, job applicants, office workers, non-native English speakers, and small-business owners writing emails, posts and applications (inferred from the checker copy and FAQ).
- Many arrive on a phone, from a link, with no account and no patience for onboarding (inferred from the mobile-first layout and "no sign-up" promise).
- Secondary: people who want the tool on the desktop beside their writing app, or inside the browser as an extension.

## Product Purpose

Writewell is a free grammar, spelling, punctuation and clarity checker. Paste or type text, see every problem underlined in colour, and accept fixes one at a time or all at once. It exists so that correct English is not paywalled: no account, no character paywall, no feature locked behind a plan. Success means a first-time visitor pastes a paragraph, fixes it, and copies the result without ever seeing a sign-up form or a price.

## Positioning

Free forever, with the whole checker available before any account exists. The check runs against a public LanguageTool service and the text is never stored, so the honest claim is "checked, never saved" rather than a proprietary AI model. The app is also genuinely everywhere: web, desktop (Windows/macOS/Linux), Android, iOS and browser extension, all from one codebase, all free, all by one named developer.

## Operating Context

- Web: a single landing page plus an in-page checker; the checker also fills the standalone shell used by the desktop and mobile apps.
- Native shells: an offline-capable standalone build (file:// WebView / Electron / Tauri) whose whole UI is the checker, with headers and footers sized for small screens.
- Interruptions are normal: the person may be mid-sentence, on a train, or pasting from another app via Android share / iOS share sheet.
- Text length ceiling is 20,000 characters; the checker counts words and characters live.
- Languages: 20+ via LanguageTool, with an auto-detect default; English (US/UK/AU/CA) is the primary case.
- Distribution: GitHub Releases (`releases/latest/download/...` links) and the Lovable-hosted web app at `https://writewell-grammar.lovable.app`.

## Capabilities and Constraints

- Checks spelling, grammar, punctuation, clarity/style; each issue is colour-coded and can be accepted or dismissed individually, or all at once.
- Rewrite tool for a selected span (rephrase), copy-to-clipboard, clear, sample text, live word/character counts.
- No accounts, no database of user text, no analytics of written content.
- Tech: TanStack Start + React + Tailwind v4 + shadcn-style components; LanguageTool HTTP API; Capacitor 7 shells; Tauri 2 desktop; Chromium/Firefox extension.
- Constraint: the native builds are generated from `dist-standalone`, so any UI change must be verified in that shell as well as the landing page.
- Constraint: the version number is owner-controlled (see `VERSIONING.md`); do not bump it for routine fixes.
- Undecided: whether the checker will ever use a self-hosted LanguageTool instance; today it calls the public endpoint.

## Brand Commitments

- Name is written **writewell** in the wordmark (lowercase) and **Writewell** in prose.
- Voice: plain, direct, quietly confident. Short sentences. No hype, no exclamation marks, no AI-magic language.
- Real logos only: platform marks come from Simple Icons, never emoji or invented glyphs.
- No sparkle emoji or sparkle/wand iconography anywhere. The guard script enforces this.
- Credit is always present: "Developed by Tanzir Ahmed" with a GitHub link, plus a support link (`supportkori.com/tanzirahmed`) labelled "Support for Buying Coffee".
- Never name or imitate a competitor checker in product copy; describe what Writewell does instead.

## Evidence on Hand

- Live app: `https://writewell-grammar.lovable.app` (landing page + checker).
- Repository: `https://github.com/iamtanzir/writewell` (AGPL-3.0-or-later).
- Release assets: APK, IPA, Windows/macOS/Linux installers, extension zips, source zip.
- Copy sources: `src/routes/index.tsx` (landing), `src/components/checker/GrammarChecker.tsx`, `src/lib/credits.ts`.
- No testimonials, no user counts, no press coverage, no pricing page exist. Do not invent any.
- No real user screenshots or video exist; screenshots in the repo are the built UI only.

## Product Principles

1. The first fix happens before any friction: no sign-up wall, no paywall, no "start free trial".
2. Show, don't claim: the checker itself is the pitch, so the landing page must hand people to the text box fast.
3. Free has to be believable: say "free forever" once, plainly, and never dress it up.
4. Every platform is the same honest tool, not a cut-down demo.
5. Keep the person's text private and never imply otherwise.

## Accessibility & Inclusion

- Target: keyboard-reachable controls, visible focus states, AA contrast for body text, tap targets of at least 40px, and readable type at 200% zoom.
- Reading order and landmarks matter because screen-reader users paste long text and move between issue cards.
- Colour is never the only signal: issues also carry labels and card text.
