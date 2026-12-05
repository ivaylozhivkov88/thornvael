import { describe, expect, it } from 'vitest';
import {
  CITY_QUEST_BARK_ZONE,
  CITY_QUEST_BARKS,
  cityQuestBarks,
} from '../src/city-quest-barks';

/** A-14: the Thornwick city quest flags must be read by code — the m03 barks. */
describe('city quest barks on entering m03', () => {
  it('fires the bark for a completed city quest', () => {
    const barks = cityQuestBarks({ flag_toll_restored: true }, CITY_QUEST_BARK_ZONE);
    expect(barks).toHaveLength(1);
    expect(barks[0].flag).toBe('flag_toll_restored');
    expect(barks[0].line).toContain('toll ledger');
  });

  it('does not fire without its flag', () => {
    expect(cityQuestBarks({}, CITY_QUEST_BARK_ZONE)).toEqual([]);
    expect(cityQuestBarks(undefined, CITY_QUEST_BARK_ZONE)).toEqual([]);
    expect(cityQuestBarks({ flag_toll_restored: false }, CITY_QUEST_BARK_ZONE)).toEqual([]);
  });

  it('only answers for m03', () => {
    expect(cityQuestBarks({ flag_toll_restored: true }, 'm01-outskirts')).toEqual([]);
    expect(cityQuestBarks({ flag_toll_restored: true }, 'm03')).toHaveLength(1);
  });

  it('can show one line per completed city quest, in fixed order', () => {
    const barks = cityQuestBarks(
      { flag_ferry_rights: true, flag_bailiff_robbed: true, flag_toll_kept: true },
      CITY_QUEST_BARK_ZONE,
    );
    expect(barks.map((b) => b.flag)).toEqual([
      'flag_toll_kept',
      'flag_bailiff_robbed',
      'flag_ferry_rights',
    ]);
  });

  it('every declared bark is unique and text-only', () => {
    const flags = CITY_QUEST_BARKS.map((b) => b.flag);
    expect(new Set(flags).size).toBe(flags.length);
    for (const bark of CITY_QUEST_BARKS) {
      expect(bark.line.trim().length).toBeGreaterThan(0);
      expect(bark.line).not.toMatch(/[<>]/);
    }
  });
});
