# Writewell

Free grammar checker — 100% free, no sign-up, no paywall.

Developer: Tanzir Ahmed — https://github.com/iamtanzir
Support (buy coffee): https://www.supportkori.com/tanzirahmed

## Project rules
- Grammar checking calls the free public LanguageTool API from the `checkText` server function in `src/lib/grammar.functions.ts`; keeps the app free with no API key and avoids browser CORS/rate issues.
- Pure text logic (applying fixes, scoring, categories) lives in `src/lib/grammar.ts` and is covered by `src/test/grammar.test.ts`; keep UI-free logic there so it stays testable.
- The editor draws underlines with a transparent textarea over a mirrored backdrop (`.editor-layer` in styles.css); both layers must share identical font, padding and wrapping.
- Website checks run through the `checkText` server function; desktop, Android and extension builds share the client-only shell in `src/standalone/` that calls `runLanguageToolCheck` directly, so all platforms reuse one checker component (`GrammarChecker` takes a `check` prop).
- Platform packaging lives in `platforms/` with build scripts in `scripts/`; the standalone shell builds as a classic script with relative paths so it loads from file://, Android assets and extension pages.
- GitHub release automation builds and validates all packages before publishing a new release; this prevents stale source and mismatched platform downloads.
- Clearer rewrite runs through the `rewriteText` server function; all AI SDK code stays in `src/lib/rewrite.server.ts` so the clean source ZIP can swap in a provider-neutral stub from `platforms/source/`.
- Native installers (.exe, .dmg, AppImage, .deb) use electron-builder via `scripts/build-installers.sh` on each OS's GitHub runner, and the unsigned .ipa is compiled with swiftc in `scripts/build-ios.sh` on the macOS runner; no Xcode project needed.
