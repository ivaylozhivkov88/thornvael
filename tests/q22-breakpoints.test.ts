import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import {
  FCR_BREAKPOINTS,
  FHR_BREAKPOINTS,
  fcrBreakpointStatus,
  fhrBreakpointStatus,
  getFCRFrames,
  getFHRDurationFrames,
  getIASAttackCooldown,
  iasNextBreakpoint,
} from '../src/sim/mechanics';
import { createHero, derive } from '../src/sim/hero';
import { ITEMS } from '../src/sim/items';
import { kitCls } from '../src/sim/item-types';

/**
 * Q22: the hero panel's speed/cast/recovery breakpoint lines are computed by
 * fcrBreakpointStatus/fhrBreakpointStatus/iasNextBreakpoint in mechanics.ts —
 * the same tables and cooldown formulas combat resolves with
 * (combat.ts getIASAttackCooldown, spells.ts getFCRCastCooldown,
 * combat.ts getFHRDurationTicks). This test sweeps the full stat ranges and
 * proves the UI-facing status can never drift from the combat formulas:
 * `now` equals the combat frame lookup everywhere, `nextAt` is the smallest
 * table step above the current value, and the IAS next-step search returns
 * the first percent where the real cooldown actually drops.
 */

describe('Q22: breakpoint status matches combat formulas', () => {
  it('FCR: now/next/missing agree with FCR_BREAKPOINTS + getFCRFrames for both kits, 0..320%', () => {
    const failures: string[] = [];
    for (const kit of [0, 1]) {
      const table = FCR_BREAKPOINTS[kit];
      for (let v = 0; v <= 320; v++) {
        const st = fcrBreakpointStatus(kit, v);
        if (st.now !== getFCRFrames(kit, v)) failures.push(`kit${kit} v=${v}: now ${st.now} != getFCRFrames ${getFCRFrames(kit, v)}`);
        const greater = table.map((b) => b.fcr).filter((x) => x > v).sort((a, b) => a - b);
        const expectNext = greater.length ? greater[0] : null;
        if (st.nextAt !== expectNext) failures.push(`kit${kit} v=${v}: nextAt ${st.nextAt} != ${expectNext}`);
        if (expectNext !== null) {
          const bp = table.find((b) => b.fcr === expectNext) as { fcr: number; frames: number };
          if (st.nextFrames !== bp.frames) failures.push(`kit${kit} v=${v}: nextFrames ${st.nextFrames} != ${bp.frames}`);
          if (st.missing !== expectNext - v) failures.push(`kit${kit} v=${v}: missing ${st.missing} != ${expectNext - v}`);
          if (!(getFCRFrames(kit, expectNext) < st.now)) failures.push(`kit${kit} v=${v}: next step does not improve frames`);
        } else if (st.missing !== null || st.nextFrames !== null) {
          failures.push(`kit${kit} v=${v}: top of table but next fields set`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('FHR: now/next/missing agree with FHR_BREAKPOINTS + getFHRDurationFrames for both kits, 0..320%', () => {
    const failures: string[] = [];
    for (const kit of [0, 1]) {
      const table = FHR_BREAKPOINTS[kit];
      for (let v = 0; v <= 320; v++) {
        const st = fhrBreakpointStatus(kit, v);
        if (st.now !== getFHRDurationFrames(kit, v)) failures.push(`kit${kit} v=${v}: now ${st.now} != ${getFHRDurationFrames(kit, v)}`);
        const greater = table.map((b) => b.fhr).filter((x) => x > v).sort((a, b) => a - b);
        const expectNext = greater.length ? greater[0] : null;
        if (st.nextAt !== expectNext) failures.push(`kit${kit} v=${v}: nextAt ${st.nextAt} != ${expectNext}`);
        if (expectNext !== null && st.missing !== expectNext - v) failures.push(`kit${kit} v=${v}: missing mismatch`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('IAS: next breakpoint is the first percent where the real cooldown drops (sweep by base cd)', () => {
    const failures: string[] = [];
    for (const baseCd of [8, 12, 20, 30, 45]) {
      for (let ias = 0; ias <= 250; ias++) {
        const got = iasNextBreakpoint(baseCd, ias);
        const cdNow = getIASAttackCooldown(baseCd, ias);
        // Independent brute-force expectation.
        let expectAt: number | null = null;
        for (let v = ias + 1; v <= ias + 600; v++) {
          if (getIASAttackCooldown(baseCd, v) < cdNow) {
            expectAt = v;
            break;
          }
        }
        if (expectAt === null) {
          if (got !== null) failures.push(`base${baseCd} ias=${ias}: expected null, got at=${got.at}`);
        } else if (!got || got.at !== expectAt || got.cdNow !== cdNow || got.cdNext !== getIASAttackCooldown(baseCd, expectAt)) {
          failures.push(`base${baseCd} ias=${ias}: got ${JSON.stringify(got)} want at=${expectAt}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('hero integration: derive() IAS/FCR/FHR feed the same status the panel shows', () => {
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    const hero = createHero(g.sim, 0, 2, false, 1);
    // Custom instances carrying known speed stats in three slots.
    const mk = (patch: Partial<(typeof ITEMS)[number]>): number => {
      const base = ITEMS.find((d) => d.kind === 0 && d.slot >= 0) ?? ITEMS[0];
      const inst = g.sim.createItemInstance(ITEMS.indexOf(base), 'magic', { ...base, ...patch });
      return inst.id;
    };
    hero.eq[0] = mk({ ias: 37 });
    hero.eq[2] = mk({ fcr: 63 });
    const d = derive(hero);
    expect(d.ias).toBeGreaterThanOrEqual(37);
    expect(d.fcr).toBeGreaterThanOrEqual(63);
    const kit = kitCls(hero.cls);
    const fcr = fcrBreakpointStatus(kit, Math.max(0, d.fcr));
    expect(fcr.now).toBe(getFCRFrames(kit, Math.max(0, d.fcr)));
    const fhr = fhrBreakpointStatus(kit, Math.max(0, d.fhr));
    expect(fhr.now).toBe(getFHRDurationFrames(kit, Math.max(0, d.fhr)));
    const ias = iasNextBreakpoint(30, Math.max(0, d.ias));
    if (ias) expect(getIASAttackCooldown(30, ias.at)).toBe(ias.cdNext);
  });
});
