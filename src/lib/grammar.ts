// Pure, client-safe grammar helpers shared by the checker UI and its tests.

export type IssueCategory = "spelling" | "grammar" | "punctuation" | "clarity" | "style";

export type GrammarMatch = {
  id: string;
  offset: number;
  length: number;
  message: string;
  shortMessage: string;
  replacements: string[];
  ruleId: string;
  ruleDescription: string;
  category: IssueCategory;
};

export const MAX_TEXT_LENGTH = 20000;

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  spelling: "Spelling",
  grammar: "Grammar",
  punctuation: "Punctuation",
  clarity: "Clarity",
  style: "Style",
};

/** Maps a checker rule (issue type + category id) to one of our five groups. */
export function categorize(issueType: string, categoryId: string): IssueCategory {
  const cat = categoryId.toUpperCase();
  const type = issueType.toLowerCase();
  if (type === "misspelling" && cat === "TYPOS") return "spelling";
  if (cat === "TYPOS" || cat === "CASING") return "spelling";
  if (cat === "PUNCTUATION" || cat === "TYPOGRAPHY" || type === "whitespace" || type === "typographical")
    return "punctuation";
  if (cat === "GRAMMAR" || cat === "CONFUSED_WORDS" || type === "grammar" || type === "misspelling")
    return "grammar";
  if (cat === "REDUNDANCY" || cat === "PLAIN_ENGLISH" || cat === "WORDINESS" || type === "duplication")
    return "clarity";
  return "style";
}

export function countWords(text: string): number {
  const words = text.trim().match(/[\p{L}\p{N}'’-]+/gu);
  return words ? words.length : 0;
}

/**
 * Writing score from 0–100. Each issue costs 5 points per 100 words
 * (short texts are treated as at least 10 words), so 1 issue in 100 words = 95.
 */
export function writingScore(issueCount: number, wordCount: number): number {
  if (wordCount === 0) return 100;
  const penalty = (issueCount * 5) / Math.max(wordCount, 10);
  return Math.max(0, Math.round(100 * (1 - Math.min(1, penalty))));
}

/**
 * Replaces one match in the text and shifts the remaining matches so their
 * underlines stay aligned. Matches overlapping the edited range are dropped.
 */
export function applyReplacement(
  text: string,
  matches: GrammarMatch[],
  matchId: string,
  replacement: string,
): { text: string; matches: GrammarMatch[] } {
  const target = matches.find((m) => m.id === matchId);
  if (!target) return { text, matches };
  const start = target.offset;
  const end = target.offset + target.length;
  const newText = text.slice(0, start) + replacement + text.slice(end);
  const delta = replacement.length - target.length;
  const next: GrammarMatch[] = [];
  for (const m of matches) {
    if (m.id === matchId) continue;
    const mEnd = m.offset + m.length;
    if (mEnd <= start) next.push(m);
    else if (m.offset >= end) next.push({ ...m, offset: m.offset + delta });
    // overlapping matches are stale after the edit; drop them
  }
  return { text: newText, matches: next };
}

/**
 * Applies the first suggestion of every match. Fixes that touch an earlier fix
 * (gap of one character or less) are skipped, because the checker often
 * suggests conflicting edits for neighbouring words; a re-check handles them.
 */
export function applyAll(text: string, matches: GrammarMatch[]): { text: string; matches: GrammarMatch[] } {
  const chosen: GrammarMatch[] = [];
  let lastEnd = -Infinity;
  for (const m of [...matches].sort((a, b) => a.offset - b.offset)) {
    if (m.replacements.length === 0) continue;
    if (m.offset - lastEnd <= 1) continue;
    chosen.push(m);
    lastEnd = m.offset + m.length;
  }
  let state = { text, matches };
  for (const m of chosen.reverse()) {
    if (!state.matches.some((x) => x.id === m.id)) continue;
    state = applyReplacement(state.text, state.matches, m.id, m.replacements[0] ?? "");
  }
  return state;
}

export function dismissKey(text: string, m: GrammarMatch): string {
  return `${m.ruleId}::${text.slice(m.offset, m.offset + m.length)}`;
}
