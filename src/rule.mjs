export const CACHE_REUSE_RULE = Object.freeze({ minReusableTokens: 50_000, minReusePercent: 50 });

export const FIVE_MINUTES_MS = 5 * 60_000;
export const ONE_HOUR_MS = 60 * 60_000;

const isTokenCount = (value) => Number.isSafeInteger(value) && value >= 0;

export function promptTokens(input, read, write) {
  const tokens = [input, read, write ?? 0];
  return tokens.every(isTokenCount) ? tokens[0] + tokens[1] + tokens[2] : null;
}

export function cachedPromptTokens(usage) {
  const write = usage.cache_creation_input_tokens;
  const cached = (usage.cache_read_input_tokens ?? 0) + (write ?? 0);
  if (cached === 0) return 0;
  return write == null ? promptTokens(usage.input_tokens, usage.cache_read_input_tokens, write) : cached;
}

export function writtenCacheTtlMs(usage) {
  const written = usage.cache_creation;
  if ((written?.ephemeral_1h_input_tokens ?? 0) > 0) return ONE_HOUR_MS;
  if ((written?.ephemeral_5m_input_tokens ?? 0) > 0) return FIVE_MINUTES_MS;
  return null;
}

export const cacheLifetimeMs = (usage) => writtenCacheTtlMs(usage) ?? FIVE_MINUTES_MS;

export const reachesShare = (part, whole, percent) => part * 100 >= whole * percent;

export function isCacheReuseBreak(previousCachedTokens, currentTokens, cacheRead, rule = CACHE_REUSE_RULE) {
  if (![previousCachedTokens, currentTokens, cacheRead].every(isTokenCount)) return false;
  const reusable = Math.min(previousCachedTokens, currentTokens);
  return reusable >= rule.minReusableTokens && !reachesShare(cacheRead, reusable, rule.minReusePercent);
}
