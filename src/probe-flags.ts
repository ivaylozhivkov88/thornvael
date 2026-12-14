/**
 * Reddit palette probe (step 1): a reversible, opt-in switch for a presentation
 * experiment. No shipped code path reads it unless the query says so, and every
 * probe helper falls back to today's exact constants while it is off.
 *
 * Enabled by `?probe=reddit-palette`. The value may be a comma-separated list
 * (`?probe=reddit-palette,other`), so future probes share one parameter.
 */

/** Default state. `true` would arm the probe without a query string; it stays off in the build. */
export const REDDIT_PALETTE_PROBE = false;

export const REDDIT_PROBE_PARAM = 'probe';
export const REDDIT_PALETTE_PROBE_VALUE = 'reddit-palette';

function querySearch(search?: string): string {
  if (typeof search === 'string') return search;
  try {
    if (typeof window !== 'undefined' && window.location) return window.location.search ?? '';
  } catch {
    // A detached or restricted window still has to behave like "no query".
  }
  try {
    if (typeof location !== 'undefined' && typeof location.search === 'string') return location.search;
  } catch {
    // No location at all (headless tools, unit tests): nothing is enabled.
  }
  return '';
}

function probeNames(search: string): Set<string> {
  const names = new Set<string>();
  if (!search) return names;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  } catch {
    return names;
  }
  for (const raw of params.getAll(REDDIT_PROBE_PARAM)) {
    for (const part of raw.split(',')) {
      const name = part.trim().toLowerCase();
      if (name) names.add(name);
    }
  }
  return names;
}

/** True when the Reddit palette probe was requested by the URL (or armed by the constant). */
export function isRedditProbeEnabled(search?: string): boolean {
  if (REDDIT_PALETTE_PROBE) return true;
  return probeNames(querySearch(search)).has(REDDIT_PALETTE_PROBE_VALUE);
}

/** Every probe name in the query string, sorted. Diagnostics only; the game never calls it. */
export function activeProbeNames(search?: string): string[] {
  return [...probeNames(querySearch(search))].sort();
}
