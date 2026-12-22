import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_CATALOG, artAssetUrl, artCatalogCount } from '../src/art-catalog';

const PUB = join(process.cwd(), 'public');

describe('ART_CATALOG (Slice D & E decoded assets)', () => {
  it('registers all 324 decoded assets across 13 categories', () => {
    expect(Object.keys(ART_CATALOG).length).toBe(13);
    expect(artCatalogCount()).toBe(324);
  });

  it('every catalog entry points to an existing file on disk under public/', () => {
    const missing: string[] = [];
    for (const [cat, entries] of Object.entries(ART_CATALOG)) {
      for (const [key, rel] of Object.entries(entries)) {
        if (!existsSync(join(PUB, rel))) missing.push(`${cat}.${key} -> ${rel}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('artAssetUrl resolves known keys and returns null for missing ones', () => {
    expect(artAssetUrl('logo', 'logo-gold', '/thornvael/')).toBe('/thornvael/art/logo/logo-gold.webp');
    expect(artAssetUrl('loadingScreens', 'loading-thornwick', '/')).toBe('/art/loading-screens/loading-thornwick.webp');
    expect(artAssetUrl('logo', 'does-not-exist')).toBeNull();
  });
});
