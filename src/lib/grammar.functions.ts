import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { categorize, MAX_TEXT_LENGTH, type GrammarMatch } from "./grammar";

const inputSchema = z.object({
  text: z.string().min(1).max(MAX_TEXT_LENGTH),
  language: z.string().min(2).max(10),
});

type LtMatch = {
  message: string;
  shortMessage?: string;
  offset: number;
  length: number;
  replacements?: { value: string }[];
  rule?: { id?: string; description?: string; issueType?: string; category?: { id?: string } };
};

export type CheckResult = {
  matches: GrammarMatch[];
  detectedLanguage: string | null;
  error: string | null;
};

// Uses the free public LanguageTool service — no API key or account needed.
export const checkText = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<CheckResult> => {
    try {
      const body = new URLSearchParams({ text: data.text, language: data.language });
      if (data.language === "auto") body.set("preferredVariants", "en-US,de-DE,pt-PT,ca-ES");
      const res = await fetch("https://api.languagetool.org/v2/check", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
        body,
      });
      if (!res.ok) {
        console.error("Grammar service error", res.status, await res.text().catch(() => ""));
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
        error: "We couldn't reach the checker. Check your connection and try again.",
      };
    }
  });
