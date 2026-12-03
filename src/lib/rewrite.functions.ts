import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { MAX_REWRITE_LENGTH, type RewriteResult } from "./rewrite";

const inputSchema = z.object({ text: z.string().trim().min(1).max(MAX_REWRITE_LENGTH) });

export const rewriteText = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<RewriteResult> => {
    const { runRewrite } = await import("./rewrite.server");
    return runRewrite(data.text);
  });
