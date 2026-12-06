// Calls the free public LanguageTool service. Works from the server and from
// the standalone apps (desktop, mobile, browser extension) because the service
// allows cross-origin requests.
import { categorize, type GrammarMatch } from "./grammar";

export type CheckInput = { text: string; language: string };

export type CheckResult = {
  matches: GrammarMatch[];
  detectedLanguage: string | null;
  error: string | null;
};

type LtMatch = {
  message: string;
  shortMessage?: string;
  offset: number;
  length: number;
  replacements?: { value: string }[];
  rule?: { id?: string; description?: string; issueType?: string; category?: { id?: string } };
};

const ENDPOINT = "https://api.languagetool.org/v2/check";

export async function runLanguageToolCheck(
  { text, language }: CheckInput,
  request: typeof fetch = fetch,
): Promise<CheckResult> {
  try {
    const body = new URLSearchParams({ text, language });
    if (language === "auto") body.set("preferredVariants", "en-US,de-DE,pt-PT,ca-ES");
    const res = await request(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body,
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      console.error("Grammar service error", res.status);
      return {
        matches: [],
        detectedLanguage: null,
        error:
          res.status === 429
            ? "You're checking very fast. Please wait a few seconds and try again."
            : "The checker is busy right now. Please try again in a moment.",
      };
    }
    const json = (await res.json()) as {
      matches?: LtMatch[];
      language?: { name?: string; detectedLanguage?: { name?: string } };
    };
    const matches: GrammarMatch[] = (json.matches ?? []).map((m, i) => ({
      id: `${m.offset}-${m.length}-${m.rule?.id ?? "rule"}-${i}`,
      offset: m.offset,
      length: m.length,
      message: m.message,
      shortMessage: m.shortMessage ?? "",
      replacements: (m.replacements ?? []).slice(0, 4).map((r) => r.value),
      ruleId: m.rule?.id ?? "UNKNOWN",
      ruleDescription: m.rule?.description ?? "",
      category: categorize(m.rule?.issueType ?? "", m.rule?.category?.id ?? ""),
    }));
    return {
      matches,
      detectedLanguage: json.language?.detectedLanguage?.name ?? json.language?.name ?? null,
      error: null,
    };
  } catch (error) {
    console.error("Grammar check failed", error);
    return {
      matches: [],
      detectedLanguage: null,
      error: "We couldn't reach the checker. Check your internet connection and try again.",
    };
  }
}
