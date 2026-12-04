import { describe, expect, it } from 'vitest';
import {
  classifyGpu,
  type DetectEnv,
  detectDeviceProfile,
  getDeviceProfile,
  pickInitialQuality,
  resetDeviceProfileCache,
} from '../src/device-tier';

const coarseTouch = (query: string): { matches: boolean } => ({
  matches: query === '(pointer: coarse)' || query === '(hover: none)',
});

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

const pocoEnv = (overrides: Partial<DetectEnv> = {}): DetectEnv => ({
  navigator: {
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; POCO F1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
    platform: 'Linux armv8l',
    maxTouchPoints: 5,
    hardwareConcurrency: 8,
    deviceMemory: 6,
    connection: { effectiveType: '4g', downlink: 10, saveData: false },
  },
  matchMedia: coarseTouch,
  webglRenderer: () => 'Adreno (TM) 630',
  screen: { width: 1080, height: 2246 },
  devicePixelRatio: 2.75,
  ...overrides,
});

const iphoneEnv = (overrides: Partial<DetectEnv> = {}): DetectEnv => ({
  navigator: {
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
    maxTouchPoints: 5,
    hardwareConcurrency: 6,
  },
  matchMedia: coarseTouch,
  webglRenderer: () => 'Apple GPU',
  screen: { width: 430, height: 932 },
  devicePixelRatio: 3,
  ...overrides,
});

describe('device tier classification', () => {
  it('gives a high-end desktop the top tier and quality', () => {
    const profile = detectDeviceProfile(desktopEnv());
    expect(profile.form).toBe('desktop');
    expect(profile.os).toBe('desktop');
    expect(profile.tier).toBe(2);
    expect(profile.score).toBeGreaterThanOrEqual(72);
    expect(pickInitialQuality(profile)).toBe(2);
    expect(profile.reasons.join(' ')).toContain('NVIDIA');
  });

  it('keeps an old Android flagship (Poco F1 / Adreno 630) out of the top tier', () => {
    const profile = detectDeviceProfile(pocoEnv());
    expect(profile.os).toBe('android');
    expect(profile.form).toBe('phone');
    expect(profile.gpu).toContain('Adreno');
    expect(profile.tier).toBeLessThan(2);
    expect(pickInitialQuality(profile)).toBeLessThan(2);
  });

  it('recognises an iPhone with an Apple GPU as high end', () => {
    const profile = detectDeviceProfile(iphoneEnv());
    expect(profile.os).toBe('ios');
    expect(profile.form).toBe('phone');
    expect(profile.tier).toBe(2);
    expect(pickInitialQuality(profile)).toBe(2);
  });

  it('detects iPadOS when it reports itself as a Mac with touch points', () => {
    const profile = detectDeviceProfile(
      iphoneEnv({
        navigator: {
          userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
          platform: 'MacIntel',
          maxTouchPoints: 5,
          hardwareConcurrency: 8,
        },
        devicePixelRatio: 2,
      }),
    );
    expect(profile.os).toBe('ios');
    expect(profile.form).toBe('tablet');
    expect(profile.tier).toBe(2);
  });

  it('caps quality at low on a saveData or 2g/3g connection', () => {
    const saveData = detectDeviceProfile(
      desktopEnv({ connection: { saveData: true, effectiveType: '4g', downlink: 10 } }),
    );
    expect(saveData.network).toBe('slow');
    expect(pickInitialQuality(saveData)).toBe(0);

    const thirdGen = detectDeviceProfile(desktopEnv({ connection: { effectiveType: '3g', downlink: 1.2 } }));
    expect(thirdGen.network).toBe('slow');
    expect(pickInitialQuality(thirdGen)).toBe(0);

    const slowDownlink = detectDeviceProfile(
      desktopEnv({ connection: { effectiveType: '2g', downlink: 0.4, saveData: false } }),
    );
    expect(slowDownlink.network).toBe('slow');
    expect(pickInitialQuality(slowDownlink)).toBe(0);
  });

  it('classifies an unknown GPU as mid and keeps it out of the top tier', () => {
    const gpu = classifyGpu('Mystery Graphics 9000');
    expect(gpu.tier).toBe(1);
    expect(gpu.reasons.join(' ')).toContain('unknown');
    const profile = detectDeviceProfile(desktopEnv({ webglRenderer: () => 'Mystery Graphics 9000' }));
    expect(profile.tier).toBeLessThan(2);
    expect(pickInitialQuality(profile)).toBeLessThan(2);
  });

  it('uses safe defaults with no navigator (SSR / headless)', () => {
    const profile = detectDeviceProfile({ navigator: null, webglRenderer: () => null });
    expect(profile.form).toBe('desktop');
    expect(profile.os).toBe('desktop');
    expect(profile.network).toBe('unknown');
    expect(profile.tier).toBeGreaterThanOrEqual(0);
    expect(profile.tier).toBeLessThanOrEqual(2);
    expect(profile.reasons.join(' ')).toContain('no navigator');
  });

  it('memoizes the profile until the cache is reset', () => {
    resetDeviceProfileCache();
    const first = getDeviceProfile({ navigator: null, webglRenderer: () => null });
    const second = getDeviceProfile(pocoEnv());
    expect(second).toBe(first);

    resetDeviceProfileCache();
    const third = getDeviceProfile(pocoEnv());
    expect(third).not.toBe(first);
    expect(third.os).toBe('android');
  });
});

describe('classifyGpu table', () => {
  it('maps modern mobile and desktop GPUs to high', () => {
    expect(classifyGpu('Adreno (TM) 740').tier).toBe(2);
    expect(classifyGpu('Mali-G78 MP14').tier).toBe(2);
    expect(classifyGpu('Xclipse 920').tier).toBe(2);
    expect(classifyGpu('ANGLE (Apple, ANGLE Metal Renderer: Apple M2)').tier).toBe(2);
    expect(classifyGpu('Intel(R) Arc(TM) A770 Graphics').tier).toBe(2);
  });

  it('maps mainstream and older mobile GPUs to mid or low', () => {
    expect(classifyGpu('Adreno (TM) 630').tier).toBe(1);
    expect(classifyGpu('Mali-G57 MC3').tier).toBe(1);
    expect(classifyGpu('Intel(R) UHD Graphics 620').tier).toBe(1);
    expect(classifyGpu('Adreno (TM) 506').tier).toBe(0);
    expect(classifyGpu('Mali-T860').tier).toBe(0);
    expect(classifyGpu('PowerVR Rogue GE8320').tier).toBe(0);
    expect(classifyGpu('SwiftShader Device').tier).toBe(0);
    expect(classifyGpu('').tier).toBe(1);
  });
});
