import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { MAX_TEXT_LENGTH } from "./grammar";
import { runLanguageToolCheck, type CheckResult } from "./languagetool";

const inputSchema = z.object({
  text: z.string().min(1).max(MAX_TEXT_LENGTH),
  language: z.string().min(2).max(10),
});

// Website version: the check runs on the server. Standalone apps call
// runLanguageToolCheck directly.
export const checkText = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<CheckResult> => runLanguageToolCheck(data));
