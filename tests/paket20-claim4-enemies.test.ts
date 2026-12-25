import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Texture, TextureSource } from 'pixi.js';
import {
  PAKET12_MERCS,
  paket12MercByMercId,
  paket12MercByUnit,
} from '../src/data/paket12-actors';
import {
  Paket12AnimSprite,
  getLoadedPaket12Atlas,
  loadPaket12Atlas,
  releasePaket12Atlas,
  setPaket12SheetDecoder,
} from '../src/sprites/paket12-anim';
import {
  PAKET20_ENEMY_ANIM,
  PAKET20_MERC_ANIM,
  enemyRowForSector,
  enemySheetSize,
  paket20EnemyActorByFamily,
  paket20EnemyActorByUnit,
  paket20EnemyNeedsLegacy,
  paket20MercActorByActorId,
  paket20MercActorByUnit,
  type Paket20EnemyClipManifest,
} from '../src/sprites/paket20-enemy';
import { bossFrameIndex } from '../src/sprites/paket20-boss';
import {
  ENEMY_ANIM,
  EnemyAnimAtlas,
  enemyFamilyArt,
  type EnemyFamilyArt,
} from '../src/sprites/enemy-anim';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;

const FULL_FAMILIES = ['briar-hound', 'thorn-boar', 'gnoll', 'imp', 'skeleton', 'zombie', 'cinderling', 'spore-matron'];
const WALK_ONLY_FAMILIES = [
  'claw-viper', 'gloom-stag', 'fallen-shaman', 'quill-fiend', 'pale-burrower', 'rootbound', 'husk-knight', 'mire-wisp',
];
const CLAIM4_FAMILIES = new Set([...FULL_FAMILIES, ...WALK_ONLY_FAMILIES]);
const FLYING = ['imp', 'cinderling', 'mire-wisp'];
/** Families that also have paket6 2-dir enemy art (action fallback for walk-only families). */
const PAKET6_FAMILIES = [
  'briar-hound', 'thorn-boar', 'cinderling', 'gloom-stag', 'fallen-shaman', 'quill-fiend', 'rootbound',
  'claw-viper', 'pale-burrower', 'spore-matron', 'mire-wisp',
];
/** Families with no paket6 art: gnoll/imp/skeleton/zombie have full paket20 sets; husk-knight is walk-only. */
const NO_PAKET6_FAMILIES = ['gnoll', 'imp', 'skeleton', 'zombie', 'husk-knight'];
const EXPECTED_BOB: Record<string, { range: number; rest: number; peak: number }> = {
  imp: { range: 14, rest: 236, peak: 222 },
  cinderling: { range: 9, rest: 239, peak: 230 },
  'mire-wisp': { range: 9, rest: 239, peak: 230 },
};
const MERC_EXPECTED: Record<string, { unit: string; mercId: string; name: string; task: string }> = {
  'bram-tolliver': { unit: 'paket12-021', mercId: 'merc-thornwick-levyman', name: 'Bram Tolliver', task: '018' },
  'sella-marrow': { unit: 'paket12-022', mercId: 'merc-parish-sexton', name: 'Sella Marrow', task: '018' },
  'odo-fenwick': { unit: 'paket12-023', mercId: 'merc-alder-poacher', name: 'Odo Fenwick', task: '019' },
  'marta-quill': { unit: 'paket12-024', mercId: 'merc-hedge-leech', name: 'Marta Quill', task: '019' },
};

interface Decoded {
  width: number;
  height: number;
  data: Buffer;
  hasAlpha: boolean;
  pink: number;
  strongPink: number;
  maxPink: number;
  alphaZeroPct: number;
}

const cache = new Map<string, Decoded>();

async function decode(file: string): Promise<Decoded> {
  const cached = cache.get(file);
  if (cached) return cached;
  const path = pub(file);
  const meta = await sharp(path).metadata();
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let pink = 0;
  let strongPink = 0;
  let maxPink = 0;
  let zero = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) {
      zero++;
      continue;
    }
    const m = (Math.min(data[i], data[i + 2]) - data[i + 1]) / 255;
    if (m > 0.35) pink++;
    if (m > 0.55) strongPink++;
    if (m > maxPink) maxPink = m;
  }
  const out: Decoded = {
    width: info.width,
    height: info.height,
    data,
    hasAlpha: Boolean(meta.hasAlpha),
    pink,
    strongPink,
    maxPink,
    alphaZeroPct: zero / (info.width * info.height),
  };
  cache.set(file, out);
  return out;
}

interface CellStats {
  bottom: number;
  minMargin: number;
  height: number;
}

function cellStats(d: Decoded, cell: number, row: number, col: number): CellStats {
  const W = d.width;
  let minMargin = cell;
  let minY = cell;
  let maxY = -1;
  let bottom = -1;
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const o = ((row * cell + y) * W + col * cell + x) * 4;
      if (d.data[o + 3] === 0) continue;
      const m = Math.min(x, cell - 1 - x, y, cell - 1 - y);
      if (m < minMargin) minMargin = m;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (d.data[o + 3] > 0) bottom = y;
    }
  }
  return { bottom, minMargin, height: maxY >= 0 ? maxY - minY + 1 : 0 };
}

function sheetBottoms(d: Decoded, cell: number, cols: number): number[][] {
  const rows: number[][] = [];
  for (let r = 0; r < 16; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) row.push(cellStats(d, cell, r, c).bottom);
    rows.push(row);
  }
  return rows;
}

function allEnemyClips(): Array<{ family: string; clip: string; clipMeta: Paket20EnemyClipManifest }> {
  const out: Array<{ family: string; clip: string; clipMeta: Paket20EnemyClipManifest }> = [];
  for (const [family, actor] of Object.entries(PAKET20_ENEMY_ANIM.families)) {
    if (!CLAIM4_FAMILIES.has(family)) continue;
    for (const clip of Object.keys(actor.clips)) {
      out.push({ family, clip, clipMeta: actor.clips[clip as keyof typeof actor.clips]! });
    }
  }
  return out;
}

function fakeEnemyAtlas(family: string): EnemyAnimAtlas {
  const artDef = enemyFamilyArt(family) as EnemyFamilyArt;
  const source = new Texture({ source: new TextureSource({ width: 2048, height: 1024 }) });
  const frames = new Map<string, Texture>();
  const rels = [
    artDef.frames.stand,
    ...artDef.frames.walk,
    ...artDef.frames.attack,
    ...artDef.frames.cast,
    ...artDef.frames.hurt,
    ...artDef.frames.die,
  ];
  for (const rel of rels) if (!frames.has(rel)) frames.set(rel, new Texture({ source: source.source }));
  return new EnemyAnimAtlas(artDef.family, artDef, frames, source);
}

const pose = (clip: string, age: number) => ({ clip, frame: 0, age, finished: false, unresolved: false });

describe('paket20 Claim 4 — enemy + mercenary manifests and files', () => {
  it('links 16 Act 1 families (walk for all, attack/death/hurt for 8) and 4 mercenaries to their sheets', () => {
    expect(PAKET20_ENEMY_ANIM.paket).toBe(20);
    expect(PAKET20_ENEMY_ANIM.directions).toBe(16);
    expect(PAKET20_ENEMY_ANIM.directionOrder.ccw).toEqual([
      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    ]);
    expect(PAKET20_ENEMY_ANIM.directionOrder.cw).toEqual([
      'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
    ]);
    expect(Object.keys(PAKET20_ENEMY_ANIM.families)).toEqual(
      expect.arrayContaining([...FULL_FAMILIES, ...WALK_ONLY_FAMILIES]),
    );
    for (const family of CLAIM4_FAMILIES) {
      const actor = PAKET20_ENEMY_ANIM.families[family]!;
      expect(actor.family, family).toBe(family);
      expect(actor.unit, family).toBe(`paket20-enemy-${family}`);
      expect(paket20EnemyActorByFamily(family), family).toBe(actor);
      expect(paket20EnemyActorByUnit(actor.unit), family).toBe(actor);
      expect(actor.cell, family).toEqual([256, 256]);
      expect(actor.pivot, family).toEqual([128, actor.baseline + 1]);
      // 11 of the 16 families also have paket6 2-dir art (the action fallback for walk-only ones).
      if (PAKET6_FAMILIES.includes(family)) expect(enemyFamilyArt(family), `${family} paket6 art`).toBeDefined();
      else expect(enemyFamilyArt(family), `${family} has no paket6 art`).toBeUndefined();
      const full = FULL_FAMILIES.includes(family);
      expect(paket20EnemyNeedsLegacy(actor), family).toBe(!full);
      expect(Object.keys(actor.clips).sort(), family).toEqual(
        (full ? ['attack', 'death', 'hit', 'walk'] : ['walk']).sort(),
      );
      const walk = actor.clips.walk!;
      expect(walk.file, `${family}/walk`).toBe(`art/paket20/enemy-${family}-walk.webp`);
      expect(walk.cols, `${family}/walk`).toBe(8);
      expect(walk.frames, `${family}/walk`).toBe(8);
      expect(walk.rows, `${family}/walk`).toBe(16);
      expect(walk.ticksPerFrame, `${family}/walk`).toBe(2);
      expect(walk.loop, `${family}/walk`).toBe(true);
      expect(walk.directionOrder, `${family}/walk`).toBe('ccw');
      expect(walk.baselineShiftY, `${family}/walk`).toBe(0);
      expect(walk.nativeBaseline, `${family}/walk`).toBe(actor.baseline);
      expect(walk.pivot, `${family}/walk`).toEqual([128, walk.nativeBaseline + 1]);
      for (const [clip, suffix, frames, ticks] of [
        ['attack', 'attack', 4, 2],
        ['death', 'death', 4, 3],
        ['hit', 'hurt', 2, 2],
      ] as const) {
        const c = actor.clips[clip];
        if (!full) {
          expect(c, `${family}/${clip}`).toBeUndefined();
          continue;
        }
        expect(c, `${family}/${clip}`).toBeTruthy();
        expect(c!.file, `${family}/${clip}`).toBe(`art/paket20/enemy-${family}-${suffix}.webp`);
        expect(c!.cols, `${family}/${clip}`).toBe(frames);
        expect(c!.frames, `${family}/${clip}`).toBe(frames);
        expect(c!.rows, `${family}/${clip}`).toBe(16);
        expect(c!.ticksPerFrame, `${family}/${clip}`).toBe(ticks);
        expect(c!.loop, `${family}/${clip}`).toBe(false);
        expect(c!.directionOrder, `${family}/${clip}`).toBe('cw');
        expect(c!.nativeBaseline + c!.baselineShiftY, `${family}/${clip}`).toBe(actor.baseline);
        expect(c!.pivot, `${family}/${clip}`).toEqual([128, c!.nativeBaseline + 1]);
      }
    }
    // 16 walk + 8 * 3 action sheets = 40 enemy sheets.
    expect(allEnemyClips().length).toBe(40);

    expect(PAKET20_MERC_ANIM.paket).toBe(20);
    expect(Object.keys(PAKET20_MERC_ANIM.mercs).sort()).toEqual(Object.keys(MERC_EXPECTED).sort());
    for (const [actorId, exp] of Object.entries(MERC_EXPECTED)) {
      const m = PAKET20_MERC_ANIM.mercs[actorId]!;
      expect(m.unit, actorId).toBe(exp.unit);
      expect(m.mercId, actorId).toBe(exp.mercId);
      expect(m.name, actorId).toBe(exp.name);
      expect(paket20MercActorByUnit(exp.unit), actorId).toBe(m);
      expect(paket20MercActorByActorId(actorId), actorId).toBe(m);
      // Linked to the existing paket12 mercenary roster (ids/names unchanged).
      const roster = PAKET12_MERCS.find((r) => r.unit === exp.unit)!;
      expect(roster.name, actorId).toBe(exp.name);
      expect(roster.mercId, actorId).toBe(exp.mercId);
      expect(paket12MercByMercId(exp.mercId)!.unit, actorId).toBe(exp.unit);
      expect(paket12MercByUnit(exp.unit)!.mercId, actorId).toBe(exp.mercId);
      expect(m.cell, actorId).toEqual([256, 256]);
      expect(m.baseline, actorId).toBe(239);
      expect(m.pivot, actorId).toEqual([128, 240]);
      const walk = m.clips.walk;
      expect(walk.file, actorId).toBe(`art/paket20/merc-${actorId}-walk.webp`);
      expect(walk.cols, actorId).toBe(8);
      expect(walk.frames, actorId).toBe(8);
      expect(walk.rows, actorId).toBe(16);
      expect(walk.ticksPerFrame, actorId).toBe(2);
      expect(walk.loop, actorId).toBe(true);
      expect(walk.task, actorId).toBe(exp.task);
      expect(walk.directionOrder, actorId).toBe('ccw');
      expect(walk.nativeBaseline, actorId).toBe(239);
      expect(walk.baselineShiftY, actorId).toBe(0);
      expect(walk.pivot, actorId).toEqual([128, 240]);
    }
    // Manifests on disk are valid JSON and match the imported ones.
    const enemyOnDisk = JSON.parse(readFileSync(pub('art/paket20/enemy-anim.json'), 'utf8')) as typeof PAKET20_ENEMY_ANIM;
    const mercOnDisk = JSON.parse(readFileSync(pub('art/paket20/merc-anim.json'), 'utf8')) as typeof PAKET20_MERC_ANIM;
    expect(Object.keys(enemyOnDisk.families).length).toBeGreaterThanOrEqual(16);
    expect(Object.keys(mercOnDisk.mercs).length).toBe(4);
  });

  it('ships 44 alpha WebP sheets under 3 MiB with the expected grid', async () => {
    let total = 0;
    let count = 0;
    for (const { family, clip, clipMeta } of allEnemyClips()) {
      const actor = PAKET20_ENEMY_ANIM.families[family]!;
      const path = pub(clipMeta.file);
      expect(existsSync(path), path).toBe(true);
      const bytes = statSync(path).size;
      expect(bytes, `${family}/${clip} size`).toBeLessThan(MAX_BIN);
      total += bytes;
      count++;
      const [w, h] = enemySheetSize(actor, clipMeta);
      expect([w, h]).toEqual([clipMeta.cols * 256, 16 * 256]);
      const d = await decode(clipMeta.file);
      expect(d.width, clipMeta.file).toBe(w);
      expect(d.height, clipMeta.file).toBe(h);
      expect(d.hasAlpha, `${clipMeta.file} alpha flag`).toBe(true);
      expect(d.alphaZeroPct, `${clipMeta.file} transparent share`).toBeGreaterThan(0.5);
    }
    for (const m of Object.values(PAKET20_MERC_ANIM.mercs)) {
      const clipMeta = m.clips.walk;
      const path = pub(clipMeta.file);
      expect(existsSync(path), path).toBe(true);
      const bytes = statSync(path).size;
      expect(bytes, `${m.actorId} size`).toBeLessThan(MAX_BIN);
      total += bytes;
      count++;
      const [w, h] = enemySheetSize(m, clipMeta);
      expect([w, h]).toEqual([8 * 256, 16 * 256]);
      const d = await decode(clipMeta.file);
      expect(d.width, clipMeta.file).toBe(w);
      expect(d.height, clipMeta.file).toBe(h);
      expect(d.hasAlpha, `${clipMeta.file} alpha flag`).toBe(true);
      expect(d.alphaZeroPct, `${clipMeta.file} transparent share`).toBeGreaterThan(0.5);
    }
    expect(count).toBe(44);
    expect(total).toBeLessThan(44 * MAX_BIN);
  }, 60000);

  it('has 0 pink pixels, 0 overflow cells, no empty cells and a shared baseline within 2 px per family', async () => {
    for (const { family, clip, clipMeta } of allEnemyClips()) {
      const actor = PAKET20_ENEMY_ANIM.families[family]!;
      const d = await decode(clipMeta.file);
      expect(d.pink, `${family}/${clip} pink`).toBe(0);
      expect(d.strongPink, `${family}/${clip} strong pink`).toBe(0);
      expect(d.maxPink, `${family}/${clip} max magenta`).toBeLessThan(0.35);
      const rows = sheetBottoms(d, 256, clipMeta.cols);
      const bottoms = rows.flat();
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < clipMeta.cols; c++) {
          const s = cellStats(d, 256, r, c);
          expect(s.bottom, `${family}/${clip} cell ${r},${c} empty`).toBeGreaterThanOrEqual(0);
          expect(s.minMargin, `${family}/${clip} cell ${r},${c} margin`).toBeGreaterThanOrEqual(8);
        }
      }
      const range = Math.max(...bottoms) - Math.min(...bottoms);
      const flyingWalk = clip === 'walk' && FLYING.includes(family);
      if (flyingWalk) {
        // Designed vertical bob: feet are off the ground in 6 of 8 frames.
        const bob = EXPECTED_BOB[family]!;
        expect(range, `${family} walk bob range`).toBe(bob.range);
        expect(Math.max(...bottoms), `${family} walk rest ground line`).toBe(bob.rest);
        expect(Math.min(...bottoms), `${family} walk peak`).toBe(bob.peak);
        expect(clipMeta.nativeBaseline, `${family} walk ground anchor`).toBe(bob.rest);
        // Every row follows the hover cycle: cinderling/mire-wisp exact 0/5/9/5; imp 0/4/11/4
        // with +-1 px variation between rows (rest 235-236, mid 229-232, peak 222-226).
        for (const row of rows) {
          if (family === 'imp') {
            for (const i of [0, 4]) {
              expect(row[i], `imp frame ${i + 1}`).toBeGreaterThanOrEqual(235);
              expect(row[i], `imp frame ${i + 1}`).toBeLessThanOrEqual(236);
            }
            for (const i of [2, 6]) {
              expect(row[i], `imp frame ${i + 1}`).toBeGreaterThanOrEqual(222);
              expect(row[i], `imp frame ${i + 1}`).toBeLessThanOrEqual(226);
            }
            for (const i of [1, 3, 5, 7]) {
              expect(row[i], `imp frame ${i + 1}`).toBeGreaterThanOrEqual(228);
              expect(row[i], `imp frame ${i + 1}`).toBeLessThanOrEqual(232);
            }
          } else {
            expect(row[0], `${family} frame 1`).toBe(bob.rest);
            expect(row[4], `${family} frame 5`).toBe(bob.rest);
            expect(row[2], `${family} frame 3`).toBe(bob.peak);
            expect(row[6], `${family} frame 7`).toBe(bob.peak);
            expect(row[1], `${family} frame 2`).toBeLessThan(bob.rest);
            expect(row[3], `${family} frame 4`).toBe(row[1]);
          }
        }
      } else {
        expect(range, `${family}/${clip} native bottom range`).toBeLessThanOrEqual(2);
      }
      // Effective baseline after the manifest shift = family.baseline (<= 2 px spread inside a clip);
      // flying walk keeps its designed bob above the ground line instead.
      const eff = bottoms.map((b) => b + clipMeta.baselineShiftY);
      if (flyingWalk) {
        expect(Math.max(...eff), `${family} walk ground line`).toBe(actor.baseline);
        expect(Math.min(...eff), `${family} walk bob peak`).toBe(actor.baseline - EXPECTED_BOB[family]!.range);
      } else {
        expect(Math.min(...eff), `${family}/${clip} effective baseline min`).toBeGreaterThanOrEqual(actor.baseline - 2);
        expect(Math.max(...eff), `${family}/${clip} effective baseline max`).toBeLessThanOrEqual(actor.baseline + 2);
        expect(Math.max(...eff) - Math.min(...eff), `${family}/${clip} effective spread`).toBeLessThanOrEqual(2);
      }
    }
    // Same target baseline across all clips of one family; flying walk anchors on the ground line.
    for (const family of CLAIM4_FAMILIES) {
      const actor = PAKET20_ENEMY_ANIM.families[family]!;
      for (const clip of Object.keys(actor.clips)) {
        const c = actor.clips[clip as keyof typeof actor.clips]!;
        expect(c.nativeBaseline + c.baselineShiftY, `${family}/${clip}`).toBe(actor.baseline);
      }
    }
    // Cross-sheet shift numbers: non-flying action sheets are shifted onto the walk ground row;
    // imp attack/death/hurt move up 11 px to the flying walk ground line (236).
    expect(PAKET20_ENEMY_ANIM.families['briar-hound']!.clips.attack!.baselineShiftY).toBeGreaterThan(0);
    expect(PAKET20_ENEMY_ANIM.families.imp!.baseline).toBe(236);
    expect(PAKET20_ENEMY_ANIM.families.imp!.clips.attack!.baselineShiftY).toBe(-11);
    expect(PAKET20_ENEMY_ANIM.families.cinderling!.baseline).toBe(239);
    expect(PAKET20_ENEMY_ANIM.families.cinderling!.clips.attack!.baselineShiftY).toBe(0);
    expect(PAKET20_ENEMY_ANIM.families['mire-wisp']!.baseline).toBe(239);
    for (const m of Object.values(PAKET20_MERC_ANIM.mercs)) {
      const d = await decode(m.clips.walk.file);
      expect(d.pink, `${m.actorId} pink`).toBe(0);
      expect(d.strongPink, `${m.actorId} strong pink`).toBe(0);
      expect(d.maxPink, `${m.actorId} max magenta`).toBeLessThan(0.35);
      const bottoms = sheetBottoms(d, 256, 8).flat();
      expect(Math.max(...bottoms) - Math.min(...bottoms), `${m.actorId} bottom range`).toBeLessThanOrEqual(2);
      expect(Math.min(...bottoms), `${m.actorId} baseline`).toBeGreaterThanOrEqual(238);
      expect(Math.max(...bottoms), `${m.actorId} baseline`).toBeLessThanOrEqual(240);
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 8; c++) {
          const s = cellStats(d, 256, r, c);
          expect(s.bottom, `${m.actorId} cell ${r},${c} empty`).toBeGreaterThanOrEqual(0);
          expect(s.minMargin, `${m.actorId} cell ${r},${c} margin`).toBeGreaterThanOrEqual(8);
        }
      }
    }
  }, 60000);

  it('maps DIR16 sectors onto the per-clip row order and selects frames from the manifest rule', () => {
    // Walk/merc sheets: ccw rows (row 0 = S, 1 = SSW ... 15 = SSE) -> (16 - sector) % 16.
    expect([0, 4, 8, 12, 15].map((s) => enemyRowForSector('ccw', s))).toEqual([0, 12, 8, 4, 1]);
    // Attack/death/hurt sheets: cw rows (row 0 = S, 1 = SSE ... 15 = SSW) = DIR16 sector index.
    expect([0, 4, 8, 12, 15].map((s) => enemyRowForSector('cw', s))).toEqual([0, 4, 8, 12, 15]);
    expect(enemyRowForSector('ccw', -1)).toBe(1);
    expect(enemyRowForSector('cw', 17)).toBe(1);
    const walk = { clip: 'walk' as const, frames: 8, ticksPerFrame: 2, loop: true };
    expect(bossFrameIndex(walk, false, 0, 99, 'stand')).toBe(0);
    expect(bossFrameIndex(walk, true, 0, 0, 'walk')).toBe(0);
    expect(bossFrameIndex(walk, true, 0, 2, 'walk')).toBe(1);
    expect(bossFrameIndex(walk, true, 0, 14, 'walk')).toBe(7);
    expect(bossFrameIndex(walk, true, 0, 16, 'walk')).toBe(0);
    const attack = { clip: 'attack' as const, frames: 4, ticksPerFrame: 2, loop: false };
    expect(bossFrameIndex(attack, false, 0, 50, 'attack')).toBe(0);
    expect(bossFrameIndex(attack, false, 2, 50, 'attack')).toBe(1);
    expect(bossFrameIndex(attack, false, 6, 50, 'attack')).toBe(3);
    expect(bossFrameIndex(attack, false, 20, 50, 'attack')).toBe(3);
    const hit = { clip: 'hit' as const, frames: 2, ticksPerFrame: 2, loop: false };
    expect(bossFrameIndex(hit, false, 0, 0, 'hurt')).toBe(0);
    expect(bossFrameIndex(hit, false, 2, 0, 'hurt')).toBe(1);
    const death = { clip: 'death' as const, frames: 4, ticksPerFrame: 3, loop: false };
    expect(bossFrameIndex(death, false, 0, 0, 'die')).toBe(0);
    expect(bossFrameIndex(death, false, 3, 0, 'die')).toBe(1);
    expect(bossFrameIndex(death, false, 6, 0, 'die')).toBe(2);
    expect(bossFrameIndex(death, false, 30, 0, 'die')).toBe(3);
  });
});

describe('paket20 Claim 4 — loader, fallback chain and sprite wiring', () => {
  const units = [
    ...Object.values(PAKET20_ENEMY_ANIM.families).map((a) => a.unit),
    'paket12-021', 'paket12-022', 'paket12-023', 'paket12-024', 'paket12-017',
  ];
  afterEach(() => {
    setPaket12SheetDecoder(null);
    for (const unit of units) releasePaket12Atlas(unit);
  });

  it('loads full paket20 enemy sets (walk+attack+death+hurt) and walk-only sets', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const hound = (await loadPaket12Atlas('paket20-enemy-briar-hound'))!;
    expect(hound).not.toBeNull();
    expect(requested.map((u) => u.split('/').pop())).toEqual([
      'enemy-briar-hound-walk.webp',
      'enemy-briar-hound-attack.webp',
      'enemy-briar-hound-hurt.webp',
      'enemy-briar-hound-death.webp',
    ]);
    expect(hound.cell).toEqual([256, 256]);
    expect(hound.frameCount('walk')).toBe(8);
    expect(hound.frameCount('attack')).toBe(4);
    expect(hound.frameCount('hit')).toBe(2);
    expect(hound.frameCount('death')).toBe(4);
    expect(hound.hasClip('special')).toBe(false);
    expect(hound.animRule('walk')).toEqual({ clip: 'walk', frames: 8, ticksPerFrame: 2, loop: true });
    expect(hound.animRule('death')).toEqual({ clip: 'death', frames: 4, ticksPerFrame: 3, loop: false });
    // Walk rows are ccw: sector 4 (E) -> row 12; frame 3 -> column 3.
    const wf = hound.frame('walk', 4, 3)!;
    expect(wf.meta.file).toBe('art/paket20/enemy-briar-hound-walk.webp');
    expect(wf.texture.frame.x).toBe(3 * 256);
    expect(wf.texture.frame.y).toBe(12 * 256);
    expect(wf.meta.pivot).toEqual([128, PAKET20_ENEMY_ANIM.families['briar-hound']!.clips.walk!.nativeBaseline + 1]);
    // Attack rows are cw: sector 4 (E) -> row 4; frame 1 -> column 1.
    const af = hound.frame('attack', 4, 1)!;
    expect(af.meta.file).toBe('art/paket20/enemy-briar-hound-attack.webp');
    expect(af.texture.frame.x).toBe(1 * 256);
    expect(af.texture.frame.y).toBe(4 * 256);
    expect(af.meta.pivot[1]).toBe(PAKET20_ENEMY_ANIM.families['briar-hound']!.clips.attack!.nativeBaseline + 1);
    expect(getLoadedPaket12Atlas('paket20-enemy-briar-hound')).toBe(hound);

    requested.length = 0;
    const viper = (await loadPaket12Atlas('paket20-enemy-claw-viper'))!;
    expect(requested.map((u) => u.split('/').pop())).toEqual(['enemy-claw-viper-walk.webp']);
    expect(viper.frameCount('walk')).toBe(8);
    expect(viper.hasClip('attack')).toBe(false);
    expect(viper.hasClip('hit')).toBe(false);
    expect(viper.hasClip('death')).toBe(false);
  });

  it('loads the paket20 merc walk+idle and merges the existing anim.json action clips', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const bram = (await loadPaket12Atlas('paket12-021'))!;
    expect(bram).not.toBeNull();
    expect(requested[0]).toContain('art/paket20/merc-bram-tolliver-walk.webp');
    expect(requested[1]).toContain('art/paket20/merc-bram-tolliver-idle.webp');
    expect(bram.frameCount('walk')).toBe(8);
    expect(bram.animRule('walk')).toEqual({ clip: 'walk', frames: 8, ticksPerFrame: 2, loop: true });
    expect(bram.frameCount('idle')).toBe(4);
    expect(bram.animRule('idle')).toEqual({ clip: 'idle', frames: 4, ticksPerFrame: 4, loop: true });
    const wf = bram.frame('walk', 4, 3)!;
    expect(wf.texture.frame.x).toBe(3 * 256);
    expect(wf.texture.frame.y).toBe(12 * 256);
    expect(wf.meta.pivot).toEqual([128, 240]);
    const idf = bram.frame('idle', 4, 2)!;
    expect(idf.meta.file).toBe('art/paket20/merc-bram-tolliver-idle.webp');
    expect(idf.texture.frame.x).toBe(2 * 256);
    expect(idf.texture.frame.y).toBe(12 * 256);
    expect(idf.meta.pivot).toEqual([128, 240]);
    // Standing merc animates through the 4-frame idle loop.
    const sprite = new Paket12AnimSprite(bram, 62);
    sprite.update(0, false, 0, pose('stand', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'idle', frameCount: 4, sector: 4, animFrame: 0 });
    sprite.update(8, false, 0, pose('stand', 0) as never, {});
    expect(sprite.inspect().animFrame).toBeGreaterThanOrEqual(2);
    // Legacy action clips stay single-frame 4x4 cells from anim.json.
    expect(bram.frameCount('attack')).toBe(1);
    expect(bram.frame('attack', 0)!.meta.file).toBe('art/paket12/paket12-021-attack.webp');
    expect(bram.frame('hit', 0)!.meta.file).toBe('art/paket12/paket12-021-hit.webp');
    expect(bram.frame('death', 0)!.meta.file).toBe('art/paket12/paket12-021-death.webp');
    expect(bram.frame('special', 0)!.meta.file).toBe('art/paket15/paket15-003-merc-021-special.webp');
    expect(bram.animRule('attack')).toBeUndefined();
  });

  it('falls back paket20 -> old anim.json for mercs and paket20 -> null (paket6/legacy) for enemies', async () => {
    setPaket12SheetDecoder(async (url, meta) => {
      if (url.includes('art/paket20/')) throw new Error('404 paket20');
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    // Enemy: no paket20 -> null, so the renderer keeps the paket6 2-dir EnemyAnimSprite.
    expect(await loadPaket12Atlas('paket20-enemy-briar-hound')).toBeNull();
    expect(await loadPaket12Atlas('paket20-enemy-claw-viper')).toBeNull();
    // Merc: no paket20 walk -> old single-frame anim.json walk + actions.
    const bram = (await loadPaket12Atlas('paket12-021'))!;
    expect(bram.frameCount('walk')).toBe(1);
    expect(bram.frame('walk', 0)!.meta.file).toBe('art/paket12/paket12-021-walk.webp');
    expect(bram.frame('attack', 0)!.meta.file).toBe('art/paket12/paket12-021-attack.webp');
    // Existing paket12 enemy (bog-leech) is untouched.
    const leech = (await loadPaket12Atlas('paket12-017'))!;
    expect(leech.frame('walk', 0)!.meta.file).toBe('art/paket12/paket12-017-walk.webp');
  });

  it('drives paket20 enemy clips through Paket12AnimSprite with per-clip anchors and sector rows', async () => {
    setPaket12SheetDecoder(async (_url, meta) => new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] })));
    const hound = (await loadPaket12Atlas('paket20-enemy-briar-hound'))!;
    const actor = PAKET20_ENEMY_ANIM.families['briar-hound']!;
    const sprite = new Paket12AnimSprite(hound, 78);
    sprite.update(1, true, 4, pose('walk', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ frameCount: 8, resolvedClip: 'walk', sector: 0, legacy: false });
    expect(sprite.inspect().baseScale).toBeCloseTo(78 / 256, 6);
    expect(sprite.sprite.anchor.y).toBeCloseTo((actor.clips.walk!.nativeBaseline + 1) / 256, 6);
    // dir 4 -> sector 0 (S) -> walk row 0, frame 0 -> column 0.
    expect(sprite.sprite.texture.frame.y).toBe(0);
    // dir 0 -> sector 4 (E) -> walk row 12.
    sprite.update(3, true, 0, pose('walk', 2) as never, {});
    expect(sprite.inspect().animFrame).toBeGreaterThanOrEqual(1);
    expect(sprite.sprite.texture.frame.y).toBe(12 * 256);
    sprite.update(10, false, 0, pose('attack', 3) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameCount: 4, animFrame: 1 });
    expect(sprite.sprite.anchor.y).toBeCloseTo((actor.clips.attack!.nativeBaseline + 1) / 256, 6);
    // Attack rows are cw: sector 4 (E) -> row 4.
    expect(sprite.sprite.texture.frame.y).toBe(4 * 256);
    sprite.update(11, false, 4, pose('hurt', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', frameCount: 2, sector: 0, animFrame: 0 });
    sprite.update(14, false, 0, pose('die', 9) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'death', frameCount: 4, animFrame: 3 });
  });

  it('walk-only enemy families keep 16-dir walk and delegate attack/hurt/die to the paket6 fallback', async () => {
    setPaket12SheetDecoder(async (_url, meta) => new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] })));
    const viper = (await loadPaket12Atlas('paket20-enemy-claw-viper'))!;
    const legacyAtlas = fakeEnemyAtlas('claw-viper');
    const sprite = new Paket12AnimSprite(viper, 78, () => legacyAtlas);
    sprite.update(1, true, 4, pose('walk', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'walk', frameCount: 8, legacy: false });
    expect(sprite.sprite.visible).toBe(true);
    sprite.update(4, false, 4, pose('attack', 3) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', legacy: true, frameCount: 1 });
    expect(sprite.sprite.visible).toBe(false);
    sprite.update(6, false, 4, pose('hurt', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', legacy: true });
    sprite.update(9, false, 4, pose('die', 9) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'death', legacy: true });
    sprite.update(12, true, 4, pose('walk', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'walk', frameCount: 8, legacy: false });
    expect(sprite.sprite.visible).toBe(true);
    // Without a legacy provider the same atlas falls back to walk (no crash, no missing texture).
    const bare = new Paket12AnimSprite(viper, 78);
    bare.update(4, false, 4, pose('attack', 3) as never, {});
    expect(bare.inspect()).toMatchObject({ resolvedClip: 'walk', legacy: false });
  });

  it('keeps the paket6 enemy manifest and the paket12/paket20 boss manifests intact (no regression)', () => {
    for (const family of PAKET6_FAMILIES) {
      expect(ENEMY_ANIM.families[family], `${family} paket6 entry`).toBeDefined();
    }
    for (const family of NO_PAKET6_FAMILIES) {
      expect(ENEMY_ANIM.families[family], `${family} paket6 entry`).toBeUndefined();
    }
    expect(Object.keys(ENEMY_ANIM.families).length).toBe(35);
    expect(PAKET20_ENEMY_ANIM.families['briar-hound']!.clips.walk!.file).toBe('art/paket20/enemy-briar-hound-walk.webp');
    // Old paket12 merc walk sheets stay on disk as fallback.
    for (const unit of ['paket12-021', 'paket12-022', 'paket12-023', 'paket12-024']) {
      expect(existsSync(pub(`art/paket12/${unit}-walk.webp`)), unit).toBe(true);
    }
  });
});

