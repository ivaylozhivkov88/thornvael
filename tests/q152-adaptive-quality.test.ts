import { describe, expect, it } from 'vitest';
import {
  adaptiveThresholds,
  type AdaptiveState,
  computeResolution,
  createAdaptiveState,
  effectivePreset,
  estimateRefreshHz,
  FrameTimeMonitor,
  GRAPHICS_MODE_ORDER,
  GRAPHICS_PRESETS,
  type GraphicsMode,
  isGraphicsPreset,
  nextGraphicsMode,
  parseGraphicsMode,
  recommendedPreset,
  resolveGraphicsMode,
  stepAdaptiveQuality,
  summarizeFrameTimes,
} from '../src/adaptive-quality';
import { detectDeviceProfile, type DetectEnv } from '../src/device-tier';

const desktopEnv = (overrides: Partial<DetectEnv> = {}): DetectEnv => ({
  navigator: {
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
    platform: 'Win32',
    maxTouchPoints: 0,
    hardwareConcurrency: 16,
    deviceMemory: 16,
  },
  matchMedia: () => ({ matches: false }),
  webglRenderer: () => 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)',
  screen: { width: 2560, height: 1440 },
  devicePixelRatio: 1,
  ...overrides,
});

const phoneEnv = (overrides: Partial<DetectEnv> = {}): DetectEnv => ({
  navigator: {
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; POCO F1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
    platform: 'Linux armv8l',
    maxTouchPoints: 5,
    hardwareConcurrency: 8,
    deviceMemory: 6,
    connection: { effectiveType: '4g', downlink: 10, saveData: false },
  },
  matchMedia: (query: string) => ({
    matches: query === '(pointer: coarse)' || query === '(hover: none)',
  }),
  webglRenderer: () => 'Adreno (TM) 630',
  screen: { width: 1080, height: 2246 },
  devicePixelRatio: 2.75,
  ...overrides,
});

const softwareEnv = desktopEnv({
  webglRenderer: () => 'Google SwiftShader',
});

describe('Q152 device preset selection', () => {
  it('picks the four preset tiers from the device profile and network', () => {
    const desktop = detectDeviceProfile(desktopEnv());
    const phone = detectDeviceProfile(phoneEnv());
    const software = detectDeviceProfile(softwareEnv);
    expect(desktop.tier).toBe(2);
    expect(recommendedPreset(desktop)).toBe('ultra');
    expect(recommendedPreset(phone)).toBe('medium');
    expect(recommendedPreset(software)).toBe('low');

    const slow = detectDeviceProfile(
      desktopEnv({ connection: { saveData: true, effectiveType: '4g', downlink: 10 } }),
    );
    expect(slow.network).toBe('slow');
    expect(recommendedPreset(slow)).toBe('low');
  });

  it('keeps an unknown device safely on medium/low instead of ultra', () => {
    const unknown = detectDeviceProfile({
      navigator: null,
      matchMedia: null,
      screen: null,
      devicePixelRatio: 1,
      webglRenderer: () => null,
    });
    expect(['low', 'medium']).toContain(recommendedPreset(unknown));
    expect(unknown.reducedMotion).toBe(false);
  });

  it('reports prefers-reduced-motion in the startup profile', () => {
    const profile = detectDeviceProfile(
      desktopEnv({
        matchMedia: (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }),
      }),
    );
    expect(profile.reducedMotion).toBe(true);
    expect(profile.reasons.join(' ')).toContain('prefers-reduced-motion');
  });

  it('effective preset is auto-resolved or the manual mode', () => {
    const phone = detectDeviceProfile(phoneEnv());
    expect(effectivePreset('auto', phone)).toBe('medium');
    expect(effectivePreset('ultra', phone)).toBe('ultra');
    expect(effectivePreset('low', phone)).toBe('low');
  });
});

describe('Q152 graphics modes and persistence helpers', () => {
  it('parses valid modes and legacy numeric quality values', () => {
    expect(parseGraphicsMode('auto')).toBe('auto');
    expect(parseGraphicsMode(' ULTRA ')).toBe('ultra');
    expect(parseGraphicsMode('high')).toBe('high');
    expect(parseGraphicsMode('0')).toBe('low');
    expect(parseGraphicsMode('1')).toBe('medium');
    expect(parseGraphicsMode('2')).toBe('high');
    expect(parseGraphicsMode('potato')).toBeNull();
    expect(parseGraphicsMode(null)).toBeNull();
    expect(isGraphicsPreset('medium')).toBe(true);
    expect(isGraphicsPreset('auto')).toBe(false);
  });

  it('resolves stored mode first, then legacy 0..2 key, then auto', () => {
    expect(resolveGraphicsMode('ultra', '0')).toEqual({ mode: 'ultra', legacy: false });
    expect(resolveGraphicsMode(null, '0')).toEqual({ mode: 'low', legacy: true });
    expect(resolveGraphicsMode('', '1')).toEqual({ mode: 'medium', legacy: true });
    expect(resolveGraphicsMode(null, '2')).toEqual({ mode: 'high', legacy: true });
    expect(resolveGraphicsMode(null, '2')).toEqual({ mode: 'high', legacy: true });
    expect(resolveGraphicsMode(null, null)).toEqual({ mode: 'auto', legacy: false });
    expect(resolveGraphicsMode('broken', '9')).toEqual({ mode: 'auto', legacy: false });
  });

  it('cycles Auto, Low, Medium, High, Ultra and wraps back to Auto', () => {
    expect(GRAPHICS_MODE_ORDER).toEqual(['auto', 'low', 'medium', 'high', 'ultra']);
    let mode: GraphicsMode = 'auto';
    const seen: GraphicsMode[] = [];
    for (let i = 0; i < 5; i++) {
      mode = nextGraphicsMode(mode);
      seen.push(mode);
    }
    expect(seen).toEqual(['low', 'medium', 'high', 'ultra', 'auto']);
  });
});

describe('Q152 resolution scaling', () => {
  it('caps effective DPR per preset then applies the adaptive scale', () => {
    // DPR 3 phone: Auto preset medium caps at 1.25, Ultra at 2.5 (never 3).
    expect(computeResolution(3, 'low', 1)).toBe(1);
    expect(computeResolution(3, 'medium', 1)).toBe(1.25);
    expect(computeResolution(3, 'high', 1)).toBe(2);
    expect(computeResolution(3, 'ultra', 1)).toBe(2.5);
    expect(computeResolution(3, 'ultra', 0.75)).toBe(1.88);
    expect(computeResolution(1, 'ultra', 1)).toBe(1);
    expect(computeResolution(3, 'low', 0.6)).toBe(0.6);
  });

  it('never goes below 0.5x or above 3x and survives junk inputs', () => {
    expect(computeResolution(3, 'low', 0.1)).toBe(0.5);
    expect(computeResolution(10, 'ultra', 1)).toBe(2.5);
    expect(computeResolution(Number.NaN, 'high', 1)).toBe(1);
    expect(computeResolution(2, 'high', Number.NaN)).toBe(2);
    for (const preset of Object.keys(GRAPHICS_PRESETS) as Array<keyof typeof GRAPHICS_PRESETS>) {
      const value = computeResolution(4, preset, GRAPHICS_PRESETS[preset].minScale);
      expect(value).toBeGreaterThanOrEqual(0.5);
      expect(value).toBeLessThanOrEqual(2.5);
    }
  });
});

describe('Q152 frame-time measurement', () => {
  it('summarizes average, 95th percentile tail and FPS', () => {
    const samples = Array.from({ length: 100 }, (_, i) => (i === 99 ? 40 : 16));
    const summary = summarizeFrameTimes(samples);
    expect(summary.count).toBe(100);
    expect(summary.avgMs).toBeCloseTo(16.24, 2);
    expect(summary.p95Ms).toBe(16);
    expect(summary.maxMs).toBe(40);
    expect(summary.fps).toBeCloseTo(1000 / 16.24, 1);
    expect(summarizeFrameTimes([])).toEqual({ count: 0, avgMs: 0, p95Ms: 0, maxMs: 0, fps: 0 });
  });

  it('estimates refresh rate from rAF cadence with safe fallbacks', () => {
    expect(estimateRefreshHz(Array(30).fill(16.67))).toBe(60);
    expect(estimateRefreshHz(Array(30).fill(8.33))).toBe(120);
    expect(estimateRefreshHz(Array(30).fill(6.94))).toBe(144);
    expect(estimateRefreshHz(Array(30).fill(40))).toBe(60); // loaded 60 Hz panel stays a 60 Hz target
    expect(estimateRefreshHz([])).toBe(60);
    expect(estimateRefreshHz([0, Number.NaN, -5])).toBe(60);
  });

  it('keeps a rolling window and ignores long tab-switch gaps', () => {
    const monitor = new FrameTimeMonitor(10);
    for (let i = 0; i < 15; i++) monitor.push(16);
    expect(monitor.stats().count).toBe(10);
    const before = monitor.stats().avgMs;
    monitor.push(900); // hidden tab gap
    expect(monitor.stats().avgMs).toBe(before);
    monitor.reset();
    expect(monitor.stats().count).toBe(0);
  });
});

describe('Q152 adaptive quality hysteresis', () => {
  // 60 Hz: low threshold = 48 fps (20.83 ms), recover = 56.4 fps (17.73 ms).
  const sample = (now: number, avgMs: number, active = true, refreshHz = 60) => ({
    now,
    avgMs,
    p95Ms: avgMs,
    active,
    refreshHz,
  });

  it('thresholds follow the display refresh and clamp at 45/55 fps', () => {
    const t60 = adaptiveThresholds(60);
    expect(t60.lowFps).toBe(48);
    expect(t60.recoverFps).toBeCloseTo(56.4, 1);
    expect(t60.lowMs).toBeCloseTo(20.83, 2);
    expect(t60.slowMs).toBe(2500);
    expect(t60.fastMs).toBe(4000);
    expect(t60.cooldownMs).toBe(3000);

    const t120 = adaptiveThresholds(120);
    expect(t120.lowFps).toBe(96);
    expect(t120.recoverFps).toBeCloseTo(112.8, 1);
    const t30 = adaptiveThresholds(30);
    expect(t30.lowFps).toBe(45);
    expect(t30.recoverFps).toBe(55);
    expect(adaptiveThresholds(Number.NaN).lowFps).toBe(48);
  });

  it('needs sustained slow frames, then lowers resolution before effect tier', () => {
    let state = createAdaptiveState('high');
    expect(state.scale).toBe(1);
    expect(state.effectQuality).toBe(2);

    // A single slow spike does not change anything.
    let result = stepAdaptiveQuality(state, sample(100, 33));
    state = result.state;
    expect(result.change).toBeNull();
    expect(state.scale).toBe(1);

    // Sustained average > 20.83 ms for 2.5 s: first resolution step (-15%).
    const steps: Array<{ kind: string; component: string }> = [];
    let now = 100;
    for (let i = 0; i < 400 && steps.length < 6; i++) {
      now += 100;
      result = stepAdaptiveQuality(state, sample(now, 33));
      state = result.state;
      if (result.change) steps.push({ kind: result.change.kind, component: result.change.component });
    }
    expect(steps[0]).toEqual({ kind: 'down', component: 'resolution' });
    expect(steps[1]).toEqual({ kind: 'down', component: 'resolution' });
    expect(steps[2]).toEqual({ kind: 'down', component: 'resolution' });
    // scale reaches the High preset floor 0.7, then effect detail drops.
    expect(steps[3]).toEqual({ kind: 'down', component: 'effects' });
    expect(state.scale).toBeLessThanOrEqual(0.7);
    expect(state.effectQuality).toBeLessThan(2);
    expect(state.scale).toBeGreaterThanOrEqual(GRAPHICS_PRESETS.high.minScale);
    expect(state.effectQuality).toBeGreaterThanOrEqual(0);
  });

  it('would not flap: a short fast stretch after a drop is ignored by cooldown', () => {
    let state = createAdaptiveState('medium');
    let now = 0;
    // Drive to the first drop at 2.5 s.
    for (; now <= 2600; now += 100) {
      state = stepAdaptiveQuality(state, sample(now, 30)).state;
    }
    expect(state.scale).toBeCloseTo(0.85, 2);
    expect(state.lastChangeAt).toBeGreaterThan(0);
    const lastChange = state.lastChangeAt;
    // Fast frames for 1.5 s inside the 3 s cooldown: no raise.
    for (let i = 0; i < 15; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 10)).state;
    }
    expect(state.scale).toBeCloseTo(0.85, 2);
    expect(state.lastChangeAt).toBe(lastChange);
    // Fast continues past cooldown until the 4 s sustained stretch completes: raises back up.
    let raised = false;
    for (let i = 0; i < 30; i++) {
      now += 100;
      const r = stepAdaptiveQuality(state, sample(now, 10));
      state = r.state;
      if (r.change?.kind === 'up') raised = true;
    }
    expect(raised).toBe(true);
    expect(state.scale).toBe(1);
  });

  it('climbs effects before resolution when recovering and never exceeds the preset ceiling', () => {
    // Manually put a high-preset controller below both ceilings.
    let state: AdaptiveState = {
      ...createAdaptiveState('high'),
      effectQuality: 1,
      scale: 0.7,
      lastChangeAt: -Infinity,
    };
    let now = 0;
    let r = stepAdaptiveQuality(state, sample(now, 10));
    state = r.state;
    // Must wait the full 4 s fast window.
    expect(r.change).toBeNull();
    for (let i = 0; i < 80; i++) {
      now += 100;
      r = stepAdaptiveQuality(state, sample(now, 10));
      state = r.state;
      if (r.change) break;
    }
    expect(r.change).toEqual({ kind: 'up', component: 'effects', reason: 'fast' });
    expect(state.effectQuality).toBe(2);
    // Continue: resolution steps back up to 1.0 and then stops.
    for (let i = 0; i < 400; i++) {
      now += 100;
      r = stepAdaptiveQuality(state, sample(now, 10));
      state = r.state;
    }
    expect(state.scale).toBe(1);
    expect(state.effectQuality).toBe(GRAPHICS_PRESETS.high.effectQuality);
  });

  it('spends all levers down to the floor and never below', () => {
    let state = createAdaptiveState('low'); // fx 0, minScale 0.6
    let now = 0;
    for (let i = 0; i < 4000; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 50)).state;
    }
    expect(state.effectQuality).toBe(0);
    expect(state.scale).toBe(0.6);
    expect(state.scale).toBeGreaterThanOrEqual(GRAPHICS_PRESETS.low.minScale);
  });

  it('freezes timers while hidden/paused and resets on inactivity', () => {
    let state = createAdaptiveState('high');
    let now = 0;
    for (let i = 0; i < 20; i++) {
      now += 100;
      state = stepAdaptiveQuality(state, sample(now, 30)).state;
    }
    expect(state.slowSince).not.toBeNull();
    // Paused/hidden frames clear the timers and never lower quality.
    for (let i = 0; i < 100; i++) {
      now += 1000;
      state = stepAdaptiveQuality(state, sample(now, 30, false)).state;
    }
    expect(state.slowSince).toBeNull();
    expect(state.fastSince).toBeNull();
    expect(state.scale).toBe(1);
    expect(state.effectQuality).toBe(2);
  });

  it('treats a heavy p95 tail as slow even when the average looks fine', () => {
    let state = createAdaptiveState('high');
    let now = 0;
    let change = null;
    for (let i = 0; i < 40; i++) {
      now += 100;
      const r = stepAdaptiveQuality(state, {
        now,
        avgMs: 16,
        p95Ms: 40, // 40 > 20.83 * 1.6 = 33.3
        active: true,
        refreshHz: 60,
      });
      state = r.state;
      if (r.change) change = r.change;
    }
    expect(change).toEqual({ kind: 'down', component: 'resolution', reason: 'slow' });
    expect(state.scale).toBeCloseTo(0.85, 2);
  });

  it('ignores invalid frame times', () => {
    const state = createAdaptiveState('high');
    expect(stepAdaptiveQuality(state, sample(0, Number.NaN)).change).toBeNull();
    expect(stepAdaptiveQuality(state, sample(0, 0)).state).toBe(state);
  });

  it('respects High quality floor (minScale >= 0.85, effectQuality >= 1) and manual lock', () => {
    expect(resolveGraphicsMode(null, null, 'high')).toEqual({ mode: 'high', legacy: true });
    expect(resolveGraphicsMode('auto', null, 'high')).toEqual({ mode: 'auto', legacy: false });

    // Locked / manual preset never downscales under sustained slow frames.
    let locked = createAdaptiveState('high');
    for (let now = 0; now <= 10000; now += 100) {
      locked = stepAdaptiveQuality(locked, sample(now, 50), { adaptive: false }).state;
    }
    expect(locked.scale).toBe(1);
    expect(locked.effectQuality).toBe(2);

    // High/Ultra adaptive floor clamps scale >= 0.85 and never drops to quality === 0.
    let highAuto = createAdaptiveState('high');
    for (let now = 0; now <= 30000; now += 100) {
      highAuto = stepAdaptiveQuality(highAuto, sample(now, 50), {
        minScale: 0.85,
        minEffectQuality: 1,
      }).state;
    }
    expect(highAuto.scale).toBeGreaterThanOrEqual(0.85);
    expect(highAuto.effectQuality).toBeGreaterThanOrEqual(1);
  });
});
