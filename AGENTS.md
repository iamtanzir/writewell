# Writewell

Free grammar checker — 100% free, no sign-up, no paywall.

Developer: Tanzir Ahmed — https://github.com/iamtanzir
Support (buy coffee): https://www.supportkori.com/tanzirahmed

## Project rules
- Grammar checking calls the free public LanguageTool API from the `checkText` server function in `src/lib/grammar.functions.ts`; keeps the app free with no API key and avoids browser CORS/rate issues.
- Pure text logic (applying fixes, scoring, categories) lives in `src/lib/grammar.ts` and is covered by `src/test/grammar.test.ts`; keep UI-free logic there so it stays testable.
- The editor draws underlines with a transparent textarea over a mirrored backdrop (`.editor-layer` in styles.css); both layers must share identical font, padding and wrapping.
