import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { computeResolution } from '../src/adaptive-quality';
import { detectDeviceProfile, type DetectEnv } from '../src/device-tier';

const styleCss = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
const gothicCss = readFileSync(new URL('../src/gothic-hud.css', import.meta.url), 'utf8');

const largePhoneEnv = (overrides: Partial<DetectEnv> = {}): DetectEnv => ({
  navigator: {
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
    platform: 'Linux armv8l',
    maxTouchPoints: 5,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    connection: { effectiveType: '4g', downlink: 12, saveData: false },
  },
  matchMedia: (query: string) => ({ matches: query === '(pointer: coarse)' || query === '(hover: none)' }),
  webglRenderer: () => 'Adreno (TM) 740',
  screen: { width: 1440, height: 3120 },
  devicePixelRatio: 4,
  ...overrides,
});

describe('Q152 large phones and adaptive DPR caps', () => {
  it('classifies a large high-DPR phone (480 logical px @ DPR4) as high, never ultra', () => {
    const profile = detectDeviceProfile(largePhoneEnv());
    expect(profile.os).toBe('android');
    expect(profile.form).toBe('phone');
    expect(profile.tier).toBe(2);
    // High-end phone is capped at High (desktop-only Ultra); DPR4 does not force Ultra.
    expect(profile.score).toBeLessThan(96);
  });

  it('never renders a DPR 3.5-4 screen at native 4x: caps per preset and scales dynamically', () => {
    expect(computeResolution(4, 'low', 1)).toBe(1);
    expect(computeResolution(4, 'medium', 1)).toBe(1.25);
    expect(computeResolution(4, 'high', 1)).toBe(2);
    expect(computeResolution(4, 'ultra', 1)).toBe(2.5);
    // adaptive steps down from any of them
    expect(computeResolution(4, 'high', 0.7)).toBe(1.4);
    expect(computeResolution(4, 'medium', 0.65)).toBe(0.81);
    expect(computeResolution(4, 'low', 0.6)).toBe(0.6);
    expect(computeResolution(4, 'high', 1)).toBeLessThan(4);
  });
});

describe('Q152 mobile HUD and paperdoll CSS safeguards', () => {
  it('replaces the full-screen portrait rotate wall with a small fading pill', () => {
    expect(styleCss).toContain('@keyframes q152-rotate-hint');
    const start = styleCss.indexOf('@keyframes q152-rotate-hint');
    const end = styleCss.indexOf('body.hud-compact .virtual-stick-container', start);
    const block = styleCss.slice(start, end);
    expect(block).toContain('#rotate');
    expect(block).toContain('border-radius: 999px');
    expect(block).toContain('animation: q152-rotate-hint');
    expect(block).not.toContain('inset: 0;');
    expect(block).not.toContain('background: rgba(8, 10, 14, 0.92)');
  });

  it('keeps the portrait virtual stick visible above the bottom bar', () => {
    const idx = styleCss.lastIndexOf('bottom: calc(128px + env(safe-area-inset-bottom));');
    expect(idx).toBeGreaterThan(-1);
    const around = styleCss.slice(Math.max(0, idx - 500), idx + 300);
    expect(around).toContain('(orientation: portrait) and (pointer: coarse)');
    expect(around).toContain('body.hud-compact .virtual-stick-container');
    expect(around).toContain('width: 120px');
    expect(around).toContain('height: 120px');
    // No portrait rule parks the stick with visibility hidden.
    expect(styleCss).not.toMatch(/orientation: portrait[^}]*\.virtual-stick-container\s*\{[^}]*visibility:\s*hidden/s);
  });

  it('keeps all compact touch controls at >=40-44px hit boxes', () => {
    expect(styleCss).toContain('body.hud-compact .btn-minimap-toggle');
    expect(gothicCss).toMatch(/\.btn-minimap-toggle::before\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s);
    expect(styleCss).toMatch(/body\.hud-compact \.belt-slot\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s);
    expect(styleCss).toMatch(/body\.hud-compact \.skill-slot\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s);
    expect(styleCss).toMatch(/body\.hud-compact \.bar > button,[\s\S]*?height:\s*44px;[\s\S]*?min-height:\s*44px;/);
  });

  it('makes the phone paperdoll large in portrait and as a sticky right column in landscape', () => {
    expect(styleCss).toContain('height: clamp(260px, 58dvh, 640px);');
    expect(styleCss).toMatch(
      /@media \(orientation: landscape\) and \(pointer: coarse\) and \(max-width: 1180px\)[\s\S]*?"gear portrait"[\s\S]*?"belt portrait"[\s\S]*?"pack portrait"/,
    );
    expect(styleCss).toMatch(/body #sheet\.sheet \.hero-portrait-panel \{[\s\S]*?position:\s*sticky;[\s\S]*?width:\s*clamp\(190px, 33vw, 420px\);/);
    expect(styleCss).toMatch(/body #sheet\.sheet \.hero-doll \.doll-stack \{[\s\S]*?width:\s*min\(100cqw, calc\(100cqh \* 597 \/ 800\)\);/);
    // Portrait art keeps its natural aspect and full-quality interpolation.
    expect(styleCss).toMatch(/body #sheet\.sheet \.hero-doll \.doll-stack img \{\s*image-rendering:\s*auto;\s*\}/);
  });

  it('does not lower the DOM paperdoll detail from the canvas quality preset', () => {
    expect(styleCss).not.toMatch(/data-graphics-preset[^}]*\.hero-doll/);
    expect(styleCss).not.toMatch(/\.hero-doll[^}]*data-graphics-mode/);
    // No CSS rule couples the paperdoll to the HUD compact/quality classes.
    const dollRules = styleCss.match(/[^{}]*hero-doll[^{}]*\{[^}]*\}/g) ?? [];
    expect(dollRules.length).toBeGreaterThan(0);
    for (const rule of dollRules) {
      const normalized = rule.replace(/\s+/g, ' ');
      expect(normalized).not.toContain('hud-compact');
      expect(normalized).not.toContain('image-rendering: pixelated');
      expect(normalized).not.toMatch(/filter: (?!none\b)/);
      expect(normalized).not.toMatch(/opacity: 0(?![.\d])/);
    }
  });
});
