import { describe, expect, it } from 'vitest';
import { paket20Clip, paket20FrameIndex } from '../src/sprites/paket20-hero';
import { secondaryMotion } from '../src/sprites/units';

describe('Lyra calm idle & no attack sway', () => {
  it('uses a calm idle ticksPerFrame (>= 12) for both heroine and hero', () => {
    const femaleIdle = paket20Clip('female', 'idle');
    const maleIdle = paket20Clip('male', 'idle');
    expect(femaleIdle.ticksPerFrame).toBeGreaterThanOrEqual(12);
    expect(maleIdle.ticksPerFrame).toBeGreaterThanOrEqual(12);
  });

  it('keeps idle frame steady across short tick intervals', () => {
    const clip = paket20Clip('female', 'idle');
    expect(paket20FrameIndex('idle', clip, false, 0, 0, 'stand')).toBe(0);
    expect(paket20FrameIndex('idle', clip, false, 0, 6, 'stand')).toBe(0);
    expect(paket20FrameIndex('idle', clip, false, 0, clip.ticksPerFrame, 'stand')).toBe(1);
  });

  it('keeps secondaryMotion stand breathing subtle', () => {
    const m = secondaryMotion({ clip: 'stand', frame: 0 }, 10, false, 0);
    expect(Math.abs(m.scaleX - 1)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(m.scaleY - 1)).toBeLessThanOrEqual(0.02);
  });
});
