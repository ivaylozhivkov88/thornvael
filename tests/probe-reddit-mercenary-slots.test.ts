import { describe, expect, it } from 'vitest';
import { MERC_CAP } from '../src/party';
import {
  clampMercenaryCount,
  clampMercenaryRoster,
  describeSlots,
  isMercenaryFull,
  mercenarySlotLimit,
  MERCENARY_BASELINE_SLOTS,
  MERCENARY_SLOT_HARD_MAX,
  REDDIT_MERCENARY_SLOTS,
} from '../src/mercenary-slots';

describe('mercenary slots with the probe off (baseline)', () => {
  it('allows exactly the shipped cap - one mercenary', () => {
    expect(MERCENARY_BASELINE_SLOTS).toBe(MERC_CAP);
    expect(MERC_CAP).toBe(1);
    expect(mercenarySlotLimit()).toBe(1);
    expect(mercenarySlotLimit(false)).toBe(1);
  });

  it('clamps every roster to that cap, identically to today', () => {
    expect(clampMercenaryCount(0)).toBe(0);
    expect(clampMercenaryCount(1)).toBe(1);
    expect(clampMercenaryCount(2)).toBe(1);
    expect(clampMercenaryCount(4)).toBe(1);
    expect(clampMercenaryCount(1.9)).toBe(1);
    expect(clampMercenaryCount(-3)).toBe(0);
    expect(clampMercenaryCount(Number.NaN)).toBe(0);
    expect(clampMercenaryCount(Number.POSITIVE_INFINITY)).toBe(1);
  });

  it('reports full the moment the single slot is taken', () => {
    expect(isMercenaryFull(0)).toBe(false);
    expect(isMercenaryFull(1)).toBe(true);
    expect(isMercenaryFull(5)).toBe(true);
  });

  it('describes the shipped 1-slot HUD row', () => {
    expect(describeSlots(0)).toEqual({ max: 1, used: 0, free: 1, full: false, label: '0/1' });
    expect(describeSlots(1)).toEqual({ max: 1, used: 1, free: 0, full: true, label: '1/1' });
    expect(describeSlots(6)).toEqual({ max: 1, used: 1, free: 0, full: true, label: '1/1' });
  });

  it('keeps only the first of a roster without touching the input', () => {
    const roster = [11, 12, 13];
    expect(clampMercenaryRoster(roster)).toEqual([11]);
    expect(roster).toEqual([11, 12, 13]);
  });
});

describe('mercenary slots with the probe on', () => {
  it('uses the probe slot count, still as a hard cap', () => {
    expect(REDDIT_MERCENARY_SLOTS).toBe(2);
    expect(mercenarySlotLimit(true)).toBe(2);
    expect(mercenarySlotLimit(true)).toBeLessThanOrEqual(MERCENARY_SLOT_HARD_MAX);
  });

  it('clamps a four-body roster down to the slots', () => {
    expect(clampMercenaryCount(4, true)).toBe(2);
    expect(clampMercenaryCount(2, true)).toBe(2);
    expect(clampMercenaryCount(1, true)).toBe(1);
    expect(clampMercenaryCount(0, true)).toBe(0);
    expect(clampMercenaryRoster([11, 12, 13, 14], true)).toEqual([11, 12]);
  });

  it('is full only once both slots are taken', () => {
    expect(isMercenaryFull(1, true)).toBe(false);
    expect(isMercenaryFull(2, true)).toBe(true);
    expect(isMercenaryFull(9, true)).toBe(true);
  });

  it('describes the probe HUD row', () => {
    expect(describeSlots(4, true)).toEqual({ max: 2, used: 2, free: 0, full: true, label: '2/2' });
    expect(describeSlots(1, true)).toEqual({ max: 2, used: 1, free: 1, full: false, label: '1/2' });
  });

  it('stays out of the way unless asked: default arguments are the baseline', () => {
    for (const n of [0, 1, 2, 7]) {
      expect(clampMercenaryCount(n)).toBe(clampMercenaryCount(n, false));
      expect(describeSlots(n)).toEqual(describeSlots(n, false));
      expect(isMercenaryFull(n)).toBe(isMercenaryFull(n, false));
    }
  });
});

describe('mercenary slot helpers are pure', () => {
  it('returns the same answer for the same input across calls', () => {
    for (let i = 0; i < 3; i++) {
      expect(describeSlots(3, true)).toEqual({ max: 2, used: 2, free: 0, full: true, label: '2/2' });
      expect(describeSlots(3, false)).toEqual({ max: 1, used: 1, free: 0, full: true, label: '1/1' });
    }
  });

  it('exposes no mutable module state', () => {
    const a = describeSlots(1, true);
    // @ts-expect-error - the result is documented as read-only data
    a.used = 99;
    expect(describeSlots(1, true).used).toBe(1);
  });
});
