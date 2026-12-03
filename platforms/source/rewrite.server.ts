// Clearer-rewrite needs an AI provider. Plug your own model call in here.
import type { RewriteResult } from "./rewrite";

export async function runRewrite(_text: string): Promise<RewriteResult> {
  return { rewrite: null, error: "AI rewrite is not configured. Connect an AI provider in src/lib/rewrite.server.ts." };
}
