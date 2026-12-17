import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ELITE_AFFIXES, EliteDirector, type EliteTickEvent } from '../src/sim/ai/elite-director';
import { ELITE_AFFIX_CATALOG } from '../src/sim/item-catalog';

/**
 * E8 (coordinator decision 2026-12-17): truth-marking, no rewiring. Every
 * EliteDirector affix is either consumed by live play (fire_aura strikes,
 * teleporting is FX-only) or explicitly catalog-only (fast/vampiric/shielded
 * whose accessor methods have no consumer in src). This guard fails if:
 *  - a rolled affix has no catalog entry, or a status changes silently;
 *  - live sim/mission code starts calling the dead accessors without the
 *    catalog being updated (the scan below pins the call graph);
 *  - the fire_aura event sim.ts strikes with stops being emitted.
 */

const readSrc = (rel: string): string => readFileSync(resolve(__dirname, rel), 'utf8');

describe('E8: EliteDirector affix catalog matches live consumers', () => {
  it('every rolled affix is catalogued with the pinned runtime status', () => {
    const failures: string[] = [];
    for (const id of ELITE_AFFIXES) {
      if (!ELITE_AFFIX_CATALOG.some((c) => c.id === id)) failures.push(`${id}: rolled but not in ELITE_AFFIX_CATALOG`);
    }
    const byId = new Map<string, string>(ELITE_AFFIX_CATALOG.map((c) => [c.id, c.status]));
    const expected: Record<string, string> = {
      fast: 'catalog-only',
      vampiric: 'catalog-only',
      shielded: 'catalog-only',
      teleporting: 'fx-only',
      fire_aura: 'active',
    };
    for (const [id, status] of Object.entries(expected)) {
      if (byId.get(id) !== status) failures.push(`${id}: status ${byId.get(id)} != pinned ${status}`);
    }
    expect(ELITE_AFFIX_CATALOG.length).toBe(ELITE_AFFIXES.length);
    expect(failures).toEqual([]);
  });

  it('descriptions do not promise effects live play does not apply', () => {
    const failures: string[] = [];
    for (const entry of ELITE_AFFIX_CATALOG) {
      if (entry.status === 'catalog-only' && !entry.description.includes('No consumer')) {
        failures.push(`${entry.id}: catalog-only description must state it has no consumer`);
      }
      if (entry.status === 'catalog-only' && entry.description.includes('Active:')) {
        failures.push(`${entry.id}: catalog-only entry claims an active effect`);
      }
      if (entry.status === 'fx-only' && !entry.description.includes('FX only')) {
        failures.push(`${entry.id}: fx-only description must say so`);
      }
    }
    const fire = ELITE_AFFIX_CATALOG.find((c) => c.id === 'fire_aura');
    if (!fire?.description.includes('2–8 fire')) failures.push('fire_aura: active description lost its runtime damage numbers');
    expect(failures).toEqual([]);
  });

  it('live paths call none of the catalog-only accessors (call-graph pin)', () => {
    // elite-director.ts itself is excluded: it defines the accessors. If live
    // code starts calling one, this test fails and the catalog status must be
    // revisited in the same change — that is the point of the pin.
    const liveFiles = ['../src/sim/sim.ts', '../src/sim/combat.ts', '../src/mission-runtime.ts', '../src/sim/bot.ts'];
    const failures: string[] = [];
    for (const rel of liveFiles) {
      const src = readSrc(rel);
      for (const dead of ['damageMember', 'onEliteDealDamage', 'getSpeedPct']) {
        if (src.includes(dead)) failures.push(`${rel}: now references ${dead} — update ELITE_AFFIX_CATALOG status in the same change`);
      }
    }
    // And the one real consumer must stay real: sim.ts strikes on fire_aura events.
    expect(readSrc('../src/sim/sim.ts')).toContain("ev.kind === 'fire_aura'");
    expect(failures).toEqual([]);
  });

  it('fire_aura emits its strike event next to the hero (director side of the live path)', () => {
    const dir = new EliteDirector(7);
    dir.spawnPack([{ id: 1, x: 0, y: 0, maxHp: 100 }], 1, ['fire_aura']);
    const events: EliteTickEvent[] = [];
    dir.step(0, 0, events);
    const hit = events.find((e) => e.kind === 'fire_aura');
    expect(hit).toBeTruthy();
    expect(hit?.amount).toBe(8);
  });

  it('teleporting moves only the director-side leader copy (the FX-only claim)', () => {
    const dir = new EliteDirector(11);
    const pack = dir.spawnPack([{ id: 1, x: 0, y: 0, maxHp: 100 }], 1, ['teleporting']);
    pack.members[0].hp = 10; // under half → teleport branch fires
    const events: EliteTickEvent[] = [];
    const far = 10 * 256;
    dir.step(far, 0, events);
    expect(events.some((e) => e.kind === 'teleport')).toBe(true);
    expect([pack.members[0].x, pack.members[0].y]).not.toEqual([0, 0]);
  });

  it('catalog-only accessors still work when called directly (marked unwired, not broken)', () => {
    const dir = new EliteDirector(3);
    const pack = dir.spawnPack([{ id: 1, x: 0, y: 0, maxHp: 100 }], 1, ['shielded', 'fast', 'vampiric']);
    expect(dir.getSpeedPct(pack.packId)).toBe(135);
    expect(dir.damageMember(pack.packId, 1, 30)).toBe(0); // ward (50 HP) absorbs all 30
    expect(pack.shieldHp).toBe(20);
    pack.members[0].hp = 50;
    expect(dir.onEliteDealDamage(pack.packId, 1, 100)).toBe(20); // 20% lifesteal heal, capped at maxHp
  });

  it('director remains deterministic and survives snapshot/restore', () => {
    const run = (dir: EliteDirector) => {
      for (let i = 0; i < 100; i++) dir.step(i * 37, i * 91);
      return dir.hash();
    };
    const a = new EliteDirector(99);
    a.spawnPack([{ id: 1, x: 0, y: 0, maxHp: 300 }], 2, ['fire_aura', 'shielded']);
    const b = new EliteDirector(99);
    b.spawnPack([{ id: 1, x: 0, y: 0, maxHp: 300 }], 2, ['fire_aura', 'shielded']);
    const snap = a.snapshot();
    const first = run(a);
    expect(run(b)).toBe(first);
    a.restore(snap);
    expect(run(a)).toBe(first);
  });
});
