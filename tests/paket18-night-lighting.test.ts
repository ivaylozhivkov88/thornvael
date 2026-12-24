import { describe, expect, it, vi } from 'vitest';
import { createFxConfig } from '../src/fx/config';
import {
  ARTIFICIAL_LIGHT_INTENSITY,
  artificialLightIntensity,
  DEFAULT_LIGHT_COLORS,
  DynamicLightingSystem,
  MAX_LIGHTS_TOTAL,
  MAX_MOBILE_LIGHTS_HIGH,
  MAX_TRANSIENT_SPELL_LIGHTS,
  defaultLightIntensity,
  warmTintWeight,
} from '../src/fx/dynamic-lighting';
import { TILE, generateMap, type GameMap } from '../src/map';
import {
  CAMPFIRE_LIGHT_COLOR,
  CAMPFIRE_LIGHT_RADIUS,
  LightingPass,
  NIGHT_RGB,
  collectCampfireMarkers,
} from '../src/render/lighting-pass';
import { Kind } from '../src/sim/combat';
import {
  DAYLIGHT_MAX,
  DAYLIGHT_MIN,
  dayTimeOffset,
  heroLightIntensity,
  heroLightRadius,
  HERO_LIGHT_MIN_RADIUS,
} from '../src/sim/daynight';
import { Sim } from '../src/sim/sim';

function makeDl(reducedMotion = true): DynamicLightingSystem {
  return new DynamicLightingSystem(createFxConfig({ quality: 'high', reducedMotion }));
}

function makeHeroSim(dayOffset: number, map: GameMap = generateMap(7)): Sim {
  const sim = new Sim(map, 7, [0], { kinds: [Kind.Hero], combat: true, dayOffset });
  sim.place(0, 10, 10);
  return sim;
}

describe('Paket 18 claim 2 — hero light curve (020 §3.1/§3.3)', () => {
  it('hero radius is 120 px at full day (255) and 195 px at night (75), never below 96', () => {
    expect(heroLightRadius(DAYLIGHT_MAX)).toBe(120);
    expect(heroLightRadius(DAYLIGHT_MIN)).toBe(195);
    expect(heroLightRadius(0)).toBe(195); // clamped below night floor
    expect(heroLightRadius(300)).toBe(120);
    expect(HERO_LIGHT_MIN_RADIUS).toBe(96);
    for (let d = 0; d <= 255; d++) {
      const r = heroLightRadius(d);
      expect(Number.isFinite(r)).toBe(true);
      expect(r).toBeGreaterThanOrEqual(96);
      expect(r).toBeLessThanOrEqual(195);
    }
  });

  it('hero radius is smooth and monotonic non-increasing over daylight', () => {
    let prev = heroLightRadius(75);
    let maxStep = 0;
    for (let d = 76; d <= 255; d++) {
      const r = heroLightRadius(d);
      expect(r).toBeLessThanOrEqual(prev);
      maxStep = Math.max(maxStep, prev - r);
      prev = r;
    }
    // Smooth: no hard jump between adjacent daylight values (steepest key segment 240→245).
    expect(maxStep).toBeLessThanOrEqual(3);
    // Table anchors 020 §3.1.
    expect(heroLightRadius(175)).toBe(175);
    expect(heroLightRadius(200)).toBe(160);
    expect(heroLightRadius(240)).toBe(140);
  });

  it('hero intensity goes 0.40 (day 255) → 1.00 (night 75), smooth and monotonic', () => {
    expect(heroLightIntensity(255)).toBe(0.4);
    expect(heroLightIntensity(75)).toBe(1);
    expect(heroLightIntensity(175)).toBe(0.8);
    expect(heroLightIntensity(130)).toBe(0.9);
    let prev = heroLightIntensity(75);
    let maxStep = 0;
    for (let d = 76; d <= 255; d++) {
      const v = heroLightIntensity(d);
      expect(v).toBeLessThanOrEqual(prev);
      expect(v).toBeGreaterThanOrEqual(0.4);
      expect(v).toBeLessThanOrEqual(1);
      maxStep = Math.max(maxStep, prev - v);
      prev = v;
    }
    expect(maxStep).toBeLessThanOrEqual(0.021);
  });

  it('LightingPass feeds the hero radius/intensity from sim.daylight (day vs night)', () => {
    for (const [time, wantDaylight, wantRadius, wantIntensity] of [
      ['12', 255, 120, 0.4],
      ['19', 175, 175, 0.8],
      ['21', 75, 195, 1],
    ] as const) {
      const map = generateMap(7);
      const sim = makeHeroSim(dayTimeOffset(time), map);
      expect(sim.daylight).toBe(wantDaylight);
      const dl = makeDl();
      const pass = new LightingPass();
      pass.gatherDynamicLights(dl, sim, map, 'forest', { x0: 0, y0: 0, x1: 20, y1: 20 });
      const resolved = dl.resolveVisibleLights(0, 0, 1, 800, 600, sim.daylight);
      const hero = resolved.find((l) => l.kind === 'hero');
      expect(hero, `hero at ${time}:00`).toBeDefined();
      expect(hero!.screenRadius).toBe(wantRadius);
      expect(hero!.intensity).toBeCloseTo(wantIntensity, 5);
      expect(hero!.color).toBe(DEFAULT_LIGHT_COLORS.hero);
    }
  });
});

describe('Paket 18 claim 2 — artificial light intensities by darkness (020 §3.3)', () => {
  it('table values: torch/shrine/lava/campfire day/dusk/night; spell unchanged 0.95', () => {
    expect(ARTIFICIAL_LIGHT_INTENSITY.torch).toEqual([0.25, 0.75, 1.0]);
    expect(ARTIFICIAL_LIGHT_INTENSITY.shrine).toEqual([0.6, 0.85, 1.0]);
    expect(ARTIFICIAL_LIGHT_INTENSITY.lava).toEqual([0.8, 0.95, 1.1]);
    expect(ARTIFICIAL_LIGHT_INTENSITY.campfire).toEqual([0.3, 0.85, 1.0]);

    for (const kind of ['torch', 'shrine', 'lava', 'campfire'] as const) {
      const [day, dusk, night] = ARTIFICIAL_LIGHT_INTENSITY[kind];
      expect(artificialLightIntensity(kind, 255)).toBe(day);
      expect(artificialLightIntensity(kind, 200)).toBe(day);
      expect(artificialLightIntensity(kind, 165)).toBe(dusk);
      expect(artificialLightIntensity(kind, 130)).toBe(night);
      expect(artificialLightIntensity(kind, 75)).toBe(night);
    }
    expect(defaultLightIntensity('spell', 255)).toBe(0.95);
    expect(defaultLightIntensity('spell', 75)).toBe(0.95);
    expect(defaultLightIntensity('hero', 255)).toBe(0.4);
    expect(defaultLightIntensity('hero', 75)).toBe(1);
  });

  it('resolved lights carry the phase intensity, carve alpha and additive alpha', () => {
    const dl = makeDl();
    dl.setBiome('forest');
    dl.beginFrame();
    dl.addLight({ kind: 'torch', x: 200, y: 200, radius: 130, color: 0xff8c28 });
    dl.addLight({ kind: 'shrine', x: 220, y: 200, radius: 90, color: 0x4aa3ff });
    dl.addLight({ kind: 'lava', x: 240, y: 200, radius: 78, color: 0xff4410 });
    dl.addLight({ kind: 'campfire', x: 260, y: 200, radius: 256, color: 0xff7018 });

    for (const [daylight, expected] of [
      [255, { torch: 0.25, shrine: 0.6, lava: 0.8, campfire: 0.3 }],
      [165, { torch: 0.75, shrine: 0.85, lava: 0.95, campfire: 0.85 }],
      [75, { torch: 1.0, shrine: 1.0, lava: 1.1, campfire: 1.0 }],
    ] as const) {
      const resolved = dl.resolveVisibleLights(0, 0, 1, 800, 600, daylight);
      for (const l of resolved) {
        const want = expected[l.kind as keyof typeof expected];
        expect(l.intensity, `${l.kind} @${daylight}`).toBeCloseTo(want, 5);
        expect(l.carveAlpha).toBeCloseTo(Math.min(1, 0.85 * l.intensity), 5);
        const baseAdd = l.kind === 'lava' ? 0.24 : l.kind === 'campfire' ? 0.22 : 0.17;
        expect(l.additiveAlpha).toBeCloseTo(Math.min(0.65, baseAdd * l.intensity * 1.0), 5);
      }
    }
  });

  it('spell light intensity stays 0.95 in day and night', () => {
    const dl = makeDl();
    dl.emitSpellLight(400, 300, 'fire', 120, 400);
    for (const daylight of [255, 75]) {
      const spell = dl.resolveVisibleLights(0, 0, 1, 800, 600, daylight).find((l) => l.kind === 'spell');
      expect(spell).toBeDefined();
      expect(spell!.intensity).toBeCloseTo(0.95, 5);
    }
  });
});

describe('Paket 18 claim 2 — campfire 256 px source (dormant until map data)', () => {
  it('generated maps have no campfire markers yet (dormant)', () => {
    const map = generateMap(7);
    expect(collectCampfireMarkers(map)).toEqual([]);
  });

  it('collects both map.campfires and campfire:true objects, skipping destroyed ones', () => {
    const map = generateMap(7);
    (map as GameMap & { campfires?: { x: number; y: number }[] }).campfires = [
      { x: 6, y: 7 },
      { x: Number.NaN, y: 3 },
    ];
    map.objects = [
      { kind: 0, x: 8, y: 9, campfire: true, destroyed: false } as GameMap['objects'][number],
      { kind: 0, x: 9, y: 9, campfire: true, destroyed: true } as GameMap['objects'][number],
      { kind: 0, x: 10, y: 9 },
    ];
    expect(collectCampfireMarkers(map)).toEqual([
      { x: 6, y: 7 },
      { x: 8, y: 9 },
    ]);
  });

  it('gathers campfire lights at 256 px, 0xff7018, intensity 0.30 day / 1.00 night', () => {
    const map = generateMap(7);
    (map as GameMap & { campfires?: { x: number; y: number }[] }).campfires = [{ x: 6, y: 7 }];
    map.objects.push({ kind: 0, x: 8, y: 9, campfire: true, destroyed: false } as GameMap['objects'][number]);

    for (const [time, wantIntensity] of [
      ['12', 0.3],
      ['21', 1.0],
    ] as const) {
      const sim = makeHeroSim(dayTimeOffset(time), map);
      const dl = makeDl();
      const pass = new LightingPass();
      pass.gatherDynamicLights(dl, sim, map, 'forest', { x0: 0, y0: 0, x1: 20, y1: 20 });
      const campfires = dl.resolveVisibleLights(0, 0, 1, 800, 600, sim.daylight).filter((l) => l.kind === 'campfire');
      expect(campfires).toHaveLength(2);
      for (const c of campfires) {
        expect(c.screenRadius).toBe(CAMPFIRE_LIGHT_RADIUS);
        expect(c.color).toBe(CAMPFIRE_LIGHT_COLOR);
        expect(c.color).toBe(0xff7018);
        expect(c.intensity).toBeCloseTo(wantIntensity, 5);
        expect(c.intensity).toBeCloseTo(artificialLightIntensity('campfire', sim.daylight), 5);
      }
      // World position: tile centre at zoom 1.
      expect(campfires[0]!.screenX).toBeCloseTo((6 + 0.5) * TILE, 5);
      expect(campfires[0]!.screenY).toBeCloseTo((7 + 0.5) * TILE, 5);
    }
    // Sunset 19:00 (daylight 175) blends between the day (0.30) and dusk (0.85) rows.
    const sunset = makeHeroSim(dayTimeOffset('19'), map);
    expect(sunset.daylight).toBe(175);
    expect(artificialLightIntensity('campfire', sunset.daylight)).toBeCloseTo(0.741, 3);
  });
});

describe('Paket 18 claim 2 — total light ceiling 18 including hero and transient spells', () => {
  it('constants: hard cap 18 total, transient spell pool 12', () => {
    expect(MAX_MOBILE_LIGHTS_HIGH).toBe(18);
    expect(MAX_LIGHTS_TOTAL).toBe(18);
    expect(MAX_TRANSIENT_SPELL_LIGHTS).toBe(12);
    const dl = new DynamicLightingSystem(createFxConfig({ quality: 'high', reducedMotion: true }), 30);
    expect(dl.getMaxLights()).toBeLessThanOrEqual(18);
  });

  it('never renders more than 18 lights even with 12 spells + hero + 30 world lights', () => {
    const dl = makeDl();
    dl.beginFrame();
    dl.setHeroLight(400, 300, 195, undefined, 1);
    for (let i = 0; i < 20; i++) {
      expect(dl.emitSpellLight(300 + (i % 8) * 30, 260 + Math.floor(i / 8) * 30, 'fire', 110, 600)).not.toBeNull();
    }
    for (let i = 0; i < 30; i++) {
      dl.addLight({
        kind: i % 3 === 0 ? 'campfire' : 'torch',
        x: 100 + (i % 10) * 70,
        y: 120 + Math.floor(i / 10) * 70,
        radius: i % 3 === 0 ? 256 : 130,
      });
    }
    const resolved = dl.resolveVisibleLights(0, 0, 1, 900, 700, 75);
    expect(resolved.length).toBe(18);
    expect(resolved.some((l) => l.kind === 'hero')).toBe(true);
    const spells = resolved.filter((l) => l.kind === 'spell');
    expect(spells.length).toBeLessThanOrEqual(12);
    expect(spells.length).toBe(12); // highest non-hero priority (85 × 0.95)
    expect(resolved.length).toBeLessThanOrEqual(MAX_LIGHTS_TOTAL);
  });

  it('hero is never dropped by 12 spells + 6+ lava even at day intensity 0.40', () => {
    const dl = makeDl();
    dl.beginFrame();
    dl.setHeroLight(400, 300, 120, undefined, 0.4);
    for (let i = 0; i < 12; i++) dl.emitSpellLight(350 + (i % 6) * 15, 280 + Math.floor(i / 6) * 15, 'arcane', 100, 600);
    for (let i = 0; i < 25; i++) {
      dl.addLight({ kind: 'lava', x: 200 + (i % 5) * 80, y: 200 + Math.floor(i / 5) * 40, radius: 78 });
    }
    const resolved = dl.resolveVisibleLights(0, 0, 1, 900, 700, 255);
    expect(resolved.length).toBe(18);
    expect(resolved.some((l) => l.kind === 'hero')).toBe(true);
    expect(resolved.filter((l) => l.kind === 'spell').length).toBeLessThanOrEqual(12);
  });

  it('30 campfires render exactly hero + 17 campfires (total 18)', () => {
    const dl = makeDl();
    dl.beginFrame();
    dl.setHeroLight(400, 300, 195, undefined, 1);
    for (let i = 0; i < 30; i++) {
      dl.addLight({ kind: 'campfire', x: 100 + (i % 10) * 60, y: 120 + Math.floor(i / 10) * 60, radius: 256 });
    }
    const resolved = dl.resolveVisibleLights(0, 0, 1, 900, 700, 75);
    expect(resolved.length).toBe(18);
    expect(resolved.filter((l) => l.kind === 'hero')).toHaveLength(1);
    expect(resolved.filter((l) => l.kind === 'campfire')).toHaveLength(17);
  });
});

describe('Paket 18 claim 2 — ambient warm tint at dawn/dusk (020 §3.2) + night darkness', () => {
  it('warm tint weight peaks at daylight 175 and is zero outside 130..215', () => {
    expect(warmTintWeight(129, 'forest')).toBe(0);
    expect(warmTintWeight(130, 'forest')).toBe(0);
    expect(warmTintWeight(175, 'forest')).toBe(1);
    expect(warmTintWeight(215, 'forest')).toBe(0);
    expect(warmTintWeight(216, 'forest')).toBe(0);
    expect(warmTintWeight(175, 'crypt')).toBe(0.5);
    expect(warmTintWeight(175, 'caldera')).toBe(0.5);
  });

  it('computeAmbientColor shifts R+18/G+4/B−22 at daylight 175 for forest; unchanged at night/day', () => {
    const dl = makeDl();
    dl.setBiome('forest');
    expect(dl.computeAmbientColor(75)).toEqual([56, 66, 106]);
    expect(dl.computeAmbientColor(255)).toEqual([232, 236, 228]);

    // Base linear interpolation at 175 without tint: [154,160,174] → tinted [172,164,152].
    expect(dl.computeAmbientColor(175)).toEqual([172, 164, 152]);
    const warm = dl.computeAmbientColor(175);
    const dayFactor = (175 - 75) / 180;
    const base = [56, 66, 106].map((n, i) => Math.round(n + ([232, 236, 228][i]! - n) * dayFactor));
    expect(warm[0] - base[0]).toBe(18);
    expect(warm[1] - base[1]).toBe(4);
    expect(warm[2] - base[2]).toBe(-22);

    // At the band edges there is no shift.
    expect(dl.computeAmbientColor(130)).toEqual(
      [56, 66, 106].map((n, i) => Math.round(n + ([232, 236, 228][i]! - n) * ((130 - 75) / 180))),
    );
    expect(dl.computeAmbientColor(215)).toEqual(
      [56, 66, 106].map((n, i) => Math.round(n + ([232, 236, 228][i]! - n) * ((215 - 75) / 180))),
    );
    // Warm tint makes the ambient redder (R−B grows) around sunset.
    expect(warm[0] - warm[2]).toBeGreaterThan(base[0]! - base[2]!);
  });

  it('underground biomes (crypt/caldera) get half the warm tint', () => {
    for (const biome of ['crypt', 'caldera'] as const) {
      const dl = makeDl();
      dl.setBiome(biome);
      const profile = dl.computeAmbientColor(175);
      const dayFactor = (175 - 75) / 180;
      const night = biome === 'crypt' ? [28, 32, 56] : [36, 22, 26];
      const day = biome === 'crypt' ? [98, 106, 134] : [112, 86, 84];
      const base = night.map((n, i) => Math.round(n + (day[i]! - n) * dayFactor));
      expect(profile[0] - base[0]).toBe(9);
      expect(profile[1] - base[1]).toBe(2);
      expect(profile[2] - base[2]).toBe(-11);
    }
  });

  it('night is visibly darker than day: ambient luma at 75 << 255 and fallback uses 75..255', () => {
    const dl = makeDl();
    dl.setBiome('forest');
    const luma = ([r, g, b]: readonly number[]) => 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    expect(luma(dl.computeAmbientColor(75))).toBeLessThan(luma(dl.computeAmbientColor(255)) * 0.4);

    const pass = new LightingPass();
    const fillSpy = vi.spyOn(pass.light, 'fill');
    pass.renderAmbientFallback(255, 800, 600);
    expect(fillSpy).toHaveBeenLastCalledWith(0xffffff); // white at noon
    pass.renderAmbientFallback(75, 800, 600);
    const nightColor = (NIGHT_RGB[0] << 16) | (NIGHT_RGB[1] << 8) | NIGHT_RGB[2];
    expect(fillSpy).toHaveBeenLastCalledWith(nightColor);
    pass.renderAmbientFallback(10, 800, 600); // clamped to deep night floor
    expect(fillSpy).toHaveBeenLastCalledWith(nightColor);
    pass.renderAmbientFallback(190, 800, 600);
    const mid = fillSpy.mock.calls.at(-1)![0] as number;
    expect(mid).not.toBe(0xffffff);
    expect(mid).not.toBe(nightColor);
  });

  it('Sim daylight at ?time=12 / 21 drives hero light and ambient tint inputs', () => {
    const day = makeHeroSim(dayTimeOffset('12'));
    const night = makeHeroSim(dayTimeOffset('21'));
    expect(day.daylight).toBe(255);
    expect(night.daylight).toBe(75);
    expect(heroLightRadius(day.daylight)).toBe(120);
    expect(heroLightRadius(night.daylight)).toBe(195);
    expect(heroLightIntensity(day.daylight)).toBe(0.4);
    expect(heroLightIntensity(night.daylight)).toBe(1);
  });
});
