import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { Texture, TextureSource } from 'pixi.js';
import {
  ENEMY_ANIM,
  ENEMY_ANIM_FAMILIES,
  EnemyAnimAtlas,
  EnemyAnimSprite,
  enemyFamilyArt,
  resolveEnemyFrame,
  type EnemyFamilyArt,
} from '../src/sprites/enemy-anim';

const ROOT = resolve(import.meta.dirname, '..');
const art = (rel: string) => resolve(ROOT, 'public', rel);
const imageSize = (path: string): [number, number] => {
  const b = readFileSync(path);
  if (b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP') {
    const chunk = b.subarray(12, 16).toString('ascii');
    if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
    if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    throw new Error(`Unsupported WebP chunk ${chunk} in ${path}`);
  }
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

const paket5 = JSON.parse(readFileSync(resolve(ROOT, 'public/art/paket6/manifest.json'), 'utf8')) as {
  sheets: Array<{ sheet: string; cells: Array<{ index: number; file: string; opaque_px: number; missing?: boolean }> }>;
};
const assets = (JSON.parse(readFileSync(resolve(ROOT, 'assets.json'), 'utf8')) as {
  assets: Array<{ path: string; license: string; source: string; note: string }>;
}).assets;

const EXPECTED_MISSING_FAMILIES = [
  'bog-leech',
  'crowned-maw',
  'cultist-warden',
  'frost-bell',
  'glasswing',
  'ironbark',
  'storm-kite',
  'stormtree',
  'wendigo-bruiser',
];

function fakeAtlas(artDef: EnemyFamilyArt): EnemyAnimAtlas {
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

function pose(clip: string, frame: number, finished = false) {
  return { clip: clip as never, frame, age: frame * 3, finished, unresolved: false };
}

describe('paket 6 enemies — manifest and art wiring (Slice B)', () => {
  it('maps 35 real families (Acts 1–4) with uniform 400px cells, pivot [200,400] and valid clips', () => {
    expect(ENEMY_ANIM_FAMILIES.length).toBe(35);
    expect(ENEMY_ANIM.families).toEqual(
      expect.objectContaining({ 'briar-hound': expect.any(Object), 'sand-raider': expect.any(Object), 'doom-knight': expect.any(Object), 'cinder-shaman': expect.any(Object) }),
    );
    const acts = new Set<number>();
    for (const family of ENEMY_ANIM_FAMILIES) {
      const f = enemyFamilyArt(family)!;
      expect(f.family).toBe(family);
      expect(f.cellSize).toBe(400);
      expect(f.pivot).toEqual([200, 400]);
      expect(f.act).toBeGreaterThanOrEqual(1);
      expect(f.act).toBeLessThanOrEqual(4);
      expect(f.cell).toBeGreaterThanOrEqual(1);
      expect(f.cell).toBeLessThanOrEqual(16);
      expect(f.scale).toBeGreaterThan(0.5);
      expect(f.scale).toBeLessThan(1.5);
      acts.add(f.act);
      expect(f.frames.walk).toHaveLength(4);
      expect(f.frames.attack).toHaveLength(2);
      expect(f.frames.hurt).toHaveLength(1);
      expect(f.frames.die).toHaveLength(1);
      expect(f.frames.cast.length === 0 || f.frames.cast.length === 1).toBe(true);
      expect(f.missing.cast).toBe(f.frames.cast.length === 0);
      // Every frame path is a decoded, existing 400x400 PNG registered as own art.
      const all = [f.frames.stand, ...f.frames.walk, ...f.frames.attack, ...f.frames.cast, ...f.frames.hurt, ...f.frames.die];
      for (const rel of all) {
        expect(rel, `${family} path`).toMatch(/^art\/(paket6\/sheets\/enemies-act[1-4]-[a-z0-9-]+\/enemies-act[1-4]-[a-z0-9-]+-\d\d\.webp|enemies-act[234]\/[a-z0-9-]+\.png)$/);
        expect(existsSync(art(rel)), `${family}: ${rel} exists`).toBe(true);
        expect(imageSize(art(rel)), `${family}: ${rel} is 400x400`).toEqual([400, 400]);
        const entry = assets.find((a) => a.path === `public/${rel}`);
        expect(entry, `${rel} assets.json entry`).toBeDefined();
        expect(entry?.license).toBe('own');
        expect(entry?.source).toMatch(/Ivan\/Muse 22\.12\.2026/);
      }
    }
    expect([...acts].sort()).toEqual([1, 2, 3, 4]);
  });

  it('covers the real mission-roster families of Acts 1–4 and lists the 9 families without new art', () => {
    const roster = JSON.parse(readFileSync(resolve(ROOT, 'public/data/content/mission-rosters.json'), 'utf8')) as {
      mission_rosters: Array<{ mission: string; families: string[] }>;
    };
    const missionFamilies = new Set(roster.mission_rosters.flatMap((m) => m.families));
    for (const fam of missionFamilies) {
      const mapped = ENEMY_ANIM_FAMILIES.includes(fam);
      const unmapped = ENEMY_ANIM.unmappedFamilies.includes(fam);
      expect(mapped || unmapped, `${fam} is either wired or listed as unmapped`).toBe(true);
    }
    expect([...ENEMY_ANIM.unmappedFamilies].sort()).toEqual(EXPECTED_MISSING_FAMILIES);
    expect(ENEMY_ANIM.unmappedFamilies.some((f) => ENEMY_ANIM_FAMILIES.includes(f))).toBe(false);
    // Structured families with special cells produce a cast fallback where the special-cast cell is empty.
    for (const fam of ['ruin-mite', 'doom-knight', 'cinderhorn', 'anvilmaw-smith']) {
      const artDef = enemyFamilyArt(fam)!;
      expect(artDef.missing.cast).toBe(true);
      expect(artDef.frames.cast).toEqual([]);
    }
  });

  it('marks the 73 empty paket-6 cells missing and never wires an empty cell as an invisible sprite', () => {
    const empty: Array<{ sheet: string; cell: number }> = [];
    for (const sheet of paket5.sheets) {
      for (const cell of sheet.cells) {
        if (cell.opaque_px < 500) {
          expect(cell.missing, `${sheet.sheet} #${cell.index} marked missing`).toBe(true);
          empty.push({ sheet: sheet.sheet.replace(/\.webp$/, ''), cell: cell.index });
        }
      }
    }
    expect(empty.length).toBe(73);
    // Enemy sheets decoded for Slice B: 36 sheets x 16 cells, 14 empty special-cast cells.
    expect(ENEMY_ANIM.decodedSheets.length).toBe(36);
    expect(ENEMY_ANIM.missingCells.length).toBe(14);
    for (const miss of ENEMY_ANIM.missingCells) {
      expect(miss.sheet).toMatch(/^enemies-act[34]-special-cast$/);
      expect(miss.opaque_px).toBe(0);
      expect(existsSync(art(miss.file)), `${miss.file} decoded empty cell exists`).toBe(true);
      expect(assets.find((a) => a.path === `public/${miss.file}`)).toBeDefined();
    }
    for (const sheet of ENEMY_ANIM.decodedSheets) {
      const dir = resolve(ROOT, 'public/art/paket6/sheets', sheet);
      expect(existsSync(dir), `${sheet} decoded dir`).toBe(true);
      const files = readdirSync(dir);
      expect(files.length, `${sheet} has 16 cells`).toBe(16);
      for (const miss of ENEMY_ANIM.missingCells.filter((m) => m.sheet === sheet)) {
        const file = `enemies-act${sheet.includes('act1') ? '1' : sheet.includes('act2') ? '2' : sheet.includes('act3') ? '3' : '4'}-special-cast-${String(miss.cell).padStart(2, '0')}.webp`;
        expect(files).toContain(file);
      }
    }
    // Every family frame is non-empty (the empty cells were skipped above).
    for (const family of ENEMY_ANIM_FAMILIES) {
      const f = enemyFamilyArt(family)!;
      for (const rel of [...f.frames.walk, ...f.frames.attack, ...f.frames.cast, ...f.frames.hurt, ...f.frames.die, f.frames.stand]) {
        const bytes = statSync(art(rel)).size;
        expect(bytes, `${rel} non-empty PNG`).toBeGreaterThan(300);
        const miss = ENEMY_ANIM.missingCells.find((m) => m.file === rel);
        expect(miss, `${rel} is not a missing cell`).toBeUndefined();
      }
    }
  });

  it('removes b64 for all decoded enemy sheets and paket-5 standing folders, keeps the rest reproducible', () => {
    for (const sheet of ENEMY_ANIM.decodedSheets) {
      expect(existsSync(resolve(ROOT, `public/art/paket6/sheets/b64/${sheet}.webp.b64`)), `${sheet} b64 removed`).toBe(false);
    }
    for (const act of [2, 3, 4]) {
      expect(existsSync(resolve(ROOT, `public/art/enemies-act${act}/b64`)), `enemies-act${act} b64 folder removed`).toBe(false);
      const dir = resolve(ROOT, `public/art/enemies-act${act}`);
      const pngs = readdirSync(dir).filter((f) => f.endsWith('.png'));
      expect(pngs.length, `enemies-act${act} PNG count`).toBe(16);
      for (const file of pngs) {
        expect(imageSize(resolve(dir, file))).toEqual([400, 400]);
        const entry = assets.find((a) => a.path === `public/art/enemies-act${act}/${file}`);
        expect(entry, `${file} provenance`).toBeDefined();
        expect(entry?.license).toBe('own');
      }
    }
    // Undecoded sheets keep their base64 (later slices); the decoder skips decoded sheets.
    // Slice C decoded the 7 bosses-* boss animation sheets (74 - 7 = 67 b64 left).
    const b64 = readdirSync(resolve(ROOT, 'public/art/paket6/sheets/b64'));
    expect(b64.length).toBe(67);
    expect(b64.some((n) => n.startsWith('bosses-'))).toBe(false);
    expect(b64).toContain('boss-portraits-phase2.webp.b64');
    const decode = readFileSync(resolve(ROOT, 'public/art/paket6/decode.py'), 'utf8');
    expect(decode).toContain('skip');
  });

  it('resolves every animation clip to the right paket-6 cell, with left/right mirroring in the sprite', () => {
    const f = enemyFamilyArt('briar-hound')!;
    expect(resolveEnemyFrame(f, pose('stand', 0), false)).toMatchObject({ resolvedClip: 'stand', rel: f.frames.stand, fallback: false });
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((n) => resolveEnemyFrame(f, pose('walk', n), true).rel)).toEqual([
      f.frames.walk[0], f.frames.walk[1], f.frames.walk[2], f.frames.walk[3],
      f.frames.walk[0], f.frames.walk[1], f.frames.walk[2], f.frames.walk[3],
    ]);
    expect(resolveEnemyFrame(f, pose('attack', 0), false)).toMatchObject({ resolvedClip: 'attack', frameKey: 'attack/windup/0', rel: f.frames.attack[0] });
    expect(resolveEnemyFrame(f, pose('attack', 2), false)).toMatchObject({ resolvedClip: 'attack', frameKey: 'attack/impact/1', rel: f.frames.attack[1] });
    expect(resolveEnemyFrame(f, pose('cast', 0), false)).toMatchObject({ resolvedClip: 'cast', rel: f.frames.cast[0], fallback: false });
    expect(resolveEnemyFrame(f, pose('hurt', 0), false)).toMatchObject({ resolvedClip: 'hurt', rel: f.frames.hurt[0] });
    expect(resolveEnemyFrame(f, pose('die', 99, true), false)).toMatchObject({ resolvedClip: 'die', rel: f.frames.die[0] });
    expect(resolveEnemyFrame(f, pose('block', 0), false)).toMatchObject({ resolvedClip: 'attack', fallback: true });

    // Family with an empty special-cast cell falls back to attack art (never the empty cell).
    const mite = enemyFamilyArt('ruin-mite')!;
    const fallbackCast = resolveEnemyFrame(mite, pose('cast', 2), false);
    expect(fallbackCast).toMatchObject({ requestedClip: 'cast', resolvedClip: 'attack', fallback: true, rel: mite.frames.attack[1] });
    expect(fallbackCast.rel).not.toContain('special-cast');

    const atlas = fakeAtlas(f);
    const sprite = new EnemyAnimSprite(atlas);
    expect(sprite.inspect()).toMatchObject({ kind: 'paket6-enemy', unit: 'briar-hound', frameRel: f.frames.stand });
    const baseScale = sprite.inspect().baseScale;
    sprite.update(1, true, 0, pose('walk', 1), 0, false);
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'walk', frameRel: f.frames.walk[1], facing: 1 });
    sprite.update(2, true, 8, pose('walk', 2), 0, false);
    expect(sprite.inspect()).toMatchObject({ frameRel: f.frames.walk[2], facing: -1 });
    expect(sprite.sprite.scale.x).toBe(-1);
    sprite.update(3, false, 8, pose('attack', 2), 0, false);
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'attack', frameRel: f.frames.attack[1], facing: -1 });
    expect(sprite.inspect().baseScale).toBe(baseScale);
    sprite.update(4, false, 0, pose('die', 99, true), 0, false);
    expect(sprite.inspect()).toMatchObject({ resolvedClip: 'die', frameRel: f.frames.die[0], facing: 1 });
    // Stone status tint is applied to the sprite, not the container.
    sprite.update(5, false, 0, pose('hurt', 0), 0, true);
    expect(sprite.inspect().color).toBe(0x8a8a8a);
    sprite.update(6, false, 0, pose('stand', 0), 0, false);
    sprite.update(7, false, 0, pose('hurt', 0), 0xff7722, false);
    expect(sprite.inspect()).toMatchObject({ color: 0xff7722, flash: true });
    sprite.destroy({ children: true });
    atlas.destroy();
  });
});
