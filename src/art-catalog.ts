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

/** Normalize a display name (e.g. "Agnes Thorne", "Chain Lightning") to a catalog slug. */
export function slugifyArtKey(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function logoUrl(variant: 'logo-gold' | 'logo-dark' | 'logo-simple' | 'logo-stone' = 'logo-gold', baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('logo', variant, baseUrl);
}

export function loadingScreenUrl(actOrTown: number | string, baseUrl = '/thornvael/'): string | null {
  if (typeof actOrTown === 'number') {
    const key = actOrTown <= 1 ? 'loading-thornwick' : `loading-act${Math.min(4, Math.max(2, actOrTown))}`;
    return artAssetUrl('loadingScreens', key, baseUrl);
  }
  const slug = slugifyArtKey(actOrTown);
  const direct = artAssetUrl('loadingScreens', slug.startsWith('loading-') ? slug : `loading-${slug}`, baseUrl);
  if (direct) return direct;
  if (slug.includes('thornwick')) return artAssetUrl('loadingScreens', 'loading-thornwick', baseUrl);
  if (slug.includes('ravenwatch')) return artAssetUrl('loadingScreens', 'loading-ravenwatch', baseUrl);
  if (slug.includes('act2') || slug.includes('redmarsh')) return artAssetUrl('loadingScreens', 'loading-act2', baseUrl);
  if (slug.includes('act3') || slug.includes('oakhaven')) return artAssetUrl('loadingScreens', 'loading-act3', baseUrl);
  if (slug.includes('act4') || slug.includes('ironcamp')) return artAssetUrl('loadingScreens', 'loading-act4', baseUrl);
  return null;
}

export function mercenaryPortraitUrl(name: string, baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('mercenaryPortraits', slugifyArtKey(name), baseUrl);
}

export function spellIconUrl(name: string, baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('spellIcons', slugifyArtKey(name), baseUrl);
}

export function skillIconUrl(name: string, baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('skillIcons', slugifyArtKey(name), baseUrl);
}

export function itemIconUrl(name: string, baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('itemIcons', slugifyArtKey(name), baseUrl);
}

export function factionEmblemUrl(name: string, baseUrl = '/thornvael/'): string | null {
  return artAssetUrl('factionEmblems', slugifyArtKey(name), baseUrl);
}
