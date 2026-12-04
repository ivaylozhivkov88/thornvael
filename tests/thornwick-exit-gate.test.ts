import { describe, expect, it } from 'vitest';
import map from '../src/missions/thornwick-market.map.json';

describe('Thornwick Market is a safe hub that ends at the east gate', () => {
  const m = map as unknown as { units: { team: number; x: number; y: number; group?: number }[]; regions: { name: string; x1: number; y1: number; x2: number; y2: number }[]; triggers: { id: string; conds: { a: { k: string; a: number[] } }[]; acts: { k: string }[] }[] };
  it('keeps its hunt targets but no longer ends on clearing them', () => {
    expect(m.units.filter((u) => u.team === 1).length).toBeGreaterThan(0);
    expect(m.triggers.some((t) => t.id === 'cleared')).toBe(false);
  });
  it('keeps every hostile outside the town box', () => {
    const town = m.regions.find((x) => x.name === 'town-thornwick')!;
    const inside = m.units.filter(
      (u) => u.team === 1 && u.x >= town.x1 && u.x <= town.x2 && u.y >= town.y1 && u.y <= town.y2,
    );
    expect(inside).toHaveLength(0);
  });
  it('wins when the hero enters the exit-gate box', () => {
    const r = m.regions.find((x) => x.name === 'exit-gate')!;
    const t = m.triggers.find((x) => x.id === 'exit-gate')!;
    expect(t.conds[0].a).toEqual({ k: 'unitInBox', a: [0, r.x1, r.y1, r.x2, r.y2] });
    expect(t.acts.map((a) => a.k)).toEqual(['setSub', 'win']);
  });
});
