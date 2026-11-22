import type { IssueCategory } from "@/lib/grammar";

// Static class strings so Tailwind can see every variant.
export const ISSUE_STYLES: Record<
  IssueCategory,
  { dot: string; underline: string; activeBg: string; text: string; chip: string }
> = {
  spelling: {
    dot: "bg-issue-spelling",
    underline: "decoration-issue-spelling",
    activeBg: "bg-issue-spelling/20",
    text: "text-issue-spelling",
    chip: "data-[active=true]:bg-issue-spelling data-[active=true]:text-primary-foreground",
  },
  grammar: {
    dot: "bg-issue-grammar",
    underline: "decoration-issue-grammar",
    activeBg: "bg-issue-grammar/20",
    text: "text-issue-grammar",
    chip: "data-[active=true]:bg-issue-grammar data-[active=true]:text-primary-foreground",
  },
  punctuation: {
    dot: "bg-issue-punctuation",
    underline: "decoration-issue-punctuation",
    activeBg: "bg-issue-punctuation/25",
    text: "text-issue-punctuation",
    chip: "data-[active=true]:bg-issue-punctuation data-[active=true]:text-foreground",
  },
  clarity: {
    dot: "bg-issue-clarity",
    underline: "decoration-issue-clarity",
    activeBg: "bg-issue-clarity/20",
    text: "text-issue-clarity",
    chip: "data-[active=true]:bg-issue-clarity data-[active=true]:text-primary-foreground",
  },
  style: {
    dot: "bg-issue-style",
    underline: "decoration-issue-style",
    activeBg: "bg-issue-style/20",
    text: "text-issue-style",
    chip: "data-[active=true]:bg-issue-style data-[active=true]:text-primary-foreground",
  },
};

export const LANGUAGES: { value: string; label: string }[] = [
  { value: "auto", label: "Auto-detect" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "en-AU", label: "English (Australia)" },
  { value: "en-CA", label: "English (Canada)" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de-DE", label: "German" },
  { value: "pt-BR", label: "Portuguese (Brazil)" },
  { value: "pt-PT", label: "Portuguese (Portugal)" },
  { value: "it", label: "Italian" },
  { value: "nl", label: "Dutch" },
  { value: "pl-PL", label: "Polish" },
  { value: "ru-RU", label: "Russian" },
  { value: "uk-UA", label: "Ukrainian" },
  { value: "sv", label: "Swedish" },
  { value: "da-DK", label: "Danish" },
  { value: "ca-ES", label: "Catalan" },
  { value: "ga-IE", label: "Irish" },
  { value: "ro-RO", label: "Romanian" },
  { value: "sk-SK", label: "Slovak" },
  { value: "sl-SI", label: "Slovenian" },
  { value: "el-GR", label: "Greek" },
  { value: "ja-JP", label: "Japanese" },
  { value: "zh-CN", label: "Chinese" },
];

export const SAMPLE_TEXT = `Their are many reasons to write clearly. When you sends an email to a coworker, every mistake can distract the reader from you're message.

Good writing dont need to be complicated. In my opinion i think that short sentences is easier to read, and they help you get your point across quick. Lets make sure your next document is free of of errors.`;
