import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { Texture, TextureSource } from 'pixi.js';
import act2TownsRaw from '../src/data/act2/towns.json' with { type: 'json' };
import { paket12ActorByUnit, paket12ActorForNpcId } from '../src/data/paket12-actors';
import {
  Paket12AnimSprite,
  Paket12TownPool,
  getLoadedPaket12Atlas,
  loadPaket12Atlas,
  paket12UnitMeta,
  releasePaket12Atlas,
  setPaket12SheetDecoder,
} from '../src/sprites/paket12-anim';
import {
  PAKET20_ENEMY_ANIM,
  PAKET20_MERC_ANIM,
  PAKET20_NPC_ANIM,
  enemyRowForSector,
  enemySheetSize,
  paket20EnemyActorByFamily,
  paket20EnemyActorByUnit,
  paket20EnemyNeedsLegacy,
  paket20NpcActorByActorId,
  paket20NpcActorByNpcId,
  paket20NpcActorByUnit,
  type Paket20EnemyClipManifest,
} from '../src/sprites/paket20-enemy';
import { bossFrameIndex } from '../src/sprites/paket20-boss';
import { enemyFamilyArt } from '../src/sprites/enemy-anim';
import { EXTENDED_FAMILY_ART } from '../src/sprites/units';

const ROOT = resolve(import.meta.dirname, '..');
const pub = (rel: string) => resolve(ROOT, 'public', rel);
const MAX_BIN = 3 * 1024 * 1024;

const CLAIM5_ENEMIES = ['glasswing', 'salt-crab'] as const;
const NPC_EXPECTED: Record<string, { unit: string; npcId: string; name: string; townId: string; hasLegacyAttack: boolean }> = {
  hale: { unit: 'paket12-079', npcId: 'field-warden-hale', name: 'Warden Hale', townId: 'town-redmarsh', hasLegacyAttack: true },
  tull: { unit: 'paket12-051', npcId: 'npc-tull-water-seller', name: 'Cask-Master Tull', townId: 'town-redmarsh', hasLegacyAttack: false },
  zahra: { unit: 'paket12-050', npcId: 'npc-zahra-scholar', name: 'Chronicler Zahra', townId: 'town-redmarsh', hasLegacyAttack: false },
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

function cellStats(d: Decoded, cell: number, row: number, col: number): { bottom: number; minMargin: number } {
  const W = d.width;
  let minMargin = cell;
  let bottom = -1;
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const o = ((row * cell + y) * W + col * cell + x) * 4;
      if (d.data[o + 3] === 0) continue;
      const m = Math.min(x, cell - 1 - x, y, cell - 1 - y);
      if (m < minMargin) minMargin = m;
      bottom = y;
    }
  }
  return { bottom, minMargin };
}

function claim5EnemyClips(): Array<{ family: string; clip: string; clipMeta: Paket20EnemyClipManifest }> {
  const out: Array<{ family: string; clip: string; clipMeta: Paket20EnemyClipManifest }> = [];
  for (const family of CLAIM5_ENEMIES) {
    const actor = PAKET20_ENEMY_ANIM.families[family]!;
    for (const clip of Object.keys(actor.clips)) {
      out.push({ family, clip, clipMeta: actor.clips[clip as keyof typeof actor.clips]! });
    }
  }
  return out;
}

const pose = (clip: string, age: number) => ({ clip, frame: 0, age, finished: false, unresolved: false });

describe('paket20 Claim 5 — glasswing, salt-crab and Redmarsh NPC manifests and files', () => {
  it('wires glasswing + salt-crab into enemy-anim.json (18 families total) with cw layout and legacy fallbacks intact', () => {
    expect(Object.keys(PAKET20_ENEMY_ANIM.families).length).toBe(18);
    expect(PAKET20_ENEMY_ANIM.tasks).toEqual(expect.arrayContaining(['029', '030']));
    for (const family of CLAIM5_ENEMIES) {
      const actor = PAKET20_ENEMY_ANIM.families[family]!;
      expect(actor, family).toBeDefined();
      expect(actor.family).toBe(family);
      expect(actor.unit).toBe(`paket20-enemy-${family}`);
      expect(paket20EnemyActorByFamily(family)).toBe(actor);
      expect(paket20EnemyActorByUnit(actor.unit)).toBe(actor);
      expect(actor.cell).toEqual([256, 256]);
      expect(actor.baseline).toBe(239);
      expect(actor.pivot).toEqual([128, 240]);
      expect(actor.flying).toBe(false);
      expect(paket20EnemyNeedsLegacy(actor)).toBe(false);
      expect(Object.keys(actor.clips).sort()).toEqual(['attack', 'death', 'hit', 'walk']);
      // Legacy fallbacks remain intact: salt-crab has paket6 + extended, glasswing has extended.
      expect(EXTENDED_FAMILY_ART[family]).toBe(family);
      if (family === 'salt-crab') expect(enemyFamilyArt(family)).toBeDefined();
      else expect(enemyFamilyArt(family)).toBeUndefined();

      for (const [clip, suffix, frames, ticks, loop] of [
        ['walk', 'walk', 8, 2, true],
        ['attack', 'attack', 4, 2, false],
        ['death', 'death', 4, 3, false],
        ['hit', 'hurt', 2, 2, false],
      ] as const) {
        const c = actor.clips[clip]!;
        expect(c.file, `${family}/${clip}`).toBe(`art/paket20/enemy-${family}-${suffix}.webp`);
        expect(c.cols, `${family}/${clip}`).toBe(frames);
        expect(c.frames, `${family}/${clip}`).toBe(frames);
        expect(c.rows, `${family}/${clip}`).toBe(16);
        expect(c.ticksPerFrame, `${family}/${clip}`).toBe(ticks);
        expect(c.loop, `${family}/${clip}`).toBe(loop);
        expect(c.directionOrder, `${family}/${clip}`).toBe('cw');
        expect(c.nativeBaseline, `${family}/${clip}`).toBe(239);
        expect(c.baselineShiftY, `${family}/${clip}`).toBe(0);
        expect(c.pivot, `${family}/${clip}`).toEqual([128, 240]);
      }
    }
    expect(claim5EnemyClips().length).toBe(8);
  });

  it('wires hale, tull, zahra into npc-anim.json and matches src/data/act2/towns.json + paket12-actors', () => {
    expect(PAKET20_NPC_ANIM.paket).toBe(20);
    expect(PAKET20_NPC_ANIM.tasks).toEqual(['031']);
    expect(PAKET20_NPC_ANIM.directions).toBe(16);
    expect(PAKET20_NPC_ANIM.directionOrder.cw).toEqual([
      'S', 'SSE', 'SE', 'ESE', 'E', 'ENE', 'NE', 'NNE', 'N', 'NNW', 'NW', 'WNW', 'W', 'WSW', 'SW', 'SSW',
    ]);
    expect(Object.keys(PAKET20_NPC_ANIM.npcs).sort()).toEqual(['hale', 'tull', 'zahra']);

    const redmarsh = (act2TownsRaw as Array<{ id: string; tavern: { keeper: string }; npcs: string[] }>).find(
      (t) => t.id === 'town-redmarsh',
    )!;
    expect(redmarsh).toBeDefined();
    expect(redmarsh.tavern.keeper).toBe('npc-tull-water-seller');
    expect(redmarsh.npcs).toEqual(expect.arrayContaining(['npc-tull-water-seller', 'npc-zahra-scholar']));

    for (const [actorId, exp] of Object.entries(NPC_EXPECTED)) {
      const npc = PAKET20_NPC_ANIM.npcs[actorId]!;
      expect(npc.actorId).toBe(actorId);
      expect(npc.unit).toBe(exp.unit);
      expect(npc.npcId).toBe(exp.npcId);
      expect(npc.name).toBe(exp.name);
      expect(npc.townId).toBe(exp.townId);
      expect(paket20NpcActorByUnit(exp.unit)).toBe(npc);
      expect(paket20NpcActorByActorId(actorId)).toBe(npc);
      expect(paket20NpcActorByNpcId(exp.npcId)).toBe(npc);
      expect(paket12ActorByUnit(exp.unit)!.id).toBe(exp.npcId);
      expect(paket12ActorForNpcId(exp.npcId)!.unit).toBe(exp.unit);
      if (exp.hasLegacyAttack) expect(paket12UnitMeta(exp.unit)!.clips.attack).toBeDefined();
      expect(npc.cell).toEqual([256, 256]);
      expect(npc.baseline).toBe(239);
      expect(npc.pivot).toEqual([128, 240]);
      expect(Object.keys(npc.clips).sort()).toEqual(['idle', 'walk']);

      for (const [clip, frames, ticks] of [
        ['idle', 4, 4],
        ['walk', 8, 2],
      ] as const) {
        const c = npc.clips[clip]!;
        expect(c.file, `${actorId}/${clip}`).toBe(`art/paket20/npc-${actorId}-${clip}.webp`);
        expect(c.cols, `${actorId}/${clip}`).toBe(frames);
        expect(c.frames, `${actorId}/${clip}`).toBe(frames);
        expect(c.rows, `${actorId}/${clip}`).toBe(16);
        expect(c.ticksPerFrame, `${actorId}/${clip}`).toBe(ticks);
        expect(c.loop, `${actorId}/${clip}`).toBe(true);
        expect(c.task, `${actorId}/${clip}`).toBe('031');
        expect(c.directionOrder, `${actorId}/${clip}`).toBe('cw');
        expect(c.nativeBaseline, `${actorId}/${clip}`).toBe(239);
        expect(c.baselineShiftY, `${actorId}/${clip}`).toBe(0);
        expect(c.pivot, `${actorId}/${clip}`).toEqual([128, 240]);
      }
    }

    const npcOnDisk = JSON.parse(readFileSync(pub('art/paket20/npc-anim.json'), 'utf8')) as typeof PAKET20_NPC_ANIM;
    expect(Object.keys(npcOnDisk.npcs).sort()).toEqual(['hale', 'tull', 'zahra']);
  });

  it('ships 14 clean alpha WebP sheets under 3 MiB with 0 pink, 0 empty/overflow cells and baseline 239', async () => {
    let count = 0;
    const sheets: Array<{ label: string; actor: typeof PAKET20_ENEMY_ANIM.families[string] | typeof PAKET20_NPC_ANIM.npcs[string]; clipMeta: Paket20EnemyClipManifest }> = [
      ...claim5EnemyClips().map((x) => ({
        label: `${x.family}/${x.clip}`,
        actor: PAKET20_ENEMY_ANIM.families[x.family]!,
        clipMeta: x.clipMeta,
      })),
      ...Object.values(PAKET20_NPC_ANIM.npcs).flatMap((n) =>
        (['idle', 'walk'] as const).map((clip) => ({
          label: `${n.actorId}/${clip}`,
          actor: n,
          clipMeta: n.clips[clip]!,
        })),
      ),
    ];
    for (const { label, actor, clipMeta } of sheets) {
      const path = pub(clipMeta.file);
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, `${label} size`).toBeLessThan(MAX_BIN);
      count++;
      const [w, h] = enemySheetSize(actor, clipMeta);
      expect([w, h]).toEqual([clipMeta.cols * 256, 16 * 256]);
      const d = await decode(clipMeta.file);
      expect(d.width, label).toBe(w);
      expect(d.height, label).toBe(h);
      expect(d.hasAlpha, `${label} alpha`).toBe(true);
      expect(d.alphaZeroPct, `${label} transparent`).toBeGreaterThan(0.5);
      expect(d.pink, `${label} pink`).toBe(0);
      expect(d.strongPink, `${label} strong pink`).toBe(0);
      expect(d.maxPink, `${label} max magenta`).toBeLessThan(0.35);

      const bottoms: number[] = [];
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < clipMeta.cols; c++) {
          const s = cellStats(d, 256, r, c);
          expect(s.bottom, `${label} cell ${r},${c} empty`).toBeGreaterThanOrEqual(0);
          expect(s.minMargin, `${label} cell ${r},${c} margin`).toBeGreaterThanOrEqual(8);
          bottoms.push(s.bottom);
        }
      }
      expect(Math.max(...bottoms) - Math.min(...bottoms), `${label} spread`).toBeLessThanOrEqual(2);
      expect(Math.min(...bottoms), `${label} baseline min`).toBe(239);
      expect(Math.max(...bottoms), `${label} baseline max`).toBe(239);
    }
    expect(count).toBe(14);
  }, 60000);

  it('loops 4-frame idle clips in bossFrameIndex when not moving', () => {
    const idle = { clip: 'idle' as const, frames: 4, ticksPerFrame: 4, loop: true };
    expect(bossFrameIndex(idle, false, 0, 0)).toBe(0);
    expect(bossFrameIndex(idle, false, 0, 4)).toBe(1);
    expect(bossFrameIndex(idle, false, 0, 8)).toBe(2);
    expect(bossFrameIndex(idle, false, 0, 12)).toBe(3);
    expect(bossFrameIndex(idle, false, 0, 16)).toBe(0);
    expect(bossFrameIndex(idle, true, 0, 8)).toBe(0);
  });
});

describe('paket20 Claim 5 — loader, fallback chain and NPC/enemy sprite wiring', () => {
  const units = [
    'paket20-enemy-glasswing',
    'paket20-enemy-salt-crab',
    'paket12-079',
    'paket12-051',
    'paket12-050',
  ];
  afterEach(() => {
    setPaket12SheetDecoder(null);
    for (const unit of units) releasePaket12Atlas(unit);
  });

  it('loads glasswing + salt-crab full cw sets and drives Paket12AnimSprite across all 4 clips', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const glasswing = (await loadPaket12Atlas('paket20-enemy-glasswing'))!;
    expect(glasswing).not.toBeNull();
    expect(requested.map((u) => u.split('/').pop())).toEqual([
      'enemy-glasswing-walk.webp',
      'enemy-glasswing-attack.webp',
      'enemy-glasswing-hurt.webp',
      'enemy-glasswing-death.webp',
    ]);
    // cw rows: sector 4 (E) -> row 4, even for walk.
    const wf = glasswing.frame('walk', 4, 5)!;
    expect(enemyRowForSector('cw', 4)).toBe(4);
    expect(wf.texture.frame.x).toBe(5 * 256);
    expect(wf.texture.frame.y).toBe(4 * 256);

    const sprite = new Paket12AnimSprite(glasswing, 78);
    sprite.update(1, true, 0, pose('walk', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'walk', sector: 4, frameCount: 8, legacy: false });
    expect(sprite.sprite.texture.frame.y).toBe(4 * 256);
    sprite.update(4, false, 0, pose('attack', 2) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameCount: 4, animFrame: 1 });
    sprite.update(5, false, 4, pose('hurt', 0) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'hit', frameCount: 2, sector: 0 });
    sprite.update(8, false, 4, pose('die', 9) as never, {});
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'death', frameCount: 4, animFrame: 3 });

    requested.length = 0;
    const crab = (await loadPaket12Atlas('paket20-enemy-salt-crab'))!;
    expect(crab).not.toBeNull();
    expect(requested.map((u) => u.split('/').pop())).toEqual([
      'enemy-salt-crab-walk.webp',
      'enemy-salt-crab-attack.webp',
      'enemy-salt-crab-hurt.webp',
      'enemy-salt-crab-death.webp',
    ]);
    expect(getLoadedPaket12Atlas('paket20-enemy-salt-crab')).toBe(crab);
  });

  it('loads hale/tull/zahra paket20 idle+walk, keeps Hale legacy attack, and animates via Paket12TownPool', async () => {
    const requested: string[] = [];
    setPaket12SheetDecoder(async (url, meta) => {
      requested.push(url);
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    const hale = (await loadPaket12Atlas('paket12-079'))!;
    expect(hale).not.toBeNull();
    expect(requested.map((u) => u.split('/').pop())).toEqual([
      'npc-hale-walk.webp',
      'npc-hale-idle.webp',
      'paket13-038-attack.webp',
    ]);
    expect(hale.frameCount('idle')).toBe(4);
    expect(hale.frameCount('walk')).toBe(8);
    expect(hale.frameCount('attack')).toBe(1);
    expect(hale.animRule('idle')).toEqual({ clip: 'idle', frames: 4, ticksPerFrame: 4, loop: true });
    expect(hale.frame('attack', 0)!.meta.file).toBe('art/paket13/paket13-038-attack.webp');
    // cw rows: sector 4 (E) -> row 4.
    expect(hale.frame('idle', 4, 2)!.texture.frame.x).toBe(2 * 256);
    expect(hale.frame('idle', 4, 2)!.texture.frame.y).toBe(4 * 256);

    const tull = (await loadPaket12Atlas('paket12-051'))!;
    const zahra = (await loadPaket12Atlas('paket12-050'))!;
    expect(tull.frameCount('idle')).toBe(4);
    expect(tull.frameCount('walk')).toBe(8);
    expect(zahra.frameCount('idle')).toBe(4);
    expect(zahra.frameCount('walk')).toBe(8);

    const pool = new Paket12TownPool();
    // Zahra routine requests 'special' while standing -> plays her 4-frame idle loop (not frozen walk).
    pool.beginFrame();
    pool.draw(zahra, 100, 100, 0 / 25, false, 4, { clip: 'special' });
    pool.endFrame();
    const zahraSprite = pool.container.children[0] as Paket12AnimSprite;
    expect(zahraSprite.inspect()).toMatchObject({ resolvedClip: 'idle', frameCount: 4, animFrame: 0 });
    pool.beginFrame();
    pool.draw(zahra, 100, 100, 8 / 25, false, 4, { clip: 'special' });
    pool.endFrame();
    expect(zahraSprite.inspect().animFrame).toBeGreaterThanOrEqual(2);

    // Hale routine requests 'attack' -> uses preserved paket13-038 attack clip; moving -> walk loop.
    pool.beginFrame();
    pool.draw(hale, 120, 120, 0, false, 0, { clip: 'attack' });
    pool.endFrame();
    const haleSprite = pool.container.children[0] as Paket12AnimSprite;
    expect(haleSprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameCount: 1 });
    pool.beginFrame();
    pool.draw(hale, 120, 120, 4 / 25, true, 4, { clip: 'idle' });
    pool.endFrame();
    expect(haleSprite.inspect()).toMatchObject({ resolvedClip: 'walk', frameCount: 8 });
    expect(haleSprite.inspect().animFrame).toBeGreaterThanOrEqual(2);
  });

  it('falls back to paket6/legacy for enemies and anim.json for NPCs when paket20 sheets fail', async () => {
    setPaket12SheetDecoder(async (url, meta) => {
      if (url.includes('art/paket20/')) throw new Error('404 paket20');
      return new Texture(new TextureSource({ width: meta.sheet[0], height: meta.sheet[1] }));
    });
    expect(await loadPaket12Atlas('paket20-enemy-glasswing')).toBeNull();
    expect(await loadPaket12Atlas('paket20-enemy-salt-crab')).toBeNull();

    const hale = (await loadPaket12Atlas('paket12-079'))!;
    expect(hale.frameCount('walk')).toBe(1);
    expect(hale.frameCount('idle')).toBe(1);
    expect(hale.frame('walk', 0)!.meta.file).toBe('art/paket13/paket13-038-walk.webp');
    expect(hale.frame('idle', 0)!.meta.file).toBe('art/paket13/paket13-038-idle.webp');
    expect(hale.frame('attack', 0)!.meta.file).toBe('art/paket13/paket13-038-attack.webp');

    const tull = (await loadPaket12Atlas('paket12-051'))!;
    expect(tull.frameCount('idle')).toBe(1);
    expect(tull.frame('idle', 0)!.meta.file).toBe('art/paket12/paket12-051-idle.webp');

    const zahra = (await loadPaket12Atlas('paket12-050'))!;
    expect(zahra.frameCount('idle')).toBe(1);
    expect(zahra.frame('idle', 0)!.meta.file).toBe('art/paket12/paket12-050-idle.webp');
  });
});

describe('paket20 Claim 5 (032-036 props/items) + Claim 6 (044 merc idle)', () => {
  it('wires 044 merc idle (4 frames, ccw, baseline 239) into merc-anim.json and ships clean alpha sheets', async () => {
    expect(PAKET20_MERC_ANIM.tasks).toEqual(expect.arrayContaining(['018', '019', '044']));
    for (const actorId of ['bram-tolliver', 'sella-marrow', 'odo-fenwick', 'marta-quill'] as const) {
      const m = PAKET20_MERC_ANIM.mercs[actorId]!;
      const idle = m.clips.idle!;
      expect(idle, `${actorId} idle`).toBeDefined();
      expect(idle.file).toBe(`art/paket20/merc-${actorId}-idle.webp`);
      expect(idle.cols).toBe(4);
      expect(idle.rows).toBe(16);
      expect(idle.frames).toBe(4);
      expect(idle.ticksPerFrame).toBe(4);
      expect(idle.loop).toBe(true);
      expect(idle.task).toBe('044');
      expect(idle.directionOrder).toBe('ccw');
      expect(idle.nativeBaseline).toBe(239);
      expect(idle.baselineShiftY).toBe(0);
      expect(idle.pivot).toEqual([128, 240]);

      const path = pub(idle.file);
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, `${actorId}/idle size`).toBeLessThan(MAX_BIN);
      const d = await decode(idle.file);
      expect(d.width).toBe(1024);
      expect(d.height).toBe(4096);
      expect(d.hasAlpha).toBe(true);
      expect(d.alphaZeroPct).toBeGreaterThan(0.5);
      expect(d.pink).toBe(0);
      expect(d.strongPink).toBe(0);
      expect(d.maxPink).toBeLessThan(0.35);
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 4; c++) {
          const s = cellStats(d, 256, r, c);
          expect(s.bottom, `${actorId}/idle ${r},${c}`).toBe(239);
          expect(s.minMargin, `${actorId}/idle ${r},${c} margin`).toBeGreaterThanOrEqual(8);
        }
      }
    }
  }, 60000);

  it('ships keyed 032-035 props/items sheets (< 3 MiB, alpha WebP, 0 pink, 16/16 cells) and documents 036 terrain mismatch', async () => {
    const sheets = [
      'art/paket20/redmarsh-props.webp',
      'art/paket20/ironheart-road-props.webp',
      'art/paket20/ironheart-props.webp',
      'art/paket20/act2-items.webp',
    ];
    for (const file of sheets) {
      const path = pub(file);
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, `${file} size`).toBeLessThan(MAX_BIN);
      const d = await decode(file);
      expect(d.width, file).toBe(2048);
      expect(d.height, file).toBe(2048);
      expect(d.hasAlpha, `${file} alpha`).toBe(true);
      expect(d.alphaZeroPct, `${file} transparent`).toBeGreaterThan(0.5);
      expect(d.pink, `${file} pink`).toBe(0);
      expect(d.strongPink, `${file} strong pink`).toBe(0);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const s = cellStats(d, 512, r, c);
          expect(s.bottom, `${file} cell ${r},${c} empty`).toBeGreaterThanOrEqual(0);
          expect(s.minMargin, `${file} cell ${r},${c} margin`).toBeGreaterThanOrEqual(8);
        }
      }
    }

    const doc = readFileSync(resolve(ROOT, 'docs/PAKET20-CLAIM6.md'), 'utf8');
    expect(doc).toContain('paket20-036-act2-terrain.webp');
    expect(doc).toContain('45°');
    expect(doc).toContain('32×32');
  }, 60000);

  it('wires Redmarsh Scale Hauberk (uniq2-caravan-scale) icon from 035 into public/itemicons/', async () => {
    const own = JSON.parse(readFileSync(resolve(ROOT, 'src/own-item-icons.json'), 'utf8')) as string[];
    expect(own).toContain('redmarsh-scale-hauberk');
    const iconPath = pub('itemicons/redmarsh-scale-hauberk.png');
    expect(existsSync(iconPath)).toBe(true);
    const d = await decode('itemicons/redmarsh-scale-hauberk.png');
    expect(d.width).toBe(128);
    expect(d.height).toBe(128);
    expect(d.hasAlpha).toBe(true);
    expect(d.pink).toBe(0);
    expect(d.strongPink).toBe(0);
  });
});
