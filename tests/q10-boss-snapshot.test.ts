import { describe, expect, it } from 'vitest';
import { BOSS_PROFILES, BossPhaseController, type BossTickEvent, type CampaignBossId } from '../src/sim/ai/boss-phases';

describe('Q10 boss phase snapshots', () => {
  it.each(Object.keys(BOSS_PROFILES) as CampaignBossId[])('restores %s during a telegraph', id => {
    const boss = new BossPhaseController(id, 1000, 123);
    boss.damageBoss(500);
    for (let i = 0; i <= BOSS_PROFILES[id].hazardCooldown; i++) boss.step(1000, 2000);
    expect(boss.encounter.phase).toBe(2);
    expect(boss.hazards.length).toBeGreaterThan(0);
    const snapshot = JSON.parse(JSON.stringify(boss.snapshot()));
    const advance = (controller: BossPhaseController) => {
      const events: BossTickEvent[] = [];
      controller.damageBoss(300, events);
      for (let i = 0; i < 250; i++) controller.step(1000, 2000, events);
      return { events, state: controller.snapshot() };
    };
    const expected = advance(boss);
    boss.restore(snapshot);
    expect(advance(boss)).toEqual(expected);
    boss.damageBoss(1000);
    expect(boss.encounter.defeated).toBe(true);
  });
});
