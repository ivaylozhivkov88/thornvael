import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  loadMissionContent,
  normalizeCutsceneScripts,
  scriptedScenesFor,
  type CutsceneScript,
} from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

interface CampaignNode {
  id: string;
  act?: number;
  kind?: string;
}

const scripts = read<CutsceneScript[]>('cutscene-scripts.json');
const campaign = JSON.parse(
  readFileSync(resolve(ROOT, 'public', 'data', 'campaign.json'), 'utf8'),
) as { nodes: CampaignNode[] };

const act2Scripts = scripts.filter((s) => s.act === 2);
const act2Missions = campaign.nodes.filter((n) => n.act === 2 && n.kind === 'mission').map((n) => n.id);
const normalized = normalizeCutsceneScripts(scripts, campaign.nodes);

/** Every Act II mission that is supposed to open on a scripted beat in this wave. */
const SCRIPTED_ACT2_MISSIONS = [
  'm12-redmarsh-border',
  'm13-twin-passes',
  'm14-scattered-scouts',
  'm15-outpost-palisade',
  'm16-wardstone-rupture',
  'm17-mire-convoy',
  'm20-deep-quarry',
  'm21-lean-garrison',
  'm22-fleeing-column',
  'm23-fork-of-spears',
];

/** Missions whose opening is carried by mission-texts/bosses.json instead of a cutscene script. */
const UNSCRIPTED_ACT2_MISSIONS = ['m18-granary-raid', 'm19-hexer-capture'];

describe('Act II cutscene scripts are all playable (no dead records)', () => {
  it('drops nothing: every act-2 record survives normalizeCutsceneScripts', () => {
    expect(act2Scripts.length).toBeGreaterThan(0);
    const playableIds = new Set(normalized.map((s) => s.id));
    const dead = act2Scripts.filter((s) => !playableIds.has(s.id)).map((s) => s.id);
    expect(dead, `act-2 scripts the loader throws away: ${dead.join(', ')}`).toEqual([]);
    expect(normalized.filter((s) => s.id.startsWith('cs-act2-')).length).toBe(act2Scripts.length);
  });

  it('binds every act-2 record to a mission, a timing and a non-empty slide list', () => {
    for (const scene of act2Scripts) {
      expect(scene.mission, `${scene.id} has no mission trigger`).toBeTruthy();
      expect(scene.timing === 'intro' || scene.timing === 'epilogue', `${scene.id} bad timing`).toBe(true);
      expect(scene.lines?.length ?? 0, `${scene.id} has no lines`).toBeGreaterThan(0);
      expect(scene.camera_notes?.trim().length ?? 0, `${scene.id} has no camera_notes`).toBeGreaterThan(0);
      for (const line of scene.lines ?? []) {
        expect(line.speaker.trim().length).toBeGreaterThan(0);
        expect(line.line.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('names only missions that exist in campaign.json as Act II missions', () => {
    const known = new Set(act2Missions);
    for (const scene of act2Scripts) {
      expect(known.has(scene.mission!), `${scene.id} -> ${scene.mission} is not an Act II mission`).toBe(true);
    }
  });

  it('never repeats a scene id across the whole script pack', () => {
    expect(new Set(scripts.map((s) => s.id)).size).toBe(scripts.length);
  });

  it('leaves no old Saelen-era m16 text behind', () => {
    const text = JSON.stringify(act2Scripts);
    expect(text.includes('Saelen')).toBe(false);
  });
});

describe('Act II mission coverage', () => {
  it.each(SCRIPTED_ACT2_MISSIONS)('%s opens on at least one intro script', (mission) => {
    const intro = act2Scripts.filter((s) => s.mission === mission && s.timing === 'intro');
    expect(intro.length, `${mission} has no intro cutscene`).toBeGreaterThanOrEqual(1);
    // Every scripted opening is six slides, like the wave-1 scenes.
    for (const scene of intro) expect(scene.lines).toHaveLength(6);
  });

  it('parses each scripted opening into the playable scene list once per script id', () => {
    for (const mission of SCRIPTED_ACT2_MISSIONS) {
      const intro = scriptedScenesFor(normalized, mission, 'intro');
      expect(intro.length, `${mission} intro scripts`).toBeGreaterThanOrEqual(1);
      expect(new Set(intro.map((s) => s.id)).size).toBe(intro.length);
    }
  });

  it('documents the two Act II missions that open on their briefing instead', () => {
    const scripted = new Set(act2Scripts.map((s) => s.mission));
    const unscripted = act2Missions.filter((m) => !scripted.has(m)).sort();
    expect(unscripted).toEqual([...UNSCRIPTED_ACT2_MISSIONS].sort());
  });
});

describe('Act II speakers are borrowed from the rest of the script pack', () => {
  /** speaker -> ids of every script (any act) that gives them a line. */
  const speakersOf = new Map<string, Set<string>>();
  for (const scene of scripts) {
    for (const line of scene.lines ?? []) {
      const owners = speakersOf.get(line.speaker) ?? new Set<string>();
      owners.add(scene.id);
      speakersOf.set(line.speaker, owners);
    }
  }

  it('gives every act-2 speaker a voice in at least one other script', () => {
    for (const scene of act2Scripts) {
      for (const line of scene.lines ?? []) {
        const owners = speakersOf.get(line.speaker) ?? new Set<string>();
        expect(owners.size, `${scene.id}: ${line.speaker} speaks in no other script`).toBeGreaterThan(1);
        expect([...owners].some((id) => id !== scene.id), `${scene.id}: ${line.speaker} only speaks here`).toBe(true);
      }
    }
  });

  it('keeps the cast in the pack\'s id style', () => {
    for (const scene of act2Scripts) {
      for (const line of scene.lines ?? []) {
        expect(line.speaker, `${scene.id}: ${line.speaker}`).toMatch(/^(narrator|hero|npc-[a-z0-9-]+|field-[a-z0-9-]+|[a-z0-9-]+)$/);
      }
    }
  });
});

describe('Act II scripted openings reach the mission briefing player', () => {
  const FIRST_LINES: Record<string, string> = {
    'm20-deep-quarry': 'cs-act2-deep-quarry-chain-keys',
    'm21-lean-garrison': 'cs-act2-lean-garrison-stand',
    'm22-fleeing-column': 'cs-act2-fleeing-column-chase',
    'm23-fork-of-spears': 'cs-act2-fork-of-spears-culvert',
  };

  it.each(Object.keys(FIRST_LINES))('%s plays its scripted opening', async (mission) => {
    const content = await loadMissionContent(null, mission);
    expect(content, `no mission content for ${mission}`).not.toBeNull();
    const introLines = new Set((content!.intro_scene ?? []).map((l) => l.line));
    const scene = act2Scripts.find((s) => s.id === FIRST_LINES[mission])!;
    for (const line of scene.lines!) {
      expect(introLines.has(line.line), `${scene.id} line missing from ${mission} intro`).toBe(true);
    }
  });
});

// Real content files behind the fetches the mission loader performs.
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
