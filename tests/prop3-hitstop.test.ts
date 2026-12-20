import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CombatFeelSystem, HIT_STOP, resolveHitStopMs } from '../src/feel';

/**
 * PROP3 (Prophecia lesson 3): hit-stop / weight of a hit.
 * Heavy/crit hits briefly freeze the sim clock (which also freezes the SPR2/SPR3
 * tick-driven animation and hit flash); light hits never freeze; reduced motion
 * disables the freeze and low quality caps it to 2 frames.
 */

const root = resolve(__dirname, '..');
const feelSrc = readFileSync(resolve(root, 'src/feel.ts'), 'utf8');
const renderSrc = readFileSync(resolve(root, 'src/render.ts'), 'utf8');
const mainSrc = readFileSync(resolve(root, 'src/main.ts'), 'utf8');

describe('PROP3: hit-stop tuning', () => {
  it('resolves heavy/crit freeze lengths under 40-85ms on high quality', () => {
    expect(HIT_STOP.critMs).toBe(85);
    expect(HIT_STOP.heavyMs).toBe(55);
    expect(HIT_STOP.bossDeathMs).toBe(70);
    expect(resolveHitStopMs('crit', { quality: 'high' })).toBe(85);
    expect(resolveHitStopMs('heavy', { quality: 'high' })).toBe(55);
    expect(resolveHitStopMs('critFloater', { quality: 'high' })).toBe(45);
    expect(resolveHitStopMs('bossDeath', { quality: 'high' })).toBe(70);
  });

  it('caps the freeze to 2 frames on low quality and disables it under reduced motion', () => {
    expect(resolveHitStopMs('crit', { quality: 'low' })).toBe(HIT_STOP.lowQualityCapMs);
    expect(resolveHitStopMs('heavy', { quality: 'low' })).toBe(HIT_STOP.lowQualityCapMs);
    expect(resolveHitStopMs('bossDeath', { quality: 'low' })).toBe(33);
    expect(resolveHitStopMs('crit', { quality: 'high', reducedMotion: true })).toBe(0);
    expect(resolveHitStopMs('heavy', { quality: 'low', reducedMotion: true })).toBe(0);
  });

  it('a heavy hit freezes for exactly 55ms and expires on time', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    expect(feel.isFrozen(1000)).toBe(false);
    expect(feel.triggerHitStop(HIT_STOP.heavyMs, 1000)).toBe(55);
    expect(feel.isFrozen(1054)).toBe(true);
    expect(feel.isFrozen(1055)).toBe(false);
  });

  it('a crit hit freezes for exactly 85ms; same-frame hits do not stack', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    expect(feel.triggerHitStop(HIT_STOP.heavyMs, 1000)).toBe(55);
    expect(feel.triggerHitStop(HIT_STOP.critMs, 1000)).toBe(85);
    expect(feel.isFrozen(1084)).toBe(true);
    expect(feel.isFrozen(1085)).toBe(false);
  });

  it('light hits never freeze', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    expect(feel.triggerHitStop(0, 1000)).toBe(0);
    expect(feel.isFrozen(1000)).toBe(false);
    expect(feel.isFrozen(1001)).toBe(false);
  });

  it('low quality caps the felt freeze to 33ms', () => {
    const feel = new CombatFeelSystem(32, 32, 'low');
    expect(feel.hitStopMs('crit')).toBe(33);
    expect(feel.triggerHitStop(HIT_STOP.critMs, 1000)).toBe(33);
    expect(feel.isFrozen(1032)).toBe(true);
    expect(feel.isFrozen(1034)).toBe(false);
  });

  it('reduced motion disables new freezes and clears an active one', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    feel.triggerHitStop(HIT_STOP.critMs, 1000);
    expect(feel.isFrozen(1050)).toBe(true);

    feel.setReducedMotion(true);
    expect(feel.hitStopMs('crit')).toBe(0);
    expect(feel.isFrozen(1001)).toBe(false);
    expect(feel.triggerHitStop(HIT_STOP.critMs, 2000)).toBe(0);
    expect(feel.isFrozen(2001)).toBe(false);

    // Turning it back off does not resurrect the cleared freeze.
    feel.setReducedMotion(false);
    expect(feel.isFrozen(2001)).toBe(false);
  });

  it('crit damage floater hit-stop obeys reduced motion and quality', () => {
    const feel = new CombatFeelSystem(32, 32, 'high');
    feel.setReducedMotion(true);
    feel.addDamageFloater('45!', 100, 100, 0xffd700, true, false, 1000);
    expect(feel.isFrozen(1001)).toBe(false);

    const low = new CombatFeelSystem(32, 32, 'low');
    low.addDamageFloater('45!', 100, 100, 0xffd700, true, false, 1000);
    expect(low.isFrozen(1032)).toBe(true);
    expect(low.isFrozen(1034)).toBe(false);
  });

  it('is wired: render.ts uses the shared constants and main.ts gates the sim clock on isFrozen', () => {
    expect(feelSrc).toContain('export const HIT_STOP = {');
    expect(feelSrc).not.toContain('triggerHitStop(85');
    expect(feelSrc).not.toContain('triggerHitStop(55');
    expect(renderSrc).toContain("import { CombatFeelSystem, HIT_STOP } from './feel';");
    expect(renderSrc).toContain('this.feel?.triggerHitStop(HIT_STOP.critMs, now);');
    expect(renderSrc).toContain('this.feel?.triggerHitStop(HIT_STOP.heavyMs, now);');
    expect(renderSrc).not.toContain('triggerHitStop(85');
    expect(renderSrc).not.toContain('triggerHitStop(55');
    expect(mainSrc).toContain('if (!renderer.feel.isFrozen(now)) {');
    expect(mainSrc).toContain('feel: () => renderer.feel,');
    expect(mainSrc).not.toContain('stepHitStopFrame');
  });
});
