type RpcClient = {
  rpc: (fn: "can_use_app" | "has_account_access") => PromiseLike<{ data: boolean | null; error: unknown }>;
};

/**
 * Whether the caller may use the app's server features: their own access, or a family they have
 * joined (migration 0009). Falls back to the account's own access before that migration exists.
 */
export async function canUseApp(supabase: RpcClient) {
  const shared = await supabase.rpc("can_use_app");
  if (!shared.error) return shared.data === true;
  const own = await supabase.rpc("has_account_access");
  return !own.error && own.data === true;
}

/** Requests per account per day, assistant and quick add together. A normal family uses a handful. */
export const AI_DAILY_LIMIT = 60;

type QuotaClient = {
  rpc: (fn: "use_ai_quota", args: { daily_limit: number }) => PromiseLike<{ data: boolean | null; error: unknown }>;
};

/**
 * Counts one AI request and says whether it may go ahead (migration 0010). Before that migration
 * exists the request is allowed, as before.
 */
export async function takeAiQuota(supabase: QuotaClient) {
  const { data, error } = await supabase.rpc("use_ai_quota", { daily_limit: AI_DAILY_LIMIT });
  return error ? true : data === true;
}

export const AI_LIMIT_MESSAGE = {
  sv: `Du har ställt många frågor i dag (max ${AI_DAILY_LIMIT} per dygn). Försök igen i morgon.`,
  en: `You have asked a lot today (up to ${AI_DAILY_LIMIT} a day). Try again tomorrow.`,
} as const;
