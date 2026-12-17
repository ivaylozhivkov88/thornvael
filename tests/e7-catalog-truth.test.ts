import { describe, expect, it } from 'vitest';
import { BOSS_AFFIXES, CHAMPION_TYPES } from '../src/sim/item-catalog';
import { BOSS_MOD_THREATS } from '../src/monster-info';
import { D2R_BOSS_MODS } from '../src/sim/respawn';
import { SUPER_UNIQUES } from '../src/sim/super-uniques';

/**
 * E7 (from the Q25 report): the wiki-catalog descriptions in item-catalog.ts
 * claimed combat effects the runtime never applies. This guard pins the
 * catalog to the runtime truth documented in BOSS_MOD_THREATS:
 *  - the ten runtime affixes must not carry the old false claims
 *    (lightning +75% resist, cold frost-nova-on-death, mana_burn magic
 *    resist, fire corpse-explosion wording, stone_skin phoney percentages,
 *    extra_strong +150%, spectral_hit random-element claim);
 *  - every catalog id the runtime can roll (D2R_BOSS_MODS) has a threat entry;
 *  - the catalog-only ids are exactly {multi_shot, aura_enchanted} — ids that
 *    are neither rolled nor assigned by any Super-Unique — so wiring one into
 *    combat later forces a conscious registry + description update here;
 *  - every Super-Unique mod is catalogued.
 */

const FALSE_CLAIMS: Record<string, string[]> = {
  lightning_enchanted: ['75%', 'Charged Bolts'],
  cold_enchanted: ['75%', 'Frost Nova on death'],
  fire_enchanted: ['75%', 'Corpse Explosion'],
  stone_skin: ['+50% Physical', '+100% Defense'],
  extra_fast: ['+20%'],
  extra_strong: ['+150%'],
  mana_burn: ['Magic Resist', 'Magic resist'],
  cursed: ['Amplify Damage'],
  teleporting: ['below 33%'],
  spectral_hit: ['random elemental', '+20% all'],
};

describe('E7: boss-affix catalog matches runtime truth', () => {
  it('no runtime affix description carries a known-false claim', () => {
    const failures: string[] = [];
    for (const [id, needles] of Object.entries(FALSE_CLAIMS)) {
      const entry = BOSS_AFFIXES.find((a) => a.id === id);
      if (!entry) {
        failures.push(`${id}: missing from BOSS_AFFIXES`);
        continue;
      }
      for (const needle of needles) {
        if (entry.description.includes(needle)) failures.push(`${id}: description still claims runtime-false "${needle}"`);
      }
      if (entry.description.length < 10) failures.push(`${id}: description too short to be a player promise`);
    }
    expect(failures).toEqual([]);
  });

  it('every rolled runtime affix has a BOSS_MOD_THREATS entry', () => {
    const failures: string[] = [];
    for (const mod of D2R_BOSS_MODS) {
      if (!BOSS_AFFIXES.some((a) => a.id === mod)) failures.push(`${mod}: rolled by respawn but not catalogued`);
      if (!BOSS_MOD_THREATS[mod]) failures.push(`${mod}: no threat/answer registry entry`);
    }
    expect(failures).toEqual([]);
  });

  it('catalog-only ids are pinned awareness: exactly multi_shot + aura_enchanted, marked as such', () => {
    const suMods = new Set(SUPER_UNIQUES.flatMap((su) => su.mods));
    const catalogOnly = BOSS_AFFIXES.map((a) => a.id).filter((id) => !(D2R_BOSS_MODS as readonly string[]).includes(id) && !suMods.has(id));
    expect(catalogOnly.sort()).toEqual(['aura_enchanted', 'multi_shot']);
    for (const id of catalogOnly) {
      const entry = BOSS_AFFIXES.find((a) => a.id === id);
      expect(entry?.description).toContain('Catalog entry only');
    }
  });

  it('every Super-Unique mod is catalogued', () => {
    const failures: string[] = [];
    for (const su of SUPER_UNIQUES) {
      for (const mod of su.mods) {
        if (!BOSS_AFFIXES.some((a) => a.id === mod)) failures.push(`Super-Unique ${su.id} mod ${mod} not in BOSS_AFFIXES`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('CHAMPION_TYPES stays the five wiki-catalog types (combat applies none of them — see Q25 report)', () => {
    expect(Object.keys(CHAMPION_TYPES).sort()).toEqual(['berserker', 'champion', 'fanatic', 'ghostly', 'possessed']);
  });
});
