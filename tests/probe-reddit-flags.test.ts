import { describe, expect, it } from 'vitest';
import {
  activeProbeNames,
  isRedditProbeEnabled,
  REDDIT_PALETTE_PROBE,
  REDDIT_PALETTE_PROBE_VALUE,
  REDDIT_PROBE_PARAM,
} from '../src/probe-flags';

describe('reddit palette probe flag', () => {
  it('ships off', () => {
    expect(REDDIT_PALETTE_PROBE).toBe(false);
    expect(REDDIT_PROBE_PARAM).toBe('probe');
    expect(REDDIT_PALETTE_PROBE_VALUE).toBe('reddit-palette');
  });

  it('is off when there is no query at all (node has no window or location)', () => {
    expect(typeof window).toBe('undefined');
    expect(isRedditProbeEnabled()).toBe(false);
    expect(isRedditProbeEnabled('')).toBe(false);
  });

  it('turns on only for the exact probe name', () => {
    expect(isRedditProbeEnabled('?probe=reddit-palette')).toBe(true);
    expect(isRedditProbeEnabled('probe=reddit-palette')).toBe(true);
    expect(isRedditProbeEnabled('?mission=act1-world&probe=reddit-palette&playtest=1')).toBe(true);
    expect(isRedditProbeEnabled('?probe=other')).toBe(false);
    expect(isRedditProbeEnabled('?probe=reddit')).toBe(false);
    expect(isRedditProbeEnabled('?probe=')).toBe(false);
    expect(isRedditProbeEnabled('?mission=act1-world')).toBe(false);
  });

  it('accepts a comma-separated probe list and trims/lowercases entries', () => {
    expect(isRedditProbeEnabled('?probe=reddit-palette,other')).toBe(true);
    expect(isRedditProbeEnabled('?probe=other, reddit-palette')).toBe(true);
    expect(isRedditProbeEnabled('?probe=Reddit-Palette')).toBe(true);
    expect(isRedditProbeEnabled('?probe=reddit-palette,reddit-palette')).toBe(true);
  });

  it('keeps the parameter name case-sensitive, like every other URL param', () => {
    expect(isRedditProbeEnabled('?PROBE=reddit-palette')).toBe(false);
  });

  it('lists the active probe names for diagnostics', () => {
    expect(activeProbeNames('')).toEqual([]);
    expect(activeProbeNames('?probe=zzz,reddit-palette')).toEqual(['reddit-palette', 'zzz']);
  });

  it('leaves the global scope untouched when consulted', () => {
    isRedditProbeEnabled('?probe=reddit-palette');
    expect('window' in globalThis).toBe(false);
    expect('location' in globalThis).toBe(false);
  });
});
