import { findCause } from "./causes.mjs";
import { cacheLifetimeMs, cachedPromptTokens, isCacheReuseBreak, promptTokens, reachesShare, writtenCacheTtlMs } from "./rule.mjs";

const hitPercent = (read, prompt) => Math.floor((read * 1000) / prompt) / 10;

export function cacheReuse(pair, settings) {
  const { latest, sameModel } = pair;
  if (!latest || latest.synthetic) return null;
  const { input_tokens: input, cache_read_input_tokens: read, cache_creation_input_tokens: write } = latest.firstRequest;
  const prompt = promptTokens(input, read, write);
  if (prompt === null) return null;
  const model = String(latest.model ?? "");
  if (settings.ignoreModels.some((pattern) => model.toLowerCase().includes(pattern.toLowerCase()))) return null;
  const stats = { model, read, write: write ?? 0, input, prompt, hit: hitPercent(read, prompt), ttl: writtenCacheTtlMs(latest.firstRequest), since: pair.previous ? latest.at - pair.previous.at : null, advisor: latest.advisor, reusable: null, broken: false };
  const previousCached = sameModel ? cachedPromptTokens(sameModel.lastRequest) : 0;
  const reusable = Math.min(previousCached, prompt);
  const gap = sameModel ? latest.at - sameModel.at : -1;
  if (reusable > 0 && gap >= 0 && gap <= cacheLifetimeMs(sameModel.usage)) {
    stats.reusable = reusable;
    const rule = { minReusableTokens: settings.minReusableTokens, minReusePercent: settings.breakBelowPercent };
    stats.broken = isCacheReuseBreak(previousCached, prompt, read, rule) && stats.write >= settings.minRewrittenTokens;
  }
  const reused = stats.reusable !== null && reachesShare(read, stats.reusable, settings.breakBelowPercent);
  const kept = !stats.broken && (reused || reachesShare(read, prompt, settings.breakBelowPercent));
  stats.cause = kept ? null : findCause(pair);
  if (stats.broken && settings.excludeCauses.includes(stats.cause.kind)) stats.broken = false;
  stats.status = stats.broken ? "broke" : kept ? "kept" : "low";
  return stats;
}

export function cacheBreak(pair, settings) {
  const stats = cacheReuse(pair, settings);
  return stats?.broken ? stats : null;
}

export function turnSummary({ startedAt, pairs }, settings) {
  const stats = pairs.map((pair) => cacheReuse(pair, settings)).filter(Boolean);
  if (stats.length === 0) return null;
  const read = stats.reduce((sum, item) => sum + item.read, 0);
  const prompt = stats.reduce((sum, item) => sum + item.prompt, 0);
  return {
    responses: stats.length,
    read,
    write: stats.reduce((sum, item) => sum + item.write, 0),
    hit: hitPercent(read, prompt),
    status: reachesShare(read, prompt, settings.breakBelowPercent) ? "kept" : "low",
    broke: stats.filter((item) => item.broken).length,
    duration: pairs.at(-1).latest.at - startedAt,
  };
}
