import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { GameMap } from '../src/map';
import { Kind, Ord } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { Ik, Slot, getItemDef, Cls } from '../src/sim/items';
import { Sim, type Command } from '../src/sim/sim';
import { learnSpell } from '../src/sim/hero';
import { autoCast } from '../src/sim/spells';
import { SHIELD_BASH_SID, heroHasShield, unitCanUseShield } from '../src/sim/shield-rule';
import { CombatAnimation, type AnimationPose } from '../src/sprites/combat-animation';
import {
  DIR4_FRAMES,
  DIR4_SECTORS,
  DIR16_SEXES,
  HERO_BODY_ANIMS,
  dir4BodyTrimmedFile,
  dir4FrameIndex,
  heroBodyAnimFor,
  heroBodyFrame,
  heroBodySet,
  heroBodyWeaponSet,
  normalizeBodyWeaponManifest,
  normalizeDir4BodyManifest,
  resolveHeroBodyLayers,
  type HeroBodyAnim,
  type HeroLayerEntry,
} from '../src/sprites/hero16';
import { cellPlacement, MARKET_PROP_LAYOUT, pickTownsfolk, plazaTileFor, TOWNSFOLK_FALLBACK, townMarketAnchor, type TownArtFrame } from '../src/render/town-art-pack';

const game = resolve(import.meta.dirname, '..');
const artDir = resolve(game, 'public/art/sprites');
const readJson = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const layerSig = (layers: readonly HeroLayerEntry[]) => layers.map((l) => `${l.slot}:${l.setId}:${l.sex}:${l.piece ? 'piece' : 'full'}`);

function field(w = 32, h = 24): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    light: new Uint8Array(w * h).fill(200),
    objects: [],
  };
}

describe('slice A: 4-dir hero body animation sets', () => {
  it('ships all 10 sets (5 anims x 2 sexes): 4 directions x 4 frames of trimmed PNGs', () => {
    expect(HERO_BODY_ANIMS).toEqual(['walk', 'cast', 'hit-flinch', 'block-parry', 'death']);
    for (const sex of DIR16_SEXES) {
      for (const anim of HERO_BODY_ANIMS) {
        const def = heroBodySet(anim, sex);
        expect(def, `${sex}-${anim}`).toBeDefined();
        expect(def!.slot).toBe('body-anim');
        expect(def!.anim).toBe(anim);
        const folder = resolve(artDir, def!.folder);
        const raw = readJson(resolve(folder, def!.manifest));
        const manifest = normalizeDir4BodyManifest(raw);
        expect(manifest.frames).toHaveLength(16);
        for (const dir of DIR4_SECTORS) {
          for (const frame of DIR4_FRAMES) {
            const meta = manifest.frames[dir4FrameIndex(dir, frame)]!;
            expect(meta.direction).toBe(dir);
            expect(meta.frame).toBe(frame);
            const file = dir4BodyTrimmedFile(def!, sex, dir, frame);
            expect(existsSync(resolve(folder, file)), `${def!.folder}/${file}`).toBe(true);
          }
        }
      }
    }
  });

  it('rejects a body manifest with a missing direction/frame or a bbox that disagrees with the trimmed size', () => {
    const raw = readJson(resolve(artDir, 'male-walk-4dir/manifest.json'));
    const ok = normalizeDir4BodyManifest(raw);
    expect(ok.frames[0]).toMatchObject({ direction: 's', frame: 1 });

    const missing = structuredClone(raw);
    delete missing.rows.east;
    expect(() => normalizeDir4BodyManifest(missing)).toThrow(/missing row east/);

    const badBbox = structuredClone(raw);
    const list = badBbox.rows.south.frames;
    list[0].trimmed_size = [list[0].trimmed_size[0] + 1, list[0].trimmed_size[1]];
    expect(() => normalizeDir4BodyManifest(badBbox)).toThrow(/trimmed_size/);
  });

  it('derives 8 kinds x 2 sexes x 4 directions weapon overlays with valid manifests and PNGs', () => {
    const folder = resolve(game, 'public/sprites/hero16/body-weapons');
    const raw = readJson(resolve(folder, 'body-weapons.json'));
    const kinds = ['sword', 'axe', 'mace', 'dagger', 'bow', 'crossbow', 'staff', 'wand'] as const;
    expect(Object.keys(raw.sets).sort()).toEqual([...kinds].sort());
    for (const kind of kinds) {
      for (const sex of DIR16_SEXES) {
        const manifest = normalizeBodyWeaponManifest(raw, kind, sex);
        for (const dir of DIR4_SECTORS) {
          const entry = manifest[dir];
          expect(existsSync(resolve(folder, entry.file)), `${kind}/${entry.file}`).toBe(true);
          expect(entry.groundY).toBeGreaterThan(entry.bbox[1]);
        }
      }
    }
    expect(heroBodyWeaponSet('mace').piece).toBe(true);
    expect(heroBodyWeaponSet('mace').id).toBe('body-weapon-mace');
  });
});

describe('slice A: body animation layer stack and frames', () => {
  const gear = {
    weapon: { name: 'Steel Sword' },
    armor: { name: 'Plate Armor', cls: 1 },
    helmet: { name: 'Iron Helm' },
    shield: { name: 'Wooden Buckler' },
    boots: { name: 'Leather Boots' },
  };

  it('stacks base body then weapon, armour/robe, boots, helmet and shield last in every animation', () => {
    for (const anim of HERO_BODY_ANIMS) {
      for (const sex of DIR16_SEXES) {
        const layers = resolveHeroBodyLayers({ ...gear, anim, sex });
        expect(layerSig(layers)).toEqual([
          `body-anim:${sex}-${anim}-4dir:${sex}:full`,
          `weapon:body-weapon-sword:${sex}:piece`,
          `armor:armor-16:${sex}:piece`,
          `boots:boots-16:${sex}:piece`,
          `helmet:helmet-16:${sex}:piece`,
          `shield:shield-16:${sex}:piece`,
        ]);
      }
    }
    // Every slot shows the same gear overlays in walk, hit-flinch and block-parry; only the base anim changes.
    const overlays = (anim: HeroBodyAnim) => layerSig(resolveHeroBodyLayers({ ...gear, anim, sex: 'male' })).slice(1);
    expect(overlays('hit-flinch')).toEqual(overlays('walk'));
    expect(overlays('block-parry')).toEqual(overlays('walk'));
    expect(overlays('death')).toEqual(overlays('walk'));
  });

  it('omits unequipped pieces and skips a stale shield on two-handed bows/crossbows', () => {
    expect(layerSig(resolveHeroBodyLayers({ anim: 'walk', sex: 'male' }))).toEqual(['body-anim:male-walk-4dir:male:full']);
    expect(layerSig(resolveHeroBodyLayers({ anim: 'walk', sex: 'female', weapon: { name: 'Spiked Cudgel' }, shield: { name: 'Wooden Buckler' } }))).toEqual([
      'body-anim:female-walk-4dir:female:full',
      'weapon:body-weapon-mace:female:piece',
      'shield:shield-16:female:piece',
    ]);
    for (const weapon of [{ name: 'Ash Shortbow' }, { name: 'Heavy Arbalest' }]) {
      const sig = layerSig(resolveHeroBodyLayers({ anim: 'cast', sex: 'male', weapon, shield: { name: 'Wooden Buckler' }, armor: { name: 'Cloth Robe', cls: 2 } }));
      expect(sig.some((s) => s.startsWith('shield:'))).toBe(false);
      expect(sig[1]).toMatch(/^weapon:body-weapon-(bow|crossbow):male:piece$/);
      expect(sig[2]).toBe('robe:robe-16:male:piece');
    }
    // Robe routes to the robe piece instead of plain armour.
    expect(layerSig(resolveHeroBodyLayers({ anim: 'cast', sex: 'female', armor: { name: 'Cloth Robe', cls: 2 } }))).toEqual([
      'body-anim:female-cast-4dir:female:full',
      'robe:robe-16:female:piece',
    ]);
  });

  it('maps clips to body animations: idle and 16-dir attack stay on the 16-dir sets', () => {
    expect(heroBodyAnimFor('walk', false)).toBe('walk');
    expect(heroBodyAnimFor('stand', true)).toBe('walk');
    expect(heroBodyAnimFor('cast', false)).toBe('cast');
    expect(heroBodyAnimFor('hurt', false)).toBe('hit-flinch');
    expect(heroBodyAnimFor('block', false)).toBe('block-parry');
    expect(heroBodyAnimFor('die', false)).toBe('death');
    expect(heroBodyAnimFor('stand', false)).toBeNull();
    expect(heroBodyAnimFor('attack', false)).toBeNull();
  });

  it('walks a 1..4 loop (haste runs faster), advances cast/hit/block on age, and holds death frame 4 without looping', () => {
    // Walk loops on sim tick; haste halves the tick rate.
    expect([0, 1, 2, 3, 4, 5, 6].map((t) => heroBodyFrame('walk', 0, t))).toEqual([1, 1, 1, 2, 2, 2, 3]);
    expect([0, 1, 2, 3, 4, 5].map((t) => heroBodyFrame('walk', 0, t, true))).toEqual([1, 1, 2, 2, 3, 3]);
    expect(heroBodyFrame('walk', 0, 12)).toBe(1); // loops back to frame 1
    for (const anim of ['cast', 'block-parry'] as const) {
      expect([0, 2, 4, 6, 8, 9, 12, 30].map((a) => heroBodyFrame(anim, a, 0))).toEqual([1, 2, 3, 4, 4, 4, 4, 4]);
    }
    expect([0, 2, 4, 6, 8, 9, 12, 30].map((a) => heroBodyFrame('death', a, 0))).toEqual([1, 1, 2, 3, 3, 4, 4, 4]);
    expect([0, 1, 2, 3, 4, 5, 6, 9, 30].map((a) => heroBodyFrame('hit-flinch', a, 0))).toEqual([1, 1, 2, 3, 3, 4, 4, 4, 4]);
    expect(heroBodyFrame('death', 500, 999)).toBe(4);
  });
});

describe('slice A: block/parry + Shield Bash require an equipped shield', () => {
  const arena = (): Sim => {
    const sim = new Sim(field(), 4, [0, 1], { kinds: [Kind.Hero, Kind.Golem], combat: true, hpMul: 10 });
    sim.place(0, 5, 5);
    sim.place(1, 5.6, 5); // inside Shield Bash reach (1 tile) for the autocast check
    createHero(sim, 0, Cls.Warrior, false, 1);
    sim.ensureGrid();
    sim.cb.recordFx = true;
    sim.cb.ord.fill(Ord.Still);
    sim.cb.mana[0] = 200;
    learnSpell(sim.hero!, SHIELD_BASH_SID);
    sim.cb.knownHi[0] = 1; // sid 32 -> knownHi bit 0 (createHero's recalc copied hero.known before the learn)
    return sim;
  };
  const shieldId = (() => {
    for (let id = 0; id < 400; id++) {
      const d = getItemDef(id);
      if (d && d.kind === Ik.Gear && d.slot === Slot.Shield) return id;
    }
    return -1;
  })();

  it('exposes heroHasShield / unitCanUseShield from the real shield equipment slot', () => {
    expect(shieldId).toBeGreaterThanOrEqual(0);
    expect(heroHasShield(null)).toBe(false);
    expect(heroHasShield({ eq: [-1, -1, -1, -1, -1, -1, -1] })).toBe(false);
    expect(heroHasShield({ eq: [0, shieldId, -1, -1, -1, -1, -1] })).toBe(true);

    const sim = arena();
    expect(unitCanUseShield(sim, 0)).toBe(false);
    sim.hero!.eq[Slot.Shield] = shieldId;
    expect(unitCanUseShield(sim, 0)).toBe(true);
  });

  it('drops a Shield Bash cast order from the hero without a shield and allows it with one', () => {
    const cast: Command = { type: 'order', order: 'cast', ids: [0], target: 1, spell: SHIELD_BASH_SID };
    const noShield = arena();
    noShield.step([cast]);
    expect(noShield.cb.ord[0]).not.toBe(Ord.Cast);
    noShield.cb.fx.length = 0;
    for (let i = 0; i < 8; i++) noShield.step([]);
    expect(noShield.cb.fx.some((f) => f.type === 9 && f.v === SHIELD_BASH_SID)).toBe(false);

    const withShield = arena();
    withShield.hero!.eq[Slot.Shield] = shieldId;
    withShield.step([cast]);
    expect(withShield.cb.ord[0] === Ord.Cast || withShield.cb.cd[0] > 0).toBe(true);
    for (let i = 0; i < 4; i++) withShield.step([]);
    expect(withShield.cb.cd[0]).toBeGreaterThan(0);
    expect(withShield.cb.fx.some((f) => f.v === SHIELD_BASH_SID)).toBe(true);
  });

  it('never autocasts Shield Bash without a shield and autocasts it with one', () => {
    const sim = arena();
    sim.cb.auto[0] = SHIELD_BASH_SID + 1;
    expect(autoCast(sim, 0)).toBe(false);
    expect(sim.cb.cd[0]).toBe(0);
    sim.hero!.eq[Slot.Shield] = shieldId;
    expect(autoCast(sim, 0)).toBe(true);
    expect(sim.cb.cd[0]).toBeGreaterThan(0);
  });

  it('plays the block clip from fx 11 for its 8-tick window and falls back to stand afterwards', () => {
    const sim = arena();
    const anim = new CombatAnimation(sim);
    const pose = (): AnimationPose => {
      const out: AnimationPose = { clip: 'stand', frame: -1, age: -1, finished: false, unresolved: false };
      anim.sample(sim, 0, out);
      return out;
    };
    anim.observe(sim);
    sim.cb.emit(11, sim.x[0], sim.y[0], 0, 0);
    sim.step([]);
    anim.observe(sim);
    expect(pose()).toMatchObject({ clip: 'block', age: 0, frame: 0 });
    for (let i = 1; i <= 7; i++) {
      sim.step([]);
      anim.observe(sim);
      expect(pose().clip).toBe('block');
      expect(pose().age).toBe(i);
    }
    sim.step([]);
    anim.observe(sim);
    expect(pose().clip).toBe('stand');
  });
});

describe('slice A: painted town art pack pickers', () => {
  const npcManifest = readJson(resolve(artDir, 'townsfolk-npcs/manifest.json'));
  const propManifest = readJson(resolve(artDir, 'market-props/manifest.json'));
  const tileManifest = readJson(resolve(artDir, 'ground-tiles/manifest.json'));
  const npcNames = new Set((npcManifest['townsfolk-npcs'].npcs as Array<{ name: string }>).map((n) => n.name));
  const propNames = new Set((propManifest['market-props'].props as Array<{ name: string }>).map((p) => p.name));
  const tileNames = new Set((tileManifest['ground-tiles'].tiles as Array<{ name: string }>).map((t) => t.name));

  it('maps trades, names and roles onto shipped painted townsfolk sprites', () => {
    expect(npcNames.size).toBeGreaterThanOrEqual(16);
    expect(pickTownsfolk('smith', 'Master Hobb', 0)).toBe('blacksmith');
    expect(pickTownsfolk('', 'Innkeeper Marta', 1)).toBe('innkeeper');
    expect(pickTownsfolk('merchant', 'Peddler Merrin', 2)).toBe('merchant');
    expect(pickTownsfolk('guard', 'Corporal Vane', 3)).toBe('guard');
    expect(pickTownsfolk('', 'Brother Aldous', 4)).toBe('priest');
    expect(pickTownsfolk('', 'Reeve Marlow', 5)).toBe('noble');
    // Every fallback (unnamed villagers) rotates and is a real painted sprite.
    for (let i = 0; i < TOWNSFOLK_FALLBACK.length; i++) {
      const key = pickTownsfolk('villager', '', i);
      expect(key).toBe(TOWNSFOLK_FALLBACK[i]);
      expect(npcNames.has(key), key).toBe(true);
    }
    for (const key of ['blacksmith', 'innkeeper', 'merchant', 'guard', 'priest', 'noble']) expect(npcNames.has(key), key).toBe(true);
    // Unknown role does not produce an empty key.
    expect(npcNames.has(pickTownsfolk('', '', -3))).toBe(true);
  });

  it('places only shipped market props inside the plaza and cobbles only shipped tiles', () => {
    expect(MARKET_PROP_LAYOUT.length).toBeGreaterThanOrEqual(12);
    const seen = new Set<string>();
    for (const spot of MARKET_PROP_LAYOUT) {
      expect(propNames.has(spot.key), spot.key).toBe(true);
      expect(seen.has(`${spot.key}@${spot.dx},${spot.dy}`)).toBe(false);
      seen.add(`${spot.key}@${spot.dx},${spot.dy}`);
      expect(Math.abs(spot.dx)).toBeLessThan(10);
      expect(Math.abs(spot.dy)).toBeLessThan(7);
      expect(spot.scale).toBeGreaterThan(0.15);
    }
    const tileKeys = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => plazaTileFor(10 + i, 9 - i));
    for (const key of tileKeys) expect(tileNames.has(key), key).toBe(true);
    // Deterministic: same tile coordinate, same variant.
    expect(plazaTileFor(12, 8)).toBe(plazaTileFor(12, 8));
  });

  it('anchors the market on the NPC centroid, falling back to building centres, and pivots trimmed frames at cell centre/bottom', () => {
    expect(townMarketAnchor([{ x: 10, y: 8 }, { x: 14, y: 10 }], [[99, 99]])).toEqual({ x: 12, y: 9 });
    expect(townMarketAnchor([], [[10, 8], [16, 8], [22, 8]])).toEqual({ x: 16, y: 8 });
    expect(townMarketAnchor([], [null, [12, 6]])).toEqual({ x: 12, y: 6 });
    expect(townMarketAnchor([], [])).toEqual({ x: 0, y: 0 });

    const frame: TownArtFrame = { texture: null as never, bbox: [100, 50, 300, 400], width: 200, height: 350 };
    const p = cellPlacement(frame);
    expect(p.anchorY).toBe(1);
    expect(p.anchorX).toBeCloseTo((256 - 100) / 200, 6); // cell centre lands on the sprite x
    expect((512 / 2 - frame.bbox[0]) / frame.width).toBeCloseTo(p.anchorX, 6);
  });
});





