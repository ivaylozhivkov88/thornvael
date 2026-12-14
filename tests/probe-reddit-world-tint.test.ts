import { describe, expect, it } from 'vitest';
import { enemyTint, enemyTintColor, multiplyTint } from '../src/enemy-palette';
import {
  createProbeWorldTint,
  HERO_CLASS_TINTS,
  MERC_TINT,
  ProbeWorldTint,
  tintedLayers,
  worldTintDiagnostics,
  worldTintFor,
} from '../src/probe-world-tint';
import type { Sim } from '../src/sim/sim';

function fakeSim(): Sim {
  const count = 6;
  const sim = {
    hero: { id: 0, cls: 0 },
    script: { def: { dormant: [1], vip: [] } },
    count,
    team: [0, 0, 0, 1, 1, 1],
    hidden: [false, false, false, false, false, false],
    cb: {
      hp: [100, 80, 60, 40, 40, 40],
      kind: [0, 1, 2, 5, 6, 7],
      family: ['', '', '', 'briar-hound', 'fallen-shaman', 'mystery-blob'],
    },
  };
  return sim as unknown as Sim;
}

describe('reddit probe world tint (step 3b): off is a no-op', () => {
  it('returns no tint for any role and creates no tint tracker', () => {
    expect(worldTintFor({ role: 'hero', cls: 0 })).toBeNull();
    expect(worldTintFor({ role: 'merc', cls: 1 })).toBeNull();
    expect(worldTintFor({ role: 'enemy', unitId: 'briar-hound' })).toBeNull();
    expect(createProbeWorldTint(false)).toBeNull();
    expect(worldTintDiagnostics()).toBeNull();
    expect(enemyTintColor('briar-hound')).toBe(0xffffff);
  });

  it('multiplyTint with white leaves the base colour byte for byte', () => {
    for (const c of [0x000000, 0x1e40af, 0xb83b2a, 0xffffff, 0x57a37c]) {
      expect(multiplyTint(c, 0xffffff)).toBe(c);
    }
    expect(tintedLayers([0x1e40af, 0xffffff], null)).toEqual([0x1e40af, 0xffffff]);
  });
});

describe('reddit probe world tint: on', () => {
  it('gives the hero a tint per class, all distinct and non-white', () => {
    const tints = [0, 1, 2, 3].map((cls) => worldTintFor({ role: 'hero', cls }, true));
    expect(tints).toEqual([...HERO_CLASS_TINTS]);
    expect(new Set(tints).size).toBe(4);
    for (const t of tints) {
      expect(t).not.toBeNull();
      expect(t).not.toBe(0xffffff);
    }
    expect(worldTintFor({ role: 'hero', cls: 999 }, true)).toBe(HERO_CLASS_TINTS[3]);
    expect(worldTintFor({ role: 'hero' }, true)).toBe(HERO_CLASS_TINTS[0]);
  });

  it('gives mercenaries the ally tint and enemies their faction tint from enemyTint()', () => {
    expect(worldTintFor({ role: 'merc', cls: 1 }, true)).toBe(MERC_TINT);
    expect(MERC_TINT).not.toBe(0xffffff);
    expect(worldTintFor({ role: 'enemy', unitId: 'briar-hound' }, true)).toBe(enemyTint('briar-hound', true).tint);
    expect(worldTintFor({ role: 'enemy', unitId: 'flintback' }, true)).toBe(enemyTint('flintback', true).tint);
    expect(worldTintFor({ role: 'enemy', unitId: 'mystery-blob' }, true)).toBeNull();
    expect(worldTintFor({ role: 'enemy' }, true)).toBeNull();
    expect(worldTintFor({ role: 'none' }, true)).toBeNull();
  });

  it('multiplies channels toward the tint without clamping dark bases to black', () => {
    expect(multiplyTint(0xffffff, 0xffd2a6)).toBe(0xffd2a6);
    expect(multiplyTint(0x1e40af, 0xffffff)).toBe(0x1e40af);
    const mixed = multiplyTint(0x804020, 0xff8000);
    expect(mixed).toBe(0x802000);
    const layers = tintedLayers([0xffffff, 0x1e40af], MERC_TINT);
    expect(layers).toEqual([MERC_TINT, multiplyTint(0x1e40af, MERC_TINT)]);
    expect(layers[1]).not.toBe(0x1e40af);
  });
});

describe('ProbeWorldTint classification on a live-shaped sim', () => {
  it('tints only hero, party merc and enemies, and never HUD/DOM', () => {
    const sim = fakeSim();
    const probe = new ProbeWorldTint(true);
    expect(worldTintDiagnostics()).toEqual([]);
    probe.begin(sim);

    // slot 0 hero, slot 1 party merc, slot 2 team-0 ambient ally (not party), 3/4/5 enemies
    expect(probe.tintFor(sim, 0, true, 'hero')).toBe(HERO_CLASS_TINTS[0]);
    expect(probe.tintFor(sim, 1, false, 'warrior')).toBe(MERC_TINT);
    expect(probe.tintFor(sim, 2, false, 'archer')).toBeNull();
    expect(probe.tintFor(sim, 3, false, 'briar-hound')).toBe(enemyTint('briar-hound', true).tint);
    expect(probe.tintFor(sim, 4, false, 'cinder-shaman')).toBe(enemyTint('fallen-shaman', true).tint);
    expect(probe.tintFor(sim, 5, false, 'mystery-blob')).toBeNull();

    const snap = probe.snapshot();
    expect(snap.map((s) => s.slot)).toEqual([0, 1, 3, 4]);
    expect(snap.map((s) => s.role)).toEqual(['hero', 'merc', 'enemy', 'enemy']);
    expect(probe.count).toBe(4);

    // Next frame starts clean.
    probe.begin(sim);
    expect(probe.snapshot()).toEqual([]);
    probe.dispose();
    expect(worldTintDiagnostics()).toBeNull();
  });

  it('works before begin() (renderer creates sprites during init)', () => {
    const sim = fakeSim();
    const probe = new ProbeWorldTint(true);
    expect(probe.tintFor(sim, 0, true, 'hero')).toBe(HERO_CLASS_TINTS[0]);
    expect(probe.tintFor(sim, 1, false, undefined)).toBe(MERC_TINT);
    expect(probe.tintFor(sim, 3, false, 'briar-hound')).toBe(enemyTint('briar-hound', true).tint);
    probe.dispose();
  });
});
