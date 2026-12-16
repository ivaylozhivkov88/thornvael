import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeCutsceneScripts, scriptedScenesFor, type CutsceneScript } from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const scripts = read<CutsceneScript[]>('public/data/content/cutscene-scripts.json');
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const act4Missions = campaign.nodes.filter((n) => n.act === 4 && n.kind === 'mission').map((n) => n.id);
const normalized = normalizeCutsceneScripts(scripts, campaign.nodes);

const EXPECTED: Record<string, string> = {
  'cs-act4-fissure-forging': 'm36-heartland-march',
  'cs-act4-obsidian-beacons': 'm37-shattered-beacons',
  'cs-act4-elias-syllabus': 'm39-flight-of-malrik',
  'cs-act4-gauntlet-portcullis': 'm41-gauntlet-of-iron',
  'cs-act4-threshold-catacombs': 'm44-threshold-choice',
  'cs-act4-obsidian-dais-confrontation': 'm45-crown-of-order',
};

describe('T-035 piece 3: all six Act IV scripted scenes are bound to missions', () => {
  it('keeps all six Act IV records through normalizeCutsceneScripts', () => {
    const kept = normalized.filter((s) => s.id.startsWith('cs-act4-'));
    expect(kept.map((s) => s.id).sort()).toEqual(Object.keys(EXPECTED).sort());
  });

  it('binds each scene to its Act IV mission with timing intro and non-empty lines', () => {
    for (const [id, mission] of Object.entries(EXPECTED)) {
      const scene = normalized.find((s) => s.id === id)!;
      expect(scene, id).toBeDefined();
      expect(scene.mission, id).toBe(mission);
      expect(act4Missions, `${id} mission`).toContain(mission);
      expect(scene.timing, id).toBe('intro');
      expect(scene.lines.length, id).toBeGreaterThanOrEqual(4);
      expect(scriptedScenesFor(normalized, mission, 'intro').some((s) => s.id === id), `${id} resolved for ${mission}`).toBe(true);
    }
  });

  it('no Act IV script record is missing a mission or timing anymore', () => {
    const act4Raw = scripts.filter((s) => s.act === 4);
    expect(act4Raw).toHaveLength(6);
    for (const s of act4Raw) {
      expect(s.mission, s.id).toBeTruthy();
      expect(s.timing, s.id).toBe('intro');
    }
  });
});
