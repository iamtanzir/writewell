// Shared limits and types for the clearer-rewrite tool.
export const MAX_REWRITE_LENGTH = 4000;
export type RewriteResult = { rewrite: string | null; error: string | null };
