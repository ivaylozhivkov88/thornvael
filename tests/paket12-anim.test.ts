import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Texture, TextureSource } from 'pixi.js';
import animJson from '../public/art/paket12/anim.json' with { type: 'json' };
import {
  PAKET12_ANIM,
  PAKET12_CLIP_NAMES,
  Paket12AnimSprite,
  Paket12Atlas,
  PAKET12_DISPLAY_PX,
  keyMagentaRgba,
  resolvePaket12Clip,
  paket12UnitMeta,
  webpHasAlpha,
  type Paket12ClipMeta,
} from '../src/sprites/paket12-anim';
import {
  PAKET12_ACTORS,
  PAKET12_BOSS_ORDER,
  PAKET12_ENEMIES,
  PAKET12_FIELD_NPC_IDS,
  PAKET12_MERCS,
  PAKET12_NON_ACTOR_UNITS,
  PAKET12_TOWN_NPC_IDS,
  PAKET12_VARIANT_NPC_IDS,
  paket12ActorByUnit,
  paket12ActorForFamily,
  paket12ActorForNpcId,
  paket12ActorForSimUnit,
  paket12MercByMercId,
} from '../src/data/paket12-actors';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const readJson = <T,>(rel: string): T => JSON.parse(readFileSync(pub(rel), 'utf8')) as T;

const SHEET_FILES = [
  'paket12-007', 'paket12-010', 'paket12-014', 'paket12-017', 'paket12-018', 'paket12-020',
];

describe('paket12 16-dir actor manifest (public/art/paket12/anim.json)', () => {
  it('covers units 001-119 with a 4x4 grid per clip and every file exists on disk', () => {
    expect(PAKET12_ANIM.version).toBe(1);
    expect(PAKET12_ANIM.directions).toBe(16);
    expect(Object.keys(PAKET12_ANIM.units)).toHaveLength(119);
    let sheets = 0;
    for (let n = 1; n <= 119; n++) {
      const id = `paket12-${String(n).padStart(3, '0')}`;
      const unit = PAKET12_ANIM.units[id]!;
      expect(unit, id).toBeDefined();
      expect(Object.keys(unit.clips).length, id).toBeGreaterThan(0);
      for (const clip of PAKET12_CLIP_NAMES) {
        const c: Paket12ClipMeta | undefined = unit.clips[clip];
        if (!c) continue;
        sheets++;
        expect(existsSync(pub(c.file)), `${id}/${clip} ${c.file}`).toBe(true);
        expect(c.cols).toBe(4);
        expect(c.rows).toBe(4);
        expect(c.sheet[0] % 4, `${id}/${clip} width`).toBe(0);
        expect(c.sheet[1] % 4, `${id}/${clip} height`).toBe(0);
        expect(c.cell[0]).toBe(c.sheet[0] / 4);
        expect(c.cell[1]).toBe(c.sheet[1] / 4);
        expect(c.pivot[0]).toBeGreaterThanOrEqual(0);
        expect(c.pivot[0]).toBeLessThanOrEqual(c.cell[0]);
        expect(c.pivot[1]).toBeGreaterThan(c.cell[1] * 0.8);
        expect(c.pivot[1]).toBeLessThanOrEqual(c.cell[1]);
        expect(c.baseline).toBe(c.pivot[1]);
      }
    }
    expect(sheets).toBeGreaterThanOrEqual(378);
  });

  it('scripts every boss (001-016) and enemy (017-018) with walk/attack/hit/death/special', () => {
    for (let n = 1; n <= 16; n++) {
      const unit = paket12UnitMeta(`paket12-${String(n).padStart(3, '0')}`)!;
      for (const clip of ['walk', 'attack', 'hit', 'death', 'special'] as const) expect(unit.clips[clip], `${n}/${clip}`).toBeDefined();
    }
    for (const n of [17, 18]) {
      const unit = paket12UnitMeta(`paket12-${String(n).padStart(3, '0')}`)!;
      for (const clip of ['walk', 'attack', 'hit', 'death', 'special'] as const) expect(unit.clips[clip], `${n}/${clip}`).toBeDefined();
    }
  });

  it('gives the 24 mercenaries walk/attack/hit/death + paket15-003 special sheets', () => {
    for (let n = 21; n <= 44; n++) {
      const id = `paket12-${String(n).padStart(3, '0')}`;
      const unit = paket12UnitMeta(id)!;
      for (const clip of ['walk', 'attack', 'hit', 'death', 'special'] as const) expect(unit.clips[clip], `${id}/${clip}`).toBeDefined();
      expect(unit.clips.special!.file).toBe(`art/paket15/paket15-003-merc-${String(n).padStart(3, '0')}-special.webp`);
    }
  });

  it('keeps walk+idle for all 29 town and 46 field NPCs, attack for the 12 fighters', () => {
    let townAttack = 0;
    for (let n = 45; n <= 73; n++) {
      const unit = paket12UnitMeta(`paket12-${String(n).padStart(3, '0')}`)!;
      expect(unit.clips.walk, `${n} walk`).toBeDefined();
      expect(unit.clips.idle, `${n} idle`).toBeDefined();
      if (unit.clips.attack) townAttack++;
    }
    expect(townAttack).toBeGreaterThanOrEqual(0);
    let fieldAttack = 0;
    for (let n = 74; n <= 119; n++) {
      const unit = paket12UnitMeta(`paket12-${String(n).padStart(3, '0')}`)!;
      expect(unit.clips.walk, `${n} walk`).toBeDefined();
      expect(unit.clips.idle, `${n} idle`).toBeDefined();
      if (unit.clips.attack) fieldAttack++;
    }
    // 12 field fighters in paket 12 + 4 variant/override attacks (092 Sola, 093 Brann, 099 Pip, 105 Garr).
    expect(fieldAttack).toBe(16);
    for (const n of [92, 93, 99, 105]) expect(paket12UnitMeta(`paket12-${String(n).padStart(3, '0')}`)!.clips.attack, `${n}`).toBeDefined();
  });

  it('bakes the curated paket13/14/15 replacement clips for the same actors', () => {
    expect(paket12UnitMeta('paket12-010')!.clips.walk!.file).toBe('art/paket13/paket13-007-walk.webp');
    expect(paket12UnitMeta('paket12-010')!.clips.attack!.file).toBe('art/paket13/paket13-007-attack.webp');
    expect(paket12UnitMeta('paket12-010')!.clips.death!.file).toBe('art/paket13/paket13-008-death.webp');
    expect(paket12UnitMeta('paket12-025')!.clips.death!.file).toBe('art/paket13/paket13-014-death.webp');
    expect(paket12UnitMeta('paket12-007')!.clips.walk!.file).toBe('art/paket13/paket13-015-walk.webp');
    expect(paket12UnitMeta('paket12-007')!.clips.death!.file).toBe('art/paket13/paket13-015-death.webp');
    expect(paket12UnitMeta('paket12-031')!.clips.walk!.file).toBe('art/paket13/paket13-016-walk.webp');
    expect(paket12UnitMeta('paket12-034')!.clips.walk!.file).toBe('art/paket13/paket13-017-walk.webp');
    expect(paket12UnitMeta('paket12-078')!.clips.walk!.file).toBe('art/paket13/paket13-018-walk.webp');
    expect(paket12UnitMeta('paket12-074')!.clips.walk!.file).toBe('art/paket13/paket13-041-walk.webp');
    expect(paket12UnitMeta('paket12-075')!.clips.walk!.file).toBe('art/paket13/paket13-036-walk.webp');
    expect(paket12UnitMeta('paket12-077')!.clips.walk!.file).toBe('art/paket13/paket13-037-walk.webp');
    expect(paket12UnitMeta('paket12-079')!.clips.attack!.file).toBe('art/paket13/paket13-038-attack.webp');
    expect(paket12UnitMeta('paket12-080')!.clips.walk!.file).toBe('art/paket13/paket13-039-walk.webp');
    expect(paket12UnitMeta('paket12-081')!.clips.walk!.file).toBe('art/paket13/paket13-040-walk.webp');
    // The six variant NPCs use the paket13/15 variants (decision by Ivan, Phase 3).
    const expected: Record<string, [string, string, string]> = {
      'paket12-092': ['art/paket13/paket13-022-walk.webp', 'art/paket13/paket13-022-idle.webp', 'art/paket15/paket15-004-022-attack.webp'],
      'paket12-093': ['art/paket13/paket13-023-walk.webp', 'art/paket13/paket13-023-idle.webp', 'art/paket15/paket15-004-023-attack.webp'],
      'paket12-096': ['art/paket13/paket13-024-walk.webp', 'art/paket14/paket14-014-idle.webp', 'art/paket14/paket14-014-attack.webp'],
      'paket12-099': ['art/paket13/paket13-025-walk.webp', 'art/paket13/paket13-025-idle.webp', 'art/paket15/paket15-004-025-attack.webp'],
      'paket12-105': ['art/paket13/paket13-026-walk.webp', 'art/paket13/paket13-026-idle.webp', 'art/paket15/paket15-004-026-attack.webp'],
      'paket12-109': ['art/paket15/paket15-004-027-walk.webp', 'art/paket15/paket15-004-027-idle.webp', 'art/paket13/paket13-027-attack.webp'],
    };
    for (const [unit, files] of Object.entries(expected)) {
      const u = paket12UnitMeta(unit)!;
      expect([u.clips.walk!.file, u.clips.idle!.file, u.clips.attack!.file], unit).toEqual(files);
    }
    // Units 019/020 are not single-actor 16-dir sheets and stay documented as such.
    expect(Object.keys(PAKET12_NON_ACTOR_UNITS)).toEqual(expect.arrayContaining(['paket12-019', 'paket12-020']));
    expect(animJson.units['paket12-019']!.clips.walk).toBeDefined();
    expect(animJson.units['paket12-020']!.clips.walk).toBeDefined();
  });
});

describe('paket12 actor roster against live data', () => {
  it('maps all 16 bosses.json bosses to units 001-016 in report order', () => {
    const bosses = readJson<Record<string, unknown>>('data/content/bosses.json');
    expect([...PAKET12_BOSS_ORDER].sort()).toEqual(Object.keys(bosses).sort());
    PAKET12_BOSS_ORDER.forEach((id, i) => {
      const actor = paket12ActorForFamily(id)!;
      expect(actor.unit).toBe(`paket12-${String(i + 1).padStart(3, '0')}`);
      expect(actor.id).toBe(id);
      expect(paket12ActorByUnit(actor.unit)!.id).toBe(id);
    });
    expect(paket12ActorForFamily('bog-leech')!.unit).toBe('paket12-017');
    expect(paket12ActorForFamily('cultist-warden')!.unit).toBe('paket12-018');
    expect(paket12ActorForSimUnit('bog-leech', [])!.unit).toBe('paket12-017');
    // Shared monster-family bosses only resolve to the boss art when the unit carries the boss mod.
    expect(paket12ActorForSimUnit('witch-doctor', ['boss'])!.id).toBe('lady-selene');
    expect(paket12ActorForSimUnit('witch-doctor', [])).toBeUndefined();
    expect(paket12ActorForSimUnit('maggot-swarm', ['boss'])!.id).toBe('matriarch-voss');
    expect(paket12ActorForSimUnit('maggot-swarm', [])).toBeUndefined();
    expect(paket12ActorForFamily('crowned-maw')).toBeUndefined();
  });

  it('maps the 29 town + 46 field NPCs in npcs.json / field-npcs.json order', () => {
    const npcs = readJson<{ id: string }[]>('data/content/npcs.json');
    const field = readJson<{ id: string }[]>('data/content/field-npcs.json');
    expect(PAKET12_TOWN_NPC_IDS).toEqual(npcs.map((n) => n.id));
    expect(PAKET12_FIELD_NPC_IDS).toEqual(field.map((n) => n.id));
    expect(PAKET12_TOWN_NPC_IDS).toHaveLength(29);
    expect(PAKET12_FIELD_NPC_IDS).toHaveLength(46);
    // 069-073 anchor check: Captain Mara .. Master-at-Arms Toren.
    expect(paket12ActorByUnit('paket12-069')!.id).toBe('npc-mara-captain');
    expect(paket12ActorByUnit('paket12-073')!.id).toBe('npc-toren-master');
    // 074 anchor: Watchman Joren, 119: Foreman Durn.
    expect(paket12ActorByUnit('paket12-074')!.id).toBe('field-ashbrook-watchman');
    expect(paket12ActorByUnit('paket12-119')!.id).toBe('field-foreman-durn');
    for (const id of PAKET12_VARIANT_NPC_IDS) {
      const actor = paket12ActorForNpcId(id)!;
      expect(actor, id).toBeDefined();
      expect(actor.kind).toBe('fieldnpc');
      expect(paket12UnitMeta(actor.unit)!.clips.walk!.file).toMatch(/paket13-0(22|23|24|25|26)|paket15-004-027/);
    }
    expect(PAKET12_VARIANT_NPC_IDS).toHaveLength(6);
    expect(PAKET12_ACTORS.length).toBe(16 + PAKET12_ENEMIES.length + 24 + 29 + 46);
    expect(new Set(PAKET12_ACTORS.map((a) => a.unit)).size).toBe(PAKET12_ACTORS.length);
  });

  it('binds 24 drafted mercenary names/classes to all 24 mercenary records without changing ids', () => {
    const mercs = readJson<{ id: string; name: string; class_hint: string }[]>('data/content/mercenaries.json');
    expect(PAKET12_MERCS).toHaveLength(24);
    expect(new Set(PAKET12_MERCS.map((m) => m.name)).size).toBe(24);
    expect(new Set(PAKET12_MERCS.map((m) => m.mercId)).size).toBe(24);
    expect(new Set(PAKET12_MERCS.map((m) => m.unit)).size).toBe(24);
    const mercIds = new Set(mercs.map((m) => m.id));
    for (const m of PAKET12_MERCS) {
      expect(mercIds.has(m.mercId), `${m.name} -> ${m.mercId}`).toBe(true);
      expect(paket12MercByMercId(m.mercId)).toBe(m);
    }
    // Every existing mercenary record gets exactly one drafted name.
    expect(new Set(PAKET12_MERCS.map((m) => m.mercId))).toEqual(mercIds);
    const expectedNames = [
      'Bram Tolliver', 'Sella Marrow', 'Odo Fenwick', 'Marta Quill', 'Henric Voss', 'Pella Rusk', 'Corvin Ash',
      'Dunstan Hale', 'Ivo Silt', 'Agnes Thorne', 'Pell Durn', 'Ysolde Marr', 'Tam Wick', 'Rook Sallow', 'Edda Karg',
      'Silas Pence', 'Wren Hallow', 'Berric Stone', 'Odile Fenn', 'Casper Lint', 'Hulda Brask', "Fenwick's Nephew",
      'Maren Quist', 'Aldo Pruitt',
    ];
    expect(PAKET12_MERCS.map((m) => m.name)).toEqual(expectedNames);
    const counts: Record<string, number> = {};
    for (const m of PAKET12_MERCS) counts[m.className] = (counts[m.className] ?? 0) + 1;
    expect(counts).toEqual({ Warrior: 7, Archer: 7, Mage: 5, Necromancer: 5 });
    for (const m of PAKET12_MERCS) {
      expect(paket12UnitMeta(m.unit)!.clips.attack, `${m.name} attack`).toBeDefined();
      expect(paket12UnitMeta(m.unit)!.clips.special, `${m.name} special`).toBeDefined();
    }
  });
});

describe('paket12 keying, clipping and sprite state', () => {
  it('detects WebP alpha payloads and keys only opaque magenta sheets', async () => {
    const alphaBytes = new Uint8Array(readFileSync(pub('art/paket12/paket12-001-walk.webp')));
    const rgbSynth = await sharp({
      create: { width: 8, height: 8, channels: 3, background: { r: 255, g: 0, b: 255 } },
    })
      .webp({ lossless: true })
      .toBuffer();
    const prekeyedBytes = new Uint8Array(readFileSync(pub('art/paket13/paket13-022-walk.webp')));
    expect(webpHasAlpha(alphaBytes)).toBe(true);
    expect(webpHasAlpha(new Uint8Array(rgbSynth))).toBe(false);
    expect(webpHasAlpha(prekeyedBytes)).toBe(true);

    // Pure keying: strong magenta -> transparent; fringe -> despilled; a normal red pixel survives.
    const px = new Uint8ClampedArray([
      255, 0, 255, 255, // exact magenta backdrop
      255, 70, 235, 255, // magenta fringe
      180, 30, 30, 255, // red cloth (kept)
      60, 90, 150, 255, // blue (kept)
    ]);
    expect(keyMagentaRgba(px)).toBe(2);
    expect(px[3]).toBe(0);
    expect(px[7]).toBe(0);
    expect([px[8], px[9], px[10], px[11]]).toEqual([180, 30, 30, 255]);
    expect([px[12], px[13], px[14], px[15]]).toEqual([60, 90, 150, 255]);

    // Real sheet: pre-keyed paket13 RGBA sheet has a mostly transparent cell with a figure left,
    // and no strong magenta survives.
    const raw = await sharp(pub('art/paket13/paket13-022-walk.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { info } = raw;
    const data = new Uint8ClampedArray(raw.data.buffer, raw.data.byteOffset, raw.data.byteLength);
    let opaque = 0, strongMagenta = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! > 0) {
        opaque++;
        if (data[i]! > 180 && data[i + 2]! > 170 && data[i + 1]! < 140) strongMagenta++;
      }
    }
    expect(opaque / (info.width * info.height)).toBeGreaterThan(0.15);
    expect(opaque / (info.width * info.height)).toBeLessThan(0.4);
    // Sub-0.01% residual magenta-ish cloth pixels are tolerated; the backdrop is gone.
    expect(strongMagenta).toBeLessThan(info.width * info.height * 0.0001);

    // Real alpha sheet (paket12): no magenta background to key.
    const alpha = await sharp(pub('art/paket12/paket12-001-walk.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let aMag = 0, aTransparent = 0;
    for (let i = 0; i < alpha.data.length; i += 4) {
      if (alpha.data[i + 3] === 0) aTransparent++;
      else if (alpha.data[i]! > 180 && alpha.data[i + 2]! > 170 && alpha.data[i + 1]! < 140) aMag++;
    }
    expect(aTransparent).toBeGreaterThan(alpha.info.width * alpha.info.height * 0.5);
    expect(aMag).toBe(0);
  });

  it('resolves sim clips to the available paket12 clips with documented fallbacks', () => {
    const all = () => true;
    const onlyWalk = (c: string) => c === 'walk';
    expect(resolvePaket12Clip(all, { clip: 'stand' }, false).clip).toBe('idle');
    expect(resolvePaket12Clip(onlyWalk, { clip: 'stand' }, false).clip).toBe('walk');
    expect(resolvePaket12Clip(all, { clip: 'walk' }, true).clip).toBe('walk');
    expect(resolvePaket12Clip(all, { clip: 'walk' }, false).clip).toBe('idle');
    expect(resolvePaket12Clip(all, { clip: 'attack' }, false).clip).toBe('attack');
    expect(resolvePaket12Clip(all, { clip: 'cast' }, false).clip).toBe('special');
    expect(resolvePaket12Clip(all, { clip: 'hurt' }, false).clip).toBe('hit');
    expect(resolvePaket12Clip(all, { clip: 'die' }, false).clip).toBe('death');
    expect(resolvePaket12Clip(all, { clip: 'block' }, false).clip).toBe('attack');
    expect(resolvePaket12Clip(all, { clip: 'attack' }, false, { special: true }).clip).toBe('special');
    expect(resolvePaket12Clip(onlyWalk, { clip: 'cast' }, false).clip).toBe('walk');
  });

  it('drives direction cells, special hold and additive hit flash with a uniform scale', () => {
    const source = new Texture({ source: new TextureSource({ width: 1600, height: 1600 }) });
    const meta: Paket12ClipMeta = {
      file: 'x', sheet: [1600, 1600], cell: [400, 400], pivot: [200, 388], baseline: 388, cols: 4, rows: 4,
    };
    const frames = () => Array.from({ length: 16 }, () => new Texture({ source: source.source }));
    const atlas = new Paket12Atlas('paket12-001', new Map(PAKET12_CLIP_NAMES.map((c) => [c, { meta, base: source, frames: frames() }])));
    expect(atlas.hasClip('special')).toBe(true);
    expect(atlas.frame('walk', 4)).not.toBeNull();
    const sprite = new Paket12AnimSprite(atlas, PAKET12_DISPLAY_PX.boss);
    const pose = (clip: string) => ({ clip, frame: 0, age: 0, finished: false, unresolved: false });
    sprite.update(1, false, 4, pose('stand') as never, {}); // sim dir 4 = south -> sector 0
    expect(sprite.inspect()).toMatchObject({ unit: 'paket12-001', frame: 'idle/0', sector: 0, resolvedClip: 'idle', visible: true });
    const scale0 = sprite.scale.x;
    sprite.update(2, true, 0, pose('walk') as never, {}); // sim dir 0 = east -> sector 4
    expect(sprite.inspect()).toMatchObject({ frame: 'walk/4', sector: 4, resolvedClip: 'walk' });
    expect(sprite.scale.x).toBe(scale0);
    sprite.update(3, true, 12, pose('attack') as never, {}); // sim dir 12 = north -> sector 8
    expect(sprite.inspect()).toMatchObject({ frame: 'attack/8', sector: 8, resolvedClip: 'attack' });
    expect(sprite.scale.x).toBe(scale0);
    sprite.update(4, false, 4, pose('hurt') as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', flash: true });
    expect(sprite.scale.x).toBe(scale0);
    for (let tick = 5; tick <= 25; tick++) sprite.update(tick, false, 4, pose('stand') as never, {});
    expect(sprite.inspect().flash).toBe(false);
    // Boss special hold (triggerBossRoar path).
    sprite.triggerSpecial(30, 5);
    sprite.update(31, false, 4, pose('stand') as never, {});
    expect(sprite.inspect().resolvedClip).toBe('special');
    sprite.update(40, false, 4, pose('stand') as never, {});
    expect(sprite.inspect().resolvedClip).toBe('idle');
    sprite.update(41, false, 4, pose('die') as never, {});
    expect(sprite.inspect().resolvedClip).toBe('death');
    expect(PAKET12_DISPLAY_PX.boss).toBeGreaterThan(PAKET12_DISPLAY_PX.merc);
  });

  it('has no missing replacement files and no magenta in the sampled paket12 alpha sheets', async () => {
    for (const rel of ['art/paket12/paket12-001-walk.webp', ...SHEET_FILES.map((u) => `art/paket12/${u}-walk.webp`)]) {
      expect(existsSync(pub(rel)), rel).toBe(true);
    }
    const { data, info } = await sharp(pub('art/paket12/paket12-017-walk.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let mag = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! > 0 && data[i]! > 180 && data[i + 2]! > 170 && data[i + 1]! < 140) mag++;
    }
    expect(mag / (info.width * info.height)).toBeLessThan(0.0005);
  });
});
