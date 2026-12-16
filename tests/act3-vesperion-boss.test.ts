import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const bosses = read<Record<string, { id: string; mission: string; pre_fight: unknown[]; phases: unknown[]; death_scene: unknown[] }>>(
  'public/data/content/bosses.json',
);
const rosters = read<{ mission_rosters: { mission: string; boss: string | null }[] }>(
  'public/data/content/mission-rosters.json',
);
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const act3 = campaign.nodes.filter((n) => n.act === 3 && n.kind === 'mission').map((n) => n.id);

describe('T-034 piece 6: Vesperion is the second Act III boss before m35', () => {
  it('bosses.json Vesperion is bound to the Act III mission m34-clashing-banners, not the retired map key', () => {
    const v = bosses.vesperion;
    expect(v).toBeDefined();
    expect(v.id).toBe('vesperion');
    expect(v.mission).toBe('m34-clashing-banners');
    expect(act3).toContain(v.mission);
    expect(v.pre_fight.length).toBeGreaterThanOrEqual(2);
    expect(v.phases.length).toBeGreaterThanOrEqual(2);
    expect(v.death_scene.length).toBeGreaterThanOrEqual(2);
  });

  it('the m34 roster names Vesperion and m35 keeps Lord-Captain Korvus', () => {
    const m34 = rosters.mission_rosters.find((r) => r.mission === 'm34');
    const m35 = rosters.mission_rosters.find((r) => r.mission === 'm35');
    expect(m34?.boss).toBe('vesperion');
    expect(m35?.boss).toBe('pyre-marshal-kael');
  });
});
