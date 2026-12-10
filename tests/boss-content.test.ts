import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './setup';
import {
  bossDropLine,
  bossPhaseAtHp,
  loadMissionContent,
  type BossContent,
} from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

interface BossDef extends BossContent {
  mission: string;
}

const bosses = read<Record<string, BossDef>>('bosses.json');

describe('boss phases from bosses.json', () => {
  it('opens the phase whose hp_pct threshold was last crossed', () => {
    const morvessa = bosses['morvessa'];
    expect(morvessa.phases.map((p) => p.hp_pct)).toEqual([100, 66, 33, 10]);
    // Above every threshold -> no authored phase yet.
    expect(bossPhaseAtHp(morvessa.phases, 100)).toBe(0);
    expect(bossPhaseAtHp(morvessa.phases, 80)).toBe(0);
    expect(bossPhaseAtHp(morvessa.phases, 66)).toBe(1);
    expect(bossPhaseAtHp(morvessa.phases, 40)).toBe(1);
    expect(bossPhaseAtHp(morvessa.phases, 33)).toBe(2);
    expect(bossPhaseAtHp(morvessa.phases, 9)).toBe(3);
  });

  it('keeps a single-threshold boss on its base behaviour until the threshold', () => {
    const velen = bosses['velen'];
    expect(velen.phases.map((p) => p.hp_pct)).toEqual([50]);
    expect(bossPhaseAtHp(velen.phases, 100)).toBe(-1);
    expect(bossPhaseAtHp(velen.phases, 51)).toBe(-1);
    expect(bossPhaseAtHp(velen.phases, 50)).toBe(0);
  });

  it('ignores threshold order and still picks the lowest crossed one', () => {
    const phases = [{ hp_pct: 33 }, { hp_pct: 66 }, { hp_pct: 10 }];
    expect(bossPhaseAtHp(phases, 50)).toBe(1);
    expect(bossPhaseAtHp(phases, 5)).toBe(2);
  });
});

describe('boss loot_flavor drop line', () => {
  it('combines the boss title with the authored flavour text', () => {
    const morvessa = bosses['morvessa'];
    const line = bossDropLine(morvessa);
    expect(line).toContain(morvessa.title);
    expect(line).toContain(morvessa.loot_flavor!);
  });

  it('returns null when a boss has no flavour text', () => {
    expect(bossDropLine({ id: 'x', phases: [] })).toBeNull();
  });
});

// The real content files behind the fetches the mission loader performs.
beforeAll(() => {
  vi.stubGlobal('fetch', async (input: unknown) => {
    const url = String(input);
    const path = url.includes('/data/content/')
      ? resolve(CONTENT, url.split('/data/content/')[1])
      : resolve(ROOT, 'public', 'data', url.split('/data/')[1] ?? '');
    try {
      const data = JSON.parse(readFileSync(path, 'utf8')) as unknown;
      return { ok: true, json: async () => data } as Response;
    } catch {
      return { ok: false, status: 404, json: async () => null } as Response;
    }
  });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe('mission loader surfaces boss phases and loot flavour', () => {
  const MISSION_BOSSES = [
    'm01-blood-at-the-ford',
    'm11-ashbrook-retreat',
    'm16-wardstone-rupture',
    'm23-fork-of-spears',
    'm45-crown-of-order',
    'm46-ember-reckoning',
  ];

  it.each(MISSION_BOSSES)('%s carries the authored phases and loot_flavor', async (mission) => {
    const content = await loadMissionContent(null, mission);
    expect(content, `no mission content for ${mission}`).not.toBeNull();
    const boss = content!.boss;
    expect(boss, `no boss content for ${mission}`).toBeDefined();
    const authored = Object.values(bosses).find((b) => b.mission === mission)!;
    expect(boss!.id).toBe(authored.id);
    expect(boss!.phases).toEqual(authored.phases);
    expect(boss!.loot_flavor).toBe(authored.loot_flavor);
    expect(boss!.phases.length).toBeGreaterThan(0);
    expect(boss!.loot_flavor?.length ?? 0).toBeGreaterThan(10);
  });

  it('finds the runtime phase for the boss at low health', async () => {
    const content = await loadMissionContent(null, 'm45-crown-of-order');
    const boss = content!.boss!;
    expect(boss.id).toBe('arch-warden-korrath');
    expect(bossPhaseAtHp(boss.phases, 5)).toBe(boss.phases.length - 1);
    expect(bossDropLine(boss)).toContain(boss.loot_flavor!);
  });
});
