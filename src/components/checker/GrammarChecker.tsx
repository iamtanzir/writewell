import { Check, CheckCheck, ClipboardCopy, FileText, Loader2, RefreshCw, RotateCcw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  applyAll,
  applyReplacement,
  CATEGORY_LABELS,
  countWords,
  dismissKey,
  MAX_TEXT_LENGTH,
  writingScore,
  type GrammarMatch,
  type IssueCategory,
} from "@/lib/grammar";
import type { CheckInput, CheckResult } from "@/lib/languagetool";
import { cn } from "@/lib/utils";

import { ISSUE_STYLES, LANGUAGES, SAMPLE_TEXT } from "./issue-styles";

type Status = "idle" | "checking" | "done" | "error";
type Filter = "all" | IssueCategory;

const CHECK_DELAY_MS = 900;

type GrammarCheckerProps = {
  /** Runs the check: on the website through the server, in the apps directly. */
  check: (input: CheckInput) => Promise<CheckResult>;
  initialText?: string;
  copy?: (text: string) => Promise<void>;
};

export function GrammarChecker({ check: checkProp, initialText = "", copy }: GrammarCheckerProps) {
  const checkRef = useRef(checkProp);
  checkRef.current = checkProp;
  const [text, setText] = useState(initialText);
  const [language, setLanguage] = useState("auto");
  const [matches, setMatches] = useState<GrammarMatch[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [detected, setDetected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [checkNonce, setCheckNonce] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const textRef = useRef(text);
  textRef.current = text;

  // Debounced check whenever the text or language changes.
  useEffect(() => {
    if (!text.trim()) {
      setMatches([]);
      setStatus("idle");
      setError(null);
      return;
    }
    setStatus("checking");
    const requestId = ++requestRef.current;
    const timer = setTimeout(async () => {
      const sent = text.slice(0, MAX_TEXT_LENGTH);
      try {
        const result = await checkRef.current({ text: sent, language });
        if (requestId !== requestRef.current || textRef.current.slice(0, MAX_TEXT_LENGTH) !== sent) return;
        setMatches(result.matches);
        setDetected(result.detectedLanguage);
        setError(result.error);
        setStatus(result.error ? "error" : "done");
      } catch {
        if (requestId !== requestRef.current) return;
        setError("We couldn't reach the checker. Please try again.");
        setStatus("error");
      }
    }, CHECK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, language, checkNonce]);

  const visible = useMemo(
    () =>
      matches
        .filter((m) => !dismissed.has(dismissKey(text, m)))
        .sort((a, b) => a.offset - b.offset),
    [matches, dismissed, text],
  );

  const counts = useMemo(() => {
    const c: Record<IssueCategory, number> = { spelling: 0, grammar: 0, punctuation: 0, clarity: 0, style: 0 };
    for (const m of visible) c[m.category]++;
    return c;
  }, [visible]);

  const listed = filter === "all" ? visible : visible.filter((m) => m.category === filter);
  const words = countWords(text);
  const score = writingScore(visible.length, words);

  const syncScroll = () => {
    if (backdropRef.current && textareaRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const pickMatchAtCaret = () => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = el.selectionStart;
    const hit = visible.find((m) => pos >= m.offset && pos <= m.offset + m.length);
    if (hit) {
      setActiveId(hit.id);
      document.getElementById(`card-${hit.id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  };

  const accept = useCallback(
    (id: string, replacement: string) => {
      // Keep the shifted underlines visible; the text change triggers a fresh check.
      const next = applyReplacement(text, matches, id, replacement);
      setText(next.text);
      setMatches(next.matches);
      setActiveId(null);
    },
    [text, matches],
  );

  const acceptAll = () => {
    const next = applyAll(text, visible);
    setText(next.text);
    setMatches(next.matches);
    setActiveId(null);
    toast.success("Suggestions applied — re-checking your text");
  };

  const dismiss = (m: GrammarMatch) => {
    setDismissed((prev) => new Set(prev).add(dismissKey(text, m)));
    setActiveId(null);
  };

  const copyText = async () => {
    try {
      if (copy) await copy(text);
      else await navigator.clipboard.writeText(text);
      toast.success("Text copied to clipboard");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };

  const clearText = () => {
    setText("");
    setMatches([]);
    setDismissed(new Set());
    setActiveId(null);
    textareaRef.current?.focus();
  };

  const loadSample = () => {
    setDismissed(new Set());
    setText(SAMPLE_TEXT);
    textareaRef.current?.focus();
  };

  // Build the underline backdrop, skipping matches that overlap an earlier one.
  const backdrop: ReactNode[] = [];
  let cursor = 0;
  for (const m of visible) {
    if (m.offset < cursor || m.offset + m.length > text.length) continue;
    backdrop.push(text.slice(cursor, m.offset));
    const style = ISSUE_STYLES[m.category];
    backdrop.push(
      <mark
        key={m.id}
        className={cn("issue-mark bg-transparent", style.underline, activeId === m.id && style.activeBg)}
      >
        {text.slice(m.offset, m.offset + m.length) || " "}
      </mark>,
    );
    cursor = m.offset + m.length;
  }
  backdrop.push(text.slice(cursor) + "\n");

  return (
    <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-2xl border bg-card shadow-[0_30px_80px_-40px_color-mix(in_oklab,var(--band)_45%,transparent)] lg:grid-cols-[1fr_360px]">
      {/* Editor */}
      <div className="flex min-w-0 flex-col">
        <div className="relative h-[440px] sm:h-[500px]">
          <div
            ref={backdropRef}
            aria-hidden
            className="editor-layer pointer-events-none absolute inset-0 overflow-hidden text-transparent"
          >
            {backdrop}
          </div>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT_LENGTH))}
            onScroll={syncScroll}
            onClick={pickMatchAtCaret}
            onKeyUp={pickMatchAtCaret}
            spellCheck={false}
            placeholder="Start writing or paste your text here…"
            aria-label="Text to check"
            className="editor-layer absolute inset-0 h-full w-full resize-none overflow-y-auto bg-transparent text-foreground caret-primary outline-none placeholder:text-muted-foreground"
          />
          {!text && (
            <div className="absolute bottom-6 left-9">
              <Button variant="outline" size="sm" onClick={loadSample} className="gap-2">
                <FileText className="h-4 w-4" /> Try sample text
              </Button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-5 py-3 text-sm text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{words}</strong> words
          </span>
          <span>
            <strong className="font-semibold text-foreground">{text.length.toLocaleString()}</strong>/
            {MAX_TEXT_LENGTH.toLocaleString()} characters
          </span>
          <div className="ml-auto flex items-center gap-1">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="h-8 w-[170px] text-xs" aria-label="Language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value} className="text-xs">
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyText} disabled={!text} aria-label="Copy text">
              <ClipboardCopy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={clearText} disabled={!text} aria-label="Clear text">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <aside className="flex max-h-[560px] min-h-[320px] flex-col border-t bg-muted/60 lg:max-h-none lg:border-l lg:border-t-0">
        <div className="flex items-center gap-3 border-b px-5 py-4">
          <ScoreRing score={score} dim={!text || status === "checking"} />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">Suggestions</h2>
            <p className="truncate text-xs text-muted-foreground">
              {status === "checking"
                ? "Checking your writing…"
                : !text
                  ? "Your writing score appears here"
                  : `${visible.length} ${visible.length === 1 ? "issue" : "issues"} found${detected && language === "auto" ? ` · ${detected}` : ""}`}
            </p>
          </div>
          {status === "checking" && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </div>

        {visible.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-b px-5 py-3">
            <FilterChip active={filter === "all"} onClick={() => setFilter("all")} label="All" count={visible.length} />
            {(Object.keys(counts) as IssueCategory[])
              .filter((c) => counts[c] > 0)
              .map((c) => (
                <FilterChip
                  key={c}
                  active={filter === c}
                  onClick={() => setFilter(c)}
                  label={CATEGORY_LABELS[c]}
                  count={counts[c]}
                  className={ISSUE_STYLES[c].chip}
                  dot={ISSUE_STYLES[c].dot}
                />
              ))}
          </div>
        )}

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {!text.trim() ? (
            <GettingStarted />
          ) : status === "error" && error ? (
            <div className="rounded-xl border bg-card p-4 text-sm">
              <p className="font-semibold">Couldn't check right now</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button size="sm" variant="outline" className="mt-3 gap-2" onClick={() => setCheckNonce((n) => n + 1)}>
                <RotateCcw className="h-3.5 w-3.5" /> Try again
              </Button>
            </div>
          ) : status === "done" && visible.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="h-7 w-7" />
              </div>
              <p className="mt-4 font-display text-lg font-bold">Looking great!</p>
              <p className="mt-1 text-sm text-muted-foreground">We didn't find any issues in your text.</p>
            </div>
          ) : (
            listed.map((m) => (
              <SuggestionCard
                key={m.id}
                match={m}
                original={text.slice(m.offset, m.offset + m.length)}
                active={activeId === m.id}
                onSelect={() => setActiveId(activeId === m.id ? null : m.id)}
                onAccept={(r) => accept(m.id, r)}
                onDismiss={() => dismiss(m)}
              />
            ))
          )}
        </div>

        {visible.some((m) => m.replacements.length > 0) && (
          <div className="border-t p-4">
            <Button className="w-full gap-2" onClick={acceptAll}>
              <CheckCheck className="h-4 w-4" /> Accept all suggestions
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}

function GettingStarted() {
  return (
    <div className="p-2">
      <p className="font-display text-xl font-bold">Let's get started.</p>
      <ol className="mt-4 space-y-3 text-sm">
        {[
          ["Step 1:", "Type or paste your text, and Writewell will underline any issues."],
          ["Step 2:", "Click an underlined word or a card to see the suggestion."],
          ["Step 3:", "Click a suggestion to accept it — or accept them all at once."],
        ].map(([step, body]) => (
          <li key={step} className="text-muted-foreground">
            <strong className="text-foreground">{step}</strong> {body}
          </li>
        ))}
      </ol>
      <p className="mt-6 rounded-lg bg-highlight/40 px-3 py-2 text-xs font-medium text-foreground">
        100% free. No sign-up, no limits on features, nothing to install.
      </p>
    </div>
  );
}

function ScoreRing({ score, dim }: { score: number; dim: boolean }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-12 w-12 shrink-0" aria-label={`Writing score ${score}`}>
      <svg
        viewBox="0 0 44 44"
        className={cn("h-12 w-12 -rotate-90 transition-opacity", dim && "opacity-40")}
      >
        <circle cx="22" cy="22" r={r} fill="none" strokeWidth="4" className="stroke-border" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          className={cn(
            "transition-all duration-500",
            score >= 80 ? "stroke-primary" : score >= 50 ? "stroke-issue-punctuation" : "stroke-issue-spelling",
          )}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{score}</span>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
  className,
  dot,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  className?: string;
  dot?: string;
}) {
  return (
    <button
      type="button"
      data-active={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:bg-accent data-[active=true]:border-transparent data-[active=true]:bg-foreground data-[active=true]:text-background",
        className,
      )}
    >
      {dot && !active && <span className={cn("h-2 w-2 rounded-full", dot)} />}
      {label} <span className="opacity-70">{count}</span>
    </button>
  );
}

function SuggestionCard({
  match,
  original,
  active,
  onSelect,
  onAccept,
  onDismiss,
}: {
  match: GrammarMatch;
  original: string;
  active: boolean;
  onSelect: () => void;
  onAccept: (replacement: string) => void;
  onDismiss: () => void;
}) {
  const style = ISSUE_STYLES[match.category];
  const first = match.replacements[0];
  return (
    <div
      id={`card-${match.id}`}
      className={cn(
        "rounded-xl border bg-card transition-shadow",
        active ? "shadow-md ring-1 ring-primary/30" : "hover:shadow-sm",
      )}
    >
      <button type="button" onClick={onSelect} className="flex w-full items-center gap-2 px-4 py-3 text-left">
        <span className={cn("h-2 w-2 shrink-0 rounded-full", style.dot)} />
        <span className="min-w-0 flex-1 truncate text-sm">
          {active ? (
            <span className={cn("text-xs font-semibold uppercase tracking-wide", style.text)}>
              {CATEGORY_LABELS[match.category]}
              {match.shortMessage ? ` · ${match.shortMessage}` : ""}
            </span>
          ) : (
            <>
              <span className="text-muted-foreground line-through decoration-1">{original || "␣"}</span>
              {first !== undefined && (
                <>
                  <span className="mx-1.5 text-muted-foreground">→</span>
                  <span className="font-semibold">{first || "(remove)"}</span>
                </>
              )}
              {first === undefined && (
                <span className="ml-2 text-muted-foreground">· {match.shortMessage || CATEGORY_LABELS[match.category]}</span>
              )}
            </>
          )}
        </span>
      </button>
      {active && (
        <div className="px-4 pb-4">
          <p className="text-sm leading-relaxed">{match.message}</p>
          {match.replacements.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {match.replacements.map((r) => (
                <Button key={r} size="sm" className="h-8" onClick={() => onAccept(r)}>
                  {r || "Remove"}
                </Button>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">No automatic fix — try rewording this part.</p>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" /> Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
