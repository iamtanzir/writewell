// Server-only: asks the AI model for a clearer rewrite that keeps the meaning.
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import type { RewriteResult } from "./rewrite";

const INSTRUCTIONS =
  "You are a careful editor. Rewrite the user's passage so it is clearer and easier to read. " +
  "Preserve the original meaning, facts, tone, point of view and language exactly. Do not add new information or opinions. " +
  "Fix grammar, spelling and punctuation, cut wordiness and untangle long sentences. " +
  "Return only the rewritten passage, with no preface, quotes or explanation.";

export async function runRewrite(text: string): Promise<RewriteResult> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: text,
      reasoning: { effort: "low" },
    });
    let out = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") out += event.delta;
    }
    const rewrite = out.trim();
    return rewrite ? { rewrite, error: null } : { rewrite: null, error: "The AI returned an empty rewrite. Please try again." };
  } catch (err) {
    console.error("rewrite failed", err);
    if (err instanceof GatewayError) {
      if (err.httpStatus === 429) return { rewrite: null, error: "Too many requests right now. Please wait a moment and try again." };
      if (err.httpStatus === 402) return { rewrite: null, error: "The free AI rewrite is unavailable right now. Please try again later." };
    }
    return { rewrite: null, error: "We couldn't rewrite your text. Please try again." };
  }
}
