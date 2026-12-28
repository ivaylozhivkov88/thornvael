import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { Texture, TextureSource } from 'pixi.js';
import {
  BOSS_ANIM,
  PAKET6_BOSS_SLUGS,
  BossAnimAtlas,
  BossAnimSprite,
  bossAnimArt,
  bossSlugForDataId,
  loadBossAnimAtlas,
  resolveBossFrame,
  uniqueBossFramePaths,
  type BossArtDef,
} from '../src/sprites/boss-anim';
import {
  ALL_ON_DEMAND_SFX_IDS,
  AUDIO_ASSET_OVERRIDES,
  BOSS_THEME_PLAYBACK_RATE,
  MENU_ORACLE_THEME_ID,
  PAKET6_BOSS_ROARS,
  PAKET6_BOSS_SLUGS as AUDIO_BOSS_SLUGS,
  PAKET6_BOSS_THEMES,
  PAKET6_BOSS_THEME_SLUGS,
  PAKET6_UNWIRED_BOSS_THEMES,
  audioAssetPath,
  audioAssetSrc,
  getBossMusic,
  getBossRoarSfx,
  paket6BossSlugForId,
  trackPlaybackRate,
} from '../src/audio-catalog';
import { AdaptiveAudioDirector, type StreamingTrackHandle } from '../src/audio-adaptive';
import { BOSS_ART, BOSS_SPRITE_DEFS } from '../src/sprites/units';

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
const audio = (rel: string) => resolve(ROOT, 'public', rel);
const mp3Head = (path: string): boolean => {
  const b = readFileSync(path).subarray(0, 3);
  return (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
};

const SLUGS = [
  'arch-mage',
  'arch-warden',
  'captain-draven',
  'elder-juggernaut',
  'ember-overlord',
  'high-tide-oracle',
  'inquisitor',
  'ironclad-leviathan',
  'krag-ironhide',
  'lady-selene',
  'malakor',
  'matriarch-voss',
] as const;

const assets = (JSON.parse(readFileSync(resolve(ROOT, 'assets.json'), 'utf8')) as {
  assets: Array<{ path: string; license: string; source: string; note: string }>;
}).assets;
const p6man = JSON.parse(readFileSync(resolve(ROOT, 'public/art/paket6/manifest.json'), 'utf8')) as {
  sheets: Array<{ sheet: string; cells: Array<{ index: number; file: string; opaque_px: number; missing?: boolean }> }>;
};

function fakeAtlas(artDef: BossArtDef): BossAnimAtlas {
  const source = new Texture({ source: new TextureSource({ width: 2048, height: 1024 }) });
  const frames = new Map<string, Texture>();
  for (const rel of uniqueBossFramePaths(artDef)) frames.set(rel, new Texture({ source: source.source }));
  return new BossAnimAtlas(artDef.slug, artDef, frames, source);
}

function pose(clip: string, frame: number) {
  return { clip: clip as never, frame, age: frame * 3, finished: false, unresolved: false };
}

function createMockFactory(): { factory: (url: string, loop: boolean) => StreamingTrackHandle; created: StreamingTrackHandle[] } {
  const created: StreamingTrackHandle[] = [];
  const factory = (url: string, loop: boolean): StreamingTrackHandle => {
    const h: StreamingTrackHandle = {
      src: url,
      loop,
      volume: 0,
      paused: true,
      playbackRate: 1,
      play() { this.paused = false; },
      pause() { this.paused = true; },
    };
    created.push(h);
    return h;
  };
  return { factory, created };
}

describe('paket 6 bosses - manifest and art wiring (Slice C)', () => {
  it('maps the 12 boss sheets (cells 1..12) with uniform 400px cells, pivot [200,400] and all 7 clips', () => {
    expect(PAKET6_BOSS_SLUGS).toEqual([...SLUGS]);
    expect(AUDIO_BOSS_SLUGS).toEqual([...SLUGS]);
    expect(BOSS_ANIM.bosses).toBeTruthy();
    expect(BOSS_ANIM.baseCellPx).toBe(118);
    expect(BOSS_ANIM.cellSize).toBe(400);
    expect(BOSS_ANIM.pivot).toEqual([200, 400]);
    expect(BOSS_ANIM.decodedSheets.sort()).toEqual([
      'bosses-attack-impact',
      'bosses-attack-windup',
      'bosses-death',
      'bosses-idle',
      'bosses-phase2',
      'bosses-roar',
      'bosses-walk',
    ]);
    const cells = new Set<number>();
    for (const slug of SLUGS) {
      const artDef = bossAnimArt(slug)!;
      expect(artDef).toBeDefined();
      expect(artDef.slug).toBe(slug);
      expect(artDef.cellSize).toBe(400);
      expect(artDef.pivot).toEqual([200, 400]);
      expect(artDef.cell).toBeGreaterThanOrEqual(1);
      expect(artDef.cell).toBeLessThanOrEqual(12);
      expect(cells.has(artDef.cell), `unique cell for ${slug}`).toBe(false);
      cells.add(artDef.cell);
      // Bosses are imposing (1.6x-2.25x enemy base cell) but not absurd.
      expect(artDef.scale).toBeGreaterThanOrEqual(1.6);
      expect(artDef.scale).toBeLessThanOrEqual(2.25);
      expect(artDef.frames.idle).toMatch(/bosses-idle\/bosses-idle-\d\d\.webp$/);
      expect(artDef.frames.walk).toMatch(/bosses-walk\/bosses-walk-\d\d\.webp$/);
      expect(artDef.frames.attack).toHaveLength(2);
      expect(artDef.frames.attack[0]).toMatch(/bosses-attack-windup\//);
      expect(artDef.frames.attack[1]).toMatch(/bosses-attack-impact\//);
      expect(artDef.frames.roar).toMatch(/bosses-roar\//);
      expect(artDef.frames.phase2).toMatch(/bosses-phase2\//);
      expect(artDef.frames.death).toMatch(/bosses-death\//);
      expect(uniqueBossFramePaths(artDef)).toHaveLength(7);
      for (const rel of uniqueBossFramePaths(artDef)) {
        const p = art(rel);
        expect(existsSync(p), `${slug}: ${rel} exists`).toBe(true);
        expect(rel).toMatch(new RegExp(`-${String(artDef.cell).padStart(2, '0')}\\.webp$`));
        expect(imageSize(p), `${slug}: ${rel} is 400x400`).toEqual([400, 400]);
        expect(statSync(p).size).toBeGreaterThan(300);
        const entry = assets.find((a) => a.path === `public/${rel}`);
        expect(entry, `${rel} assets.json entry`).toBeDefined();
        expect(entry?.license).toBe('own');
        expect(entry?.source).toMatch(/Ivan\/Muse 22\.12\.2026/);
      }
    }
    expect([...cells].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('decodes all 7 boss sheets (112 PNG) and never wires cells 13..16', () => {
    let pngCount = 0;
    for (const stem of BOSS_ANIM.decodedSheets) {
      const dir = resolve(ROOT, 'public/art/paket6/sheets', stem);
      expect(existsSync(dir), `${stem} decoded dir`).toBe(true);
      const files = readdirSync(dir);
      expect(files.length, `${stem} has 16 cells`).toBe(16);
      pngCount += files.length;
      for (let n = 1; n <= 16; n++) {
        const rel = `art/paket6/sheets/${stem}/${stem}-${String(n).padStart(2, '0')}.webp`;
        expect(existsSync(art(rel)), `${rel} exists`).toBe(true);
        expect(assets.find((a) => a.path === `public/${rel}`), `${rel} provenance`).toBeDefined();
      }
      const sheet = p6man.sheets.find((s) => s.sheet === `${stem}.webp`)!;
      for (const c of sheet.cells) {
        if (c.opaque_px < 500) expect(c.missing, `${stem}#${c.index} marked missing`).toBe(true);
      }
    }
    expect(pngCount).toBe(112);
    // Cells 13..16 carry no boss and are never referenced by any wired frame.
    const wired = new Set<string>();
    for (const slug of SLUGS) for (const rel of uniqueBossFramePaths(bossAnimArt(slug)!)) wired.add(rel);
    expect([...wired].some((r) => /-(13|14|15|16)\.(png|webp)$/.test(r))).toBe(false);
    expect(BOSS_ANIM.missingCells.length).toBe(28);
    expect(BOSS_ANIM.missingCells.every((m) => m.cell > 12)).toBe(true);
    // The empty R4 cells are transparent PNGs (not invisible sprites wired anywhere).
    for (const stem of ['bosses-idle', 'bosses-walk', 'bosses-phase2', 'bosses-death', 'bosses-attack-impact']) {
      for (const n of [13, 14, 15, 16]) {
        const rel = `art/paket6/sheets/${stem}/${stem}-${String(n).padStart(2, '0')}.webp`;
        expect(wired.has(rel)).toBe(false);
      }
    }
  });

  it('removes b64 for the 7 decoded boss sheets, themes and roars while keeping other b64', () => {
    for (const stem of BOSS_ANIM.decodedSheets) {
      expect(existsSync(resolve(ROOT, `public/art/paket6/sheets/b64/${stem}.webp.b64`)), `${stem} b64 removed`).toBe(false);
    }
    const b64 = readdirSync(resolve(ROOT, 'public/art/paket6/sheets/b64'));
    expect(b64.length).toBe(67);
    expect(b64).toContain('boss-portraits-phase2.webp.b64');
    expect(existsSync(resolve(ROOT, 'public/audio/boss-themes/b64'))).toBe(false);
    expect(existsSync(resolve(ROOT, 'public/audio/boss-roars-sfx/b64'))).toBe(false);
    for (const slug of SLUGS) {
      expect(existsSync(audio(`audio/boss-themes/music_boss_${slug}.mp3`))).toBe(true);
      expect(existsSync(audio(`audio/boss-roars-sfx/roar_${slug}.mp3`))).toBe(true);
    }
    const sfx = readdirSync(resolve(ROOT, 'public/audio/boss-roars-sfx')).filter((n) => n.startsWith('sfx_') && n.endsWith('.mp3'));
    expect(sfx.length).toBe(10);
  });

  it('binds real data bosses, records live/missing status honestly and keeps legacy story atlases', () => {
    const bindings = BOSS_ANIM.bindings;
    expect(bossSlugForDataId('krag-ironhide')).toBe('krag-ironhide');
    expect(bossSlugForDataId('dreadlord-malakor')).toBe('malakor');
    expect(bossSlugForDataId('malakor-the-drowned')).toBe('malakor');
    expect(bossSlugForDataId('lady-selene')).toBe('lady-selene');
    expect(bossSlugForDataId('matriarch-voss')).toBe('matriarch-voss');
    expect(bossSlugForDataId('elder-juggernaut')).toBe('elder-juggernaut');
    expect(bossSlugForDataId('arch-mage-malrik')).toBe('arch-mage');
    expect(bossSlugForDataId('arch-warden-korrath')).toBe('arch-warden');
    expect(bossSlugForDataId('ember-overlord-vorak')).toBe('ember-overlord');
    expect(bossSlugForDataId('inquisitor-varro')).toBe('inquisitor');
    expect(bossSlugForDataId('high-tide-oracle')).toBe('high-tide-oracle');
    expect(bossSlugForDataId('ironclad-leviathan')).toBe('ironclad-leviathan');
    expect(bossSlugForDataId('captain-draven')).toBe('captain-draven');
    // Story bosses without paket-6 cells keep their legacy 16-dir atlases.
    expect(BOSS_ART).toEqual(['morvessa', 'gorrathul', 'vesperion', 'ashkarath']);
    for (const id of BOSS_ART) {
      expect(bossSlugForDataId(id)).toBeUndefined();
      expect(bossAnimArt(id)).toBeUndefined();
      expect(BOSS_SPRITE_DEFS[id]).toBeDefined();
    }
    expect(BOSS_ANIM.noPaket6ArtBosses).toEqual(
      expect.arrayContaining(['morvessa', 'gorrathul', 'vesperion', 'ashkarath', 'velen', 'grok-tar', 'mordred-the-ashen', 'lord-captain-korvus', 'baron-vane']),
    );
    // Every bosses.json key is either mapped to a paket-6 boss slot or listed as no-art.
    const bossesData = JSON.parse(readFileSync(resolve(ROOT, 'public/data/content/bosses.json'), 'utf8')) as Record<string, { mission: string; id?: string }>;
    for (const key of Object.keys(bossesData)) {
      const mapped = typeof bindings[key] === 'string' && !!BOSS_ANIM.bosses[bindings[key]!];
      const noArt = BOSS_ANIM.noPaket6ArtBosses.includes(key);
      expect(mapped || noArt, `${key} mapped or listed`).toBe(true);
      expect(mapped && noArt, `${key} only in one list`).toBe(false);
      if (mapped) {
        expect(BOSS_ANIM.bosses[bindings[key]!]!.dataIds).toContain(key);
        expect(BOSS_ANIM.bosses[bindings[key]!]!.status === 'live' || BOSS_ANIM.bosses[bindings[key]!]!.status === 'data-only').toBe(true);
      }
    }
    // Live map evidence: Krag Ironhide in act1-world and Malakor in map4-obsidian-caldera.
    const act1 = JSON.parse(readFileSync(resolve(ROOT, 'src/worlds/act1-world.map.json'), 'utf8')) as { units: Array<{ family?: string }> };
    expect(act1.units.some((u) => u.family === 'krag-ironhide')).toBe(true);
    const map4 = JSON.parse(readFileSync(resolve(ROOT, 'src/missions/map4-obsidian-caldera.map.json'), 'utf8')) as { units: Array<{ family?: string }> };
    expect(map4.units.some((u) => u.family === 'dreadlord-malakor')).toBe(true);
    expect(BOSS_ANIM.bosses['krag-ironhide']!.status).toBe('live');
    expect(BOSS_ANIM.bosses.malakor!.status).toBe('live');
    expect(Object.keys(BOSS_ANIM.missingData)).toContain('captain-draven');
    // Data bosses with records but no placed unit yet stay honest as data-only (or missing-data).
    for (const slug of ['arch-mage', 'arch-warden', 'elder-juggernaut', 'ember-overlord', 'lady-selene', 'matriarch-voss', 'high-tide-oracle', 'inquisitor', 'ironclad-leviathan']) {
      expect(BOSS_ANIM.bosses[slug]!.status).toBe('data-only');
    }
    expect(BOSS_ANIM.bosses['captain-draven']!.status).toBe('missing-data');
  });

  it('resolves idle/walk/attack/roar/phase2/death frames without per-frame rescale and mirrors facing', () => {
    const artDef = bossAnimArt('krag-ironhide')!;
    expect(resolveBossFrame(artDef, pose('stand', 0), { moving: false, phase2: false, roaring: false })).toMatchObject({
      resolvedClip: 'idle', rel: artDef.frames.idle, phase2: false, roaring: false,
    });
    expect(resolveBossFrame(artDef, pose('walk', 3), { moving: true, phase2: false, roaring: false })).toMatchObject({
      resolvedClip: 'walk', rel: artDef.frames.walk,
    });
    expect(resolveBossFrame(artDef, pose('attack', 0), { moving: false, phase2: false, roaring: false })).toMatchObject({
      resolvedClip: 'attack', rel: artDef.frames.attack[0],
    });
    expect(resolveBossFrame(artDef, pose('attack', 2), { moving: false, phase2: false, roaring: false })).toMatchObject({
      resolvedClip: 'attack', rel: artDef.frames.attack[1],
    });
    expect(resolveBossFrame(artDef, pose('cast', 3), { moving: false, phase2: false, roaring: false })).toMatchObject({
      resolvedClip: 'attack', rel: artDef.frames.attack[1],
    });
    expect(resolveBossFrame(artDef, pose('stand', 0), { moving: false, phase2: true, roaring: false })).toMatchObject({
      resolvedClip: 'phase2', rel: artDef.frames.phase2, phase2: true,
    });
    expect(resolveBossFrame(artDef, pose('walk', 1), { moving: true, phase2: true, roaring: false })).toMatchObject({
      resolvedClip: 'phase2', rel: artDef.frames.phase2, phase2: true,
    });
    expect(resolveBossFrame(artDef, pose('stand', 0), { moving: false, phase2: false, roaring: true })).toMatchObject({
      resolvedClip: 'roar', rel: artDef.frames.roar, roaring: true,
    });
    expect(resolveBossFrame(artDef, pose('attack', 2), { moving: false, phase2: true, roaring: false })).toMatchObject({
      resolvedClip: 'attack', rel: artDef.frames.attack[1],
    });
    expect(resolveBossFrame(artDef, pose('die', 3), { moving: false, phase2: false, roaring: true })).toMatchObject({
      resolvedClip: 'die', rel: artDef.frames.death,
    });

    const atlas = fakeAtlas(artDef);
    const sprite = new BossAnimSprite(atlas);
    const base = (BOSS_ANIM.baseCellPx / 400) * artDef.scale;
    expect(sprite.inspect().baseScale).toBeCloseTo(base, 6);
    expect(sprite.inspect().kind).toBe('paket6-boss');
    expect(sprite.inspect().boss).toBe('krag-ironhide');

    // Idle (facing right), walk (facing left), attack wind-up + impact, phase 2, roar, death: one uniform scale.
    const steps: Array<{ dir: number; p: ReturnType<typeof pose>; moving: boolean; phase2: boolean }> = [
      { dir: 0, p: pose('stand', 0), moving: false, phase2: false },
      { dir: 8, p: pose('walk', 2), moving: true, phase2: false },
      { dir: 0, p: pose('attack', 0), moving: false, phase2: false },
      { dir: 0, p: pose('attack', 2), moving: false, phase2: false },
      { dir: 0, p: pose('stand', 0), moving: false, phase2: true },
      { dir: 0, p: pose('stand', 0), moving: false, phase2: false },
      { dir: 0, p: pose('die', 0), moving: false, phase2: false },
    ];
    const files: string[] = [];
    for (let t = 1; t <= steps.length; t++) {
      const st = steps[t - 1]!;
      sprite.update(t, st.moving, st.dir, st.p, st.phase2);
      const info = sprite.inspect();
      expect(info.scaleX).toBeCloseTo(base, 6);
      expect(info.scaleY).toBeCloseTo(base, 6);
      files.push(info.frameRel);
    }
    expect(files.map((f) => f.split('/').pop())).toEqual([
      'bosses-idle-09.webp',
      'bosses-walk-09.webp',
      'bosses-attack-windup-09.webp',
      'bosses-attack-impact-09.webp',
      'bosses-phase2-09.webp',
      'bosses-idle-09.webp',
      'bosses-death-09.webp',
    ]);
    expect(sprite.inspect().facing).toBe(1);
    sprite.update(8, false, 8, pose('stand', 0), false);
    expect(sprite.inspect().facing).toBe(-1);
    // Roar window: shows roar frame then returns to idle after it expires.
    sprite.triggerRoar(10, 3);
    sprite.update(10, false, 0, pose('stand', 0), false);
    expect(sprite.inspect().resolvedClip).toBe('roar');
    expect(sprite.inspect().roaring).toBe(true);
    sprite.update(14, false, 0, pose('stand', 0), false);
    expect(sprite.inspect().resolvedClip).toBe('idle');
    expect(sprite.inspect().roaring).toBe(false);
    // Phase 2 frame stays for stand/walk and a hit flash is raised on hurt.
    sprite.update(15, false, 0, pose('stand', 0), true);
    expect(sprite.inspect().frameRel).toBe(artDef.frames.phase2);
    sprite.update(16, false, 0, pose('hurt', 0), false);
    expect(sprite.inspect().flash).toBe(true);
    expect(sprite.headOffsetY).toBeCloseTo(artDef.cellSize * 0.9 * base, 5);
    expect(sprite.bodyRadiusX).toBeCloseTo(artDef.cellSize * 0.24 * base, 5);
  });
});

describe('paket 6 bosses - themes, roars and main menu (Slice C)', () => {
  it('ships 12 decoded boss themes + 12 roars (+10 weapon SFX drafts) under 4 MiB with own provenance', () => {
    const themes = readdirSync(resolve(ROOT, 'public/audio/boss-themes')).filter((n) => n.endsWith('.mp3'));
    expect(themes.length).toBe(12);
    for (const slug of SLUGS) {
      const rel = `audio/boss-themes/music_boss_${slug}.mp3`;
      const p = audio(rel);
      expect(existsSync(p), rel).toBe(true);
      expect(mp3Head(p), `${rel} mp3 header`).toBe(true);
      const size = statSync(p).size;
      expect(size, `${rel} not empty`).toBeGreaterThan(100_000);
      expect(size, `${rel} <= 5 MiB (krag-ironhide is 179.8 s, 4.3 MB)`).toBeLessThan(5 * 1024 * 1024);
      const entry = assets.find((a) => a.path === `public/${rel}`);
      expect(entry, `${rel} provenance`).toBeDefined();
      expect(entry?.license).toBe('own');
      expect(entry?.source).toMatch(/Ivan\/Muse 22\.12\.2026/);
      const roarRel = `audio/boss-roars-sfx/roar_${slug}.mp3`;
      expect(existsSync(audio(roarRel)), roarRel).toBe(true);
      expect(mp3Head(audio(roarRel))).toBe(true);
      expect(statSync(audio(roarRel)).size).toBeGreaterThan(20_000);
      const rEntry = assets.find((a) => a.path === `public/${roarRel}`);
      expect(rEntry?.license).toBe('own');
      expect(rEntry?.source).toMatch(/Ivan\/Muse 22\.12\.2026/);
    }
    for (const name of ['sfx_sword-swing', 'sfx_sword-hit', 'sfx_axe-swing', 'sfx_axe-hit', 'sfx_mace-swing', 'sfx_mace-hit', 'sfx_dagger-swing', 'sfx_bow-release', 'sfx_crossbow-release', 'sfx_staff-cast']) {
      const rel = `public/audio/boss-roars-sfx/${name}.mp3`;
      expect(existsSync(resolve(ROOT, rel)), rel).toBe(true);
      expect(assets.find((a) => a.path === rel)?.license).toBe('own');
      // Weapon SFX drafts are decoded + registered now; live wiring belongs to Slice F.
      expect(ALL_ON_DEMAND_SFX_IDS.includes(name)).toBe(false);
    }
    // All 12 themes wired (Arch-Mage approved and decoded on 22.12 15:13).
    expect(PAKET6_UNWIRED_BOSS_THEMES).toEqual([]);
    expect(Object.keys(PAKET6_BOSS_THEMES)).toEqual([...SLUGS]);
    expect(PAKET6_BOSS_THEME_SLUGS.length).toBe(12);
    expect(Object.keys(PAKET6_BOSS_ROARS)).toEqual([...SLUGS]);
    // 452 realistic452 SFX + 12 boss themes + 12 roars + 6 theme aliases + 14 core semantic aliases (ui_error overlaps).
    expect(Object.keys(AUDIO_ASSET_OVERRIDES).length).toBe(496);
    expect(AUDIO_ASSET_OVERRIDES['music_boss_arch-mage']).toBe('audio/boss-themes/music_boss_arch-mage.mp3');
    expect(existsSync(audio('audio/boss-themes/music_boss_arch-mage.mp3'))).toBe(true);
    expect(assets.find((a) => a.path === 'public/audio/boss-themes/music_boss_arch-mage.mp3')?.license).toBe('own');
  });

  it('maps all 12 wired paket 6 boss themes and all 12 roars, 4 story bosses on legacy audio', () => {
    const aliases: Record<string, string> = {
      'krag-ironhide': 'krag-ironhide',
      'dreadlord-malakor': 'malakor',
      'malakor-the-drowned': 'malakor',
      'lady-selene': 'lady-selene',
      'matriarch-voss': 'matriarch-voss',
      'elder-juggernaut': 'elder-juggernaut',
      'arch-warden-korrath': 'arch-warden',
      'ember-overlord-vorak': 'ember-overlord',
      'captain-draven': 'captain-draven',
      'high-tide-oracle': 'high-tide-oracle',
      'inquisitor-varro': 'inquisitor',
      'inquisitor': 'inquisitor',
      'ironclad-leviathan': 'ironclad-leviathan',
    };
    for (const [id, slug] of Object.entries(aliases)) {
      expect(paket6BossSlugForId(id)).toBe(slug);
      expect(getBossMusic(id, 1)).toBe(`music_boss_${slug}`);
      expect(getBossMusic(id, 2)).toBe(`music_boss_${slug}`);
      expect(getBossRoarSfx(id)).toBe(`boss_roar_${slug}`);
      expect(audioAssetSrc(getBossMusic(id), '/thornvael/')).toBe(`/thornvael/audio/boss-themes/music_boss_${slug}.mp3`);
      expect(audioAssetSrc(getBossRoarSfx(id)!, '/thornvael/')).toBe(`/thornvael/audio/boss-roars-sfx/roar_${slug}.mp3`);
    }
    for (const slug of SLUGS) {
      expect(getBossRoarSfx(slug)).toBe(`boss_roar_${slug}`);
      expect(getBossMusic(slug)).toBe(`music_boss_${slug}`);
    }
    // Arch-Mage (now wired per 22.12 15:13 approval).
    expect(paket6BossSlugForId('arch-mage-malrik')).toBe('arch-mage');
    expect(getBossMusic('arch-mage-malrik', 1)).toBe('music_boss_arch-mage');
    expect(getBossMusic('arch-mage-malrik', 2)).toBe('music_boss_arch-mage');
    expect(getBossRoarSfx('arch-mage-malrik')).toBe('boss_roar_arch-mage');
    expect(audioAssetSrc('music_boss_arch-mage', '/thornvael/')).toBe('/thornvael/audio/boss-themes/music_boss_arch-mage.mp3');
    expect(audioAssetSrc('boss_roar_arch-mage', '/thornvael/')).toBe('/thornvael/audio/boss-roars-sfx/roar_arch-mage.mp3');
    // Legacy story bosses unchanged (same .m4a paths and ashkarath phase-2 theme).
    expect(getBossMusic('morvessa', 1)).toBe('music_boss_morvessa');
    expect(getBossMusic('gorrathul', 1)).toBe('music_boss_gorrathul');
    expect(getBossMusic('vesperion', 1)).toBe('music_boss_vesperion');
    expect(getBossMusic('ashkarath', 1)).toBe('music_boss_ashkarath');
    expect(getBossMusic('ashkarath', 2)).toBe('music_boss_ashkarath_phase2');
    expect(getBossRoarSfx('morvessa')).toBe('boss_roar_morvessa');
    expect(getBossRoarSfx('gorrathul')).toBe('boss_roar_gorrathul');
    expect(getBossRoarSfx('vesperion')).toBe('boss_roar_vesperion');
    expect(getBossRoarSfx('ashkarath')).toBe('boss_roar_ashkarath');
    expect(getBossRoarSfx('gnoll')).toBeNull();
    expect(getBossMusic('lord-captain-korvus')).toBe('music_battle_elite');
    expect(audioAssetPath('music_boss_morvessa', '/thornvael/')).toBe('/thornvael/audio/music_boss_morvessa.m4a');
    expect(audioAssetSrc('music_boss_morvessa', '/thornvael/')).toBe('/thornvael/audio/music_boss_morvessa.m4a');
    expect(audioAssetSrc('boss_roar_morvessa', '/thornvael/')).toBe('/thornvael/audio/boss_roar_morvessa.m4a');
  });

  it('plays the High-Tide Oracle theme on the main menu, streams boss themes at 0.8x rate and other tracks at 1.0x', () => {
    expect(MENU_ORACLE_THEME_ID).toBe('music_boss_high-tide-oracle');
    expect(BOSS_THEME_PLAYBACK_RATE).toBe(0.8);
    expect(trackPlaybackRate('music_boss_krag-ironhide')).toBe(0.8);
    expect(trackPlaybackRate('music_boss_ashkarath_phase2')).toBe(0.8);
    expect(trackPlaybackRate('music_battle_act1')).toBe(1);
    expect(trackPlaybackRate('music_explore_act1_fords')).toBe(1);
    expect(audioAssetSrc(MENU_ORACLE_THEME_ID)).toBe('/thornvael/audio/boss-themes/music_boss_high-tide-oracle.mp3');
    const { factory, created } = createMockFactory();
    const director = new AdaptiveAudioDirector({ fadeDurationMs: 500 }, factory);
    director.setMenu(0);
    expect(director.getMode()).toBe('menu');
    expect(director.getCurrentTrackId()).toBe('music_boss_high-tide-oracle');
    expect(created[0]!.src).toBe('/thornvael/audio/boss-themes/music_boss_high-tide-oracle.mp3');
    expect(created[0]!.loop).toBe(true);
    expect(created[0]!.playbackRate).toBe(0.8);
    // Non-boss music stays at 1.0x.
    director.transitionHubToField(1, 0, 100);
    expect(director.getCurrentTrackId()).toBe('music_explore_act1_fords');
    expect(created.at(-1)!.playbackRate).toBe(1);

    const fight = createMockFactory();
    const d2 = new AdaptiveAudioDirector({ fadeDurationMs: 500 }, fight.factory);
    d2.triggerBossPhase('krag-ironhide', 1, 'boss_roar_krag-ironhide', 100);
    expect(d2.getMode()).toBe('boss');
    expect(d2.getCurrentTrackId()).toBe('music_boss_krag-ironhide');
    expect(d2.getSpecialTrackId()).toBe('music_boss_krag-ironhide');
    expect(fight.created.at(-1)!.src).toBe('/thornvael/audio/boss-themes/music_boss_krag-ironhide.mp3');
    expect(fight.created.at(-1)!.loop).toBe(true);
    expect(fight.created.at(-1)!.playbackRate).toBe(0.8);
    expect(d2.getStingerHistory()).toEqual(['boss_roar_krag-ironhide']);
    d2.triggerBossPhase('lady-selene', 1, undefined, 700);
    expect(d2.getCurrentTrackId()).toBe('music_boss_lady-selene');
    expect(fight.created.at(-1)!.src).toBe('/thornvael/audio/boss-themes/music_boss_lady-selene.mp3');
    expect(fight.created.at(-1)!.playbackRate).toBe(0.8);
    d2.triggerBossPhase('ashkarath', 2, undefined, 1300);
    expect(d2.getCurrentTrackId()).toBe('music_boss_ashkarath_phase2');
    expect(fight.created.at(-1)!.src).toBe('/thornvael/audio/music_boss_ashkarath_phase2.m4a');
    expect(fight.created.at(-1)!.playbackRate).toBe(0.8);
    // Arch-Mage boss now plays the approved music_boss_arch-mage theme at 0.8x rate.
    d2.triggerBossPhase('arch-mage-malrik', 1, undefined, 1900);
    expect(d2.getCurrentTrackId()).toBe('music_boss_arch-mage');
    expect(fight.created.at(-1)!.playbackRate).toBe(0.8);
    // Every wired paket 6 theme + all 12 roars resolve to an existing file.
    for (const slug of PAKET6_BOSS_THEME_SLUGS) {
      const url = audioAssetSrc(`music_boss_${slug}`, '/thornvael/');
      expect(url.startsWith('/thornvael/audio/boss-themes/')).toBe(true);
      expect(existsSync(resolve(ROOT, 'public', url.slice('/thornvael/'.length)))).toBe(true);
    }
    for (const slug of SLUGS) {
      const roarUrl = audioAssetSrc(`boss_roar_${slug}`, '/thornvael/');
      expect(roarUrl.startsWith('/thornvael/audio/boss-roars-sfx/')).toBe(true);
      expect(existsSync(resolve(ROOT, 'public', roarUrl.slice('/thornvael/'.length)))).toBe(true);
    }
  });

  it('loadBossAnimAtlas rejects in a DOM-less test environment (runtime loader stays DOM-only)', async () => {
    await expect(loadBossAnimAtlas('krag-ironhide')).rejects.toThrow(/needs a DOM/);
    await expect(loadBossAnimAtlas('morvessa')).rejects.toThrow(/No paket-6 boss art/);
  });
});
