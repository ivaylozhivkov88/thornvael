import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const missions = read<
  Record<
    string,
    {
      intro_scene?: { speaker: string; line: string }[];
      milestones?: { trigger: string; speaker: string; line: string }[];
      victory_epilogue?: { speaker: string; line: string }[];
      ledger_line?: string;
    }
  >
>('public/data/content/missions.json');

describe('T-034 piece 5: Act III story beats — m30 feed our own, m34 banner', () => {
  it('m30 Starved Bastion opens the company stores for Highgate before taking enemy grain', () => {
    const m30 = missions['m30-starved-bastion'];
    const intro = (m30.intro_scene ?? []).map((s) => s.line).join(' ');
    expect(intro).toMatch(/our own/i);
    expect(intro).toMatch(/feed our own|feed Highgate|Highgate's garrison/i);
    const epi = (m30.victory_epilogue ?? []).map((s) => s.line).join(' ');
    expect(epi).toMatch(/our own packs|who we fed first/i);
    const milestones = (m30.milestones ?? []).map((s) => s.line).join(' ');
    expect(milestones).toMatch(/our packs|Highgate/i);
    expect(m30.ledger_line?.length ?? 0).toBeGreaterThan(30);
  });

  it('m34 Clashing Banners brings both rival standards down and raises the company colours', () => {
    const m34 = missions['m34-clashing-banners'];
    const intro = (m34.intro_scene ?? []).map((s) => s.line).join(' ');
    expect(intro).toMatch(/Ironclad/i);
    expect(intro).toMatch(/Ashen/i);
    expect(intro).toMatch(/our own colours|banner/i);
    const milestones = (m34.milestones ?? []).map((s) => s.line).join(' ');
    expect(milestones).toMatch(/standards|our colours/i);
    const epi = (m34.victory_epilogue ?? []).map((s) => s.line).join(' ');
    expect(epi).toMatch(/Our banner flies|our colours/i);
    expect(m34.ledger_line?.length ?? 0).toBeGreaterThan(24);
  });
});
