// Typed loader for supplementary content JSON packs in public/data/content/.

export const EXTRA_CONTENT_KEYS = [
  'ambient-objects',
  'challenge-rifts',
  // No 'class-skill-data': it was a byte-identical duplicate of 'skill-data' (Q6) — one canonical file.
  'consumable-effects',
  'cutscene-scripts',
  'elite-affixes',
  'hero-visuals',
  'merc-abilities',
  'merc-hire-dialogues',
  'merc-party-banter',
  'npc-reactions',
  'rare-name-parts',
  'salvage-lines',
  'skill-data',
  'ui-strings',
  // No 'vendor-stock': the live shop shelf is rolled by rollStock in sim/town.ts from the
  // map's town tiers. vendor-stock.json stays on disk as a content pack, but the runtime
  // must not fetch it into a cache nothing reads — that made it look like a second shop source.
] as const;

export type ExtraContentKey = (typeof EXTRA_CONTENT_KEYS)[number];

/** Fetch a supplementary content pack from public/data/content/<key>.json. */
export async function loadExtraContent<T = unknown>(
  key: ExtraContentKey,
  baseUrl = '/',
): Promise<T> {
  const res = await fetch(`${baseUrl}data/content/${key}.json`);
  if (!res.ok) throw new Error(`Failed to load ${key}.json: ${res.status}`);
  return (await res.json()) as T;
}
