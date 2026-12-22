import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ART_CATALOG,
  artAssetUrl,
  artCatalogCount,
  factionEmblemUrl,
  loadingScreenUrl,
  logoUrl,
  mercenaryPortraitUrl,
  skillIconUrl,
  spellIconUrl,
} from '../src/art-catalog';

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

  it('typed slug resolvers map display names to decoded assets', () => {
    expect(logoUrl('logo-gold')).toBe('/thornvael/art/logo/logo-gold.webp');
    expect(loadingScreenUrl(1)).toBe('/thornvael/art/loading-screens/loading-thornwick.webp');
    expect(loadingScreenUrl(2)).toBe('/thornvael/art/loading-screens/loading-act2.webp');
    expect(loadingScreenUrl('town-oakhaven')).toBe('/thornvael/art/loading-screens/loading-act3.webp');
    expect(mercenaryPortraitUrl('Agnes Thorne')).toBe('/thornvael/art/mercenary-portraits/agnes-thorne.png');
    expect(spellIconUrl('Chain Lightning')).toBe('/thornvael/art/spell-icons/chain-lightning.png');
    expect(skillIconUrl('Battle Cry')).toBe('/thornvael/art/skill-icons/battle-cry.png');
    expect(factionEmblemUrl('Ember Covenant')).toBe('/thornvael/art/faction-emblems/ember-covenant.png');
  });
});
