import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeCutsceneScripts, scriptedScenesFor, type CutsceneScript } from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const scripts = read<CutsceneScript[]>('public/data/content/cutscene-scripts.json');
const campaign = read<{ nodes: { id: string; act?: number; kind?: string }[] }>('public/data/campaign.json');
const act3Missions = campaign.nodes.filter((n) => n.act === 3 && n.kind === 'mission').map((n) => n.id);
const normalized = normalizeCutsceneScripts(scripts, campaign.nodes);

const EXPECTED: Record<string, string> = {
  'cs-act3-drydock-liberation': 'm24-pledge-at-oakhaven',
  'cs-act3-field-hospital-vigil': 'm27-field-infirmary',
  'cs-act3-sunken-citadel-tide': 'm28-sunken-citadel',
  'cs-act3-vane-vault-breach': 'm33-high-stakes-gambit',
  'cs-act3-vesperion-wreck-shrine': 'm34-clashing-banners',
  'cs-act3-harborwatch-boarding': 'm35-burning-harbor',
};

describe('T-034 piece 3: all six Act III scripted scenes are bound to missions', () => {
  it('keeps all six Act III records through normalizeCutsceneScripts', () => {
    const kept = normalized.filter((s) => s.id.startsWith('cs-act3-'));
    expect(kept.map((s) => s.id).sort()).toEqual(Object.keys(EXPECTED).sort());
  });

  it('binds each scene to its Act III mission with timing intro and non-empty lines', () => {
    for (const [id, mission] of Object.entries(EXPECTED)) {
      const scene = normalized.find((s) => s.id === id)!;
      expect(scene, id).toBeDefined();
      expect(scene.mission, id).toBe(mission);
      expect(act3Missions, `${id} mission`).toContain(mission);
      expect(scene.timing, id).toBe('intro');
      expect(scene.lines.length, id).toBeGreaterThanOrEqual(4);
      expect(scriptedScenesFor(normalized, mission, 'intro').some((s) => s.id === id), `${id} resolved for ${mission}`).toBe(true);
    }
  });

  it('no Act III script record is missing a mission or timing anymore', () => {
    const act3Raw = scripts.filter((s) => s.act === 3);
    expect(act3Raw).toHaveLength(6);
    for (const s of act3Raw) {
      expect(s.mission, s.id).toBeTruthy();
      expect(s.timing, s.id).toBe('intro');
    }
  });
});
