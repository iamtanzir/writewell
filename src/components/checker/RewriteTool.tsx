import { ClipboardCopy, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { MAX_REWRITE_LENGTH, type RewriteResult } from "@/lib/rewrite";

type Props = { rewrite: (text: string) => Promise<RewriteResult> };

export function RewriteTool({ rewrite }: Props) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await rewrite(text);
      setResult(r.rewrite);
      setError(r.error);
    } catch {
      setError("We couldn't reach the rewriter. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      toast.success("Rewrite copied");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 rounded-2xl border bg-card p-5 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <label htmlFor="rewrite-input" className="font-display text-lg font-bold">Your passage</label>
        <textarea
          id="rewrite-input"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_REWRITE_LENGTH))}
          placeholder="Paste a paragraph you want to make clearer…"
          className="min-h-[220px] flex-1 resize-y rounded-xl bg-muted/50 p-4 text-base leading-relaxed outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {text.length.toLocaleString()}/{MAX_REWRITE_LENGTH.toLocaleString()} characters
          </span>
          <Button className="ml-auto gap-2" onClick={run} disabled={!text.trim() || busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {busy ? "Rewriting…" : "Rewrite clearly"}
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center">
          <span className="font-display text-lg font-bold">Clearer version</span>
          <Button variant="ghost" size="sm" className="ml-auto gap-2" onClick={copy} disabled={!result}>
            <ClipboardCopy className="h-4 w-4" /> Copy
          </Button>
        </div>
        <div aria-live="polite" className="min-h-[220px] flex-1 whitespace-pre-wrap rounded-xl bg-muted/60 p-4 text-base leading-relaxed">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : result ? (
            result
          ) : (
            <span className="text-muted-foreground">Your clearer rewrite appears here. Your meaning stays the same.</span>
          )}
        </div>
        {result && (
          <Button variant="outline" size="sm" className="self-start" onClick={() => { setText(result); setResult(null); }}>
            Use this as my text
          </Button>
        )}
      </div>
    </div>
  );
}
