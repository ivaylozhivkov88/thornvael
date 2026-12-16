import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const bosses = read<
  Record<string, { id: string; title: string; mission: string; pre_fight: { speaker: string; line: string }[]; phases: unknown[]; death_scene: unknown[]; hero_reaction?: string; loot_flavor?: string }>
>('public/data/content/bosses.json');
const rosters = read<{ mission_rosters: { mission: string; boss: string | null }[] }>(
  'public/data/content/mission-rosters.json',
);
const missions = read<Record<string, { intro_scene?: { speaker: string; line: string }[]; optional_choice?: { flag_a: string } }>>(
  'public/data/content/missions.json',
);
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');

describe('T-034 piece 7: Baron Vane is the m33 boss', () => {
  it('bosses.json carries Baron Vane bound to m33-high-stakes-gambit', () => {
    const v = bosses['baron-vane'];
    expect(v).toBeDefined();
    expect(v.id).toBe('baron-vane');
    expect(v.mission).toBe('m33-high-stakes-gambit');
    expect(campaign.nodes.some((n) => n.id === v.mission && n.act === 3 && n.kind === 'mission')).toBe(true);
    expect(v.title).toMatch(/Baron/i);
    expect(v.pre_fight.some((s) => s.speaker === 'baron-vane')).toBe(true);
    expect(v.pre_fight.length).toBeGreaterThanOrEqual(4);
    expect(v.phases.length).toBeGreaterThanOrEqual(2);
    expect(v.death_scene.length).toBeGreaterThanOrEqual(2);
    expect(v.hero_reaction?.length ?? 0).toBeGreaterThan(10);
    expect(v.loot_flavor?.length ?? 0).toBeGreaterThan(10);
  });

  it('the m33 roster names Baron Vane and the previous unbacked captain-draven is gone', () => {
    const m33 = rosters.mission_rosters.find((r) => r.mission === 'm33');
    expect(m33?.boss).toBe('baron-vane');
    expect(rosters.mission_rosters.some((r) => r.boss === 'captain-draven')).toBe(false);
  });

  it('the m33 field scene names Baron Vane and the real choice survives', () => {
    const m33 = missions['m33-high-stakes-gambit'];
    expect((m33.intro_scene ?? []).map((s) => s.line).join(' ')).toMatch(/Baron Vane/);
    expect(m33.optional_choice?.flag_a).toBe('m33-cracked-crypts');
  });
});
