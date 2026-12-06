import { describe, expect, it } from 'vitest';
import { FxEngine } from '../src/fx';
import {
  SPELL_DECAL_LIFE_MS,
  SPELL_SCHOOL_PALETTES,
  SPELL_SILHOUETTES,
  getSpellSilhouette,
  resolveSpellSchool,
  type SpellSchool,
} from '../src/fx/spell-vfx';

const SCHOOLS: SpellSchool[] = ['fire', 'frost', 'arcane', 'shadow', 'holy', 'earth', 'air'];

function channels(color: number): [number, number, number] {
  return [(color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff];
}

function relativeLuminance(color: number): number {
  const [r, g, b] = channels(color).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe('RB-06 — school silhouettes', () => {
  it('keeps every core almost white and puts the colour in the halo', () => {
    for (const school of SCHOOLS) {
      const palette = SPELL_SCHOOL_PALETTES[school];
      const rgb = channels(palette.core);
      // Near-white: every channel is at or above 0xe2, so a frozen frame reads
      // as light first and school colour second (RITEBORN-SPEC §5).
      expect(Math.min(...rgb), `${school} core is too dark`).toBeGreaterThanOrEqual(0xe2);
      expect(relativeLuminance(palette.core), `${school} core luminance`).toBeGreaterThan(0.92);
      // The colour still lives in primary/glow/ring.
      expect(palette.primary).not.toBe(palette.core);
    }
  });

  it('keeps the existing primary colours untouched', () => {
    expect(SPELL_SCHOOL_PALETTES.fire.primary).toBe(0xff6a1a);
    expect(SPELL_SCHOOL_PALETTES.frost.primary).toBe(0x38d8ff);
    expect(SPELL_SCHOOL_PALETTES.arcane.primary).toBe(0xb858ff);
    expect(SPELL_SCHOOL_PALETTES.shadow.primary).toBe(0x28c868);
    expect(SPELL_SCHOOL_PALETTES.holy.primary).toBe(0xe8b838);
    expect(SPELL_SCHOOL_PALETTES.earth.primary).toBe(0xd4a43c);
    expect(SPELL_SCHOOL_PALETTES.air.primary).toBe(0x6ac8ff);
  });

  it('gives each school one distinct, readable shape', () => {
    const shapes = SCHOOLS.map((s) => getSpellSilhouette(s).shape);
    expect(new Set(shapes).size).toBe(SCHOOLS.length);
    expect(getSpellSilhouette('earth').shape).toBe('boneSpikes');
    expect(getSpellSilhouette('shadow').shape).toBe('echoRing');
    expect(getSpellSilhouette('arcane').shape).toBe('concentric');
    expect(getSpellSilhouette('frost').shape).toBe('iceNeedles');
    expect(getSpellSilhouette('fire').shape).toBe('emberRing');
    expect(getSpellSilhouette('holy').shape).toBe('lightColumn');
    expect(getSpellSilhouette('air').shape).toBe('windArc');
    for (const school of SCHOOLS) {
      const sil = SPELL_SILHOUETTES[school];
      expect(sil.radius).toBeGreaterThanOrEqual(40);
      expect(sil.height).toBeGreaterThan(0);
      expect(sil.detail).toBeGreaterThanOrEqual(2);
    }
  });

  it('lives long enough to read, and never longer than 1.6 s', () => {
    expect(SPELL_DECAL_LIFE_MS).toBeGreaterThanOrEqual(800);
    expect(SPELL_DECAL_LIFE_MS).toBeLessThanOrEqual(1600);

    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    for (const school of SCHOOLS) {
      const decal = engine.spellVfx.emitSpellSilhouette(10, 20, school, 52);
      expect(decal).not.toBeNull();
      expect(decal!.maxLifeMs).toBeLessThanOrEqual(1600);
      expect(decal!.maxLifeMs).toBeGreaterThanOrEqual(800);
    }
    engine.update(SPELL_DECAL_LIFE_MS + 1);
    expect(engine.spellVfx.groundDecals.activeCount).toBe(0);
  });

  it('maps numeric spell schools to the silhouette set', () => {
    expect(resolveSpellSchool(1)).toBe('fire');
    expect(resolveSpellSchool(2)).toBe('frost');
    expect(resolveSpellSchool(3)).toBe('air');
    expect(resolveSpellSchool(4)).toBe('earth');
    expect(resolveSpellSchool(5)).toBe('arcane');
  });

  it('emits a silhouette alongside every ground light burst', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    engine.spellVfx.emitGroundLightBurst(100, 120, 'earth', 52, 320);
    expect(engine.spellVfx.lightBursts.activeCount).toBe(1);
    expect(engine.spellVfx.groundDecals.activeCount).toBe(1);
    let shape = '';
    engine.spellVfx.groundDecals.forEachActive((d) => {
      shape = d.shape;
      expect(d.alpha).toBe(0);
    });
    expect(shape).toBe('boneSpikes');
  });

  it('never exceeds the simultaneous-effect cap', () => {
    for (const quality of ['high', 'low'] as const) {
      const engine = new FxEngine({ quality, reducedMotion: false });
      const cap = engine.getConfig().maxLightBursts;
      for (let i = 0; i < cap * 4; i++) {
        engine.spellVfx.emitGroundLightBurst(i, i, 'fire', 52, 300);
      }
      expect(engine.spellVfx.groundDecals.activeCount).toBeLessThanOrEqual(cap);
      expect(engine.spellVfx.lightBursts.activeCount).toBeLessThanOrEqual(cap);
      expect(engine.spellVfx.groundDecals.activeCount).toBe(cap);
      engine.update(SPELL_DECAL_LIFE_MS + 1);
      expect(engine.spellVfx.groundDecals.activeCount).toBe(0);
    }
  });

  it('keeps the silhouette on low quality and only trims decoration', () => {
    const high = new FxEngine({ quality: 'high', reducedMotion: false });
    const low = new FxEngine({ quality: 'low', reducedMotion: false });

    const highDecal = high.spellVfx.emitSpellSilhouette(0, 0, 'frost', 52)!;
    const lowDecal = low.spellVfx.emitSpellSilhouette(0, 0, 'frost', 52)!;

    expect(lowDecal.shape).toBe(highDecal.shape);
    expect(lowDecal.size).toBe(highDecal.size);
    expect(lowDecal.height).toBe(highDecal.height);
    expect(lowDecal.coreColor).toBe(highDecal.coreColor);
    expect(lowDecal.count).toBeLessThan(highDecal.count);
    expect(lowDecal.count).toBeGreaterThanOrEqual(3);
  });

  it('updates pooled decals in place with no new objects', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: false });
    const decal = engine.spellVfx.emitSpellSilhouette(5, 6, 'holy', 52)!;
    const keys = Object.keys(decal);

    engine.update(120);
    let first: unknown = null;
    engine.spellVfx.groundDecals.forEachActive((d) => {
      first = d;
    });
    expect(first).toBe(decal);
    expect(Object.keys(decal)).toEqual(keys);
    expect(decal.alpha).toBeGreaterThan(0);
    expect(decal.rise).toBeGreaterThan(0);
  });

  it('freezes motion but keeps the silhouette under reduced motion', () => {
    const engine = new FxEngine({ quality: 'high', reducedMotion: true });
    const decal = engine.spellVfx.emitSpellSilhouette(0, 0, 'air', 52)!;
    engine.update(300);
    expect(decal.spin).toBe(0);
    expect(decal.rise).toBe(1);
    expect(decal.pulse).toBe(1);
    expect(decal.alpha).toBeGreaterThan(0);
  });
});
