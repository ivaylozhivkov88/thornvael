import catalog from './art-catalog.json';

export type ArtCategory = keyof typeof catalog;

/**
 * Runtime catalog of all 324 decoded Slice D & E art assets (public/art/*).
 * Paths are relative to `import.meta.env.BASE_URL`.
 */
export const ART_CATALOG: Readonly<Record<ArtCategory, Readonly<Record<string, string>>>> = catalog;

/** Resolve a decoded Slice D/E art asset path with the given base URL (default '/thornvael/'). */
export function artAssetUrl(category: ArtCategory, key: string, baseUrl = '/thornvael/'): string | null {
  const rel = ART_CATALOG[category]?.[key];
  if (!rel) return null;
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${base}${rel}`;
}

/** Return the total number of registered decoded Slice D/E assets. */
export function artCatalogCount(): number {
  let total = 0;
  for (const map of Object.values(ART_CATALOG)) total += Object.keys(map).length;
  return total;
}
