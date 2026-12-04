import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  appendSceneLines,
  loadMissionContent,
  normalizeCutsceneScripts,
  sceneSteps,
  scriptedScenesFor,
  type CutsceneScript,
  type Scene,
} from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');

const loadJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const scripts = loadJson<CutsceneScript[]>(resolve(CONTENT, 'cutscene-scripts.json'));
const campaign = loadJson<{
  nodes: { id: string; act?: number; kind?: string }[];
}>(resolve(ROOT, 'public', 'data', 'campaign.json'));
const act1Scripts = scripts.filter((s) => s.act === 1);
const normalized = normalizeCutsceneScripts(scripts, campaign.nodes);

describe('C-24 cutscene-scripts.json is playable', () => {
  it('binds all six Act I scenes to real Act I missions with non-empty slide lists', () => {
    expect(act1Scripts).toHaveLength(6);
    const act1Missions = new Set(campaign.nodes.filter((n) => n.act === 1 && n.kind === 'mission').map((n) => n.id));
    for (const scene of act1Scripts) {
      expect(scene.mission, `${scene.id} has no mission trigger`).toBeTruthy();
      expect(act1Missions.has(scene.mission!), `${scene.id} -> ${scene.mission}`).toBe(true);
      expect(scene.timing === 'intro' || scene.timing === 'epilogue').toBe(true);
      expect(scene.lines?.length ?? 0).toBeGreaterThan(0);
      for (const line of scene.lines ?? []) {
        expect(line.speaker.trim().length).toBeGreaterThan(0);
        expect(line.line.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('normalises all six Act I scripts and keeps one entry per scene id', () => {
    const act1 = normalized.filter((s) => s.id.startsWith('cs-act1-'));
    expect(act1).toHaveLength(6);
    expect(new Set(normalized.map((s) => s.id)).size).toBe(normalized.length);
    for (const scene of act1) expect(scene.lines.length).toBeGreaterThan(0);

    // A duplicated id or a scene pointing at an unknown mission is dropped, not replayed.
    const duplicate = normalizeCutsceneScripts(
      [
        {
          id: 'dupe',
          mission: 'm01-blood-at-the-ford',
          timing: 'intro',
          lines: [{ speaker: 'hero', line: 'One.' }],
        },
        {
          id: 'dupe',
          mission: 'm01-blood-at-the-ford',
          timing: 'intro',
          lines: [{ speaker: 'hero', line: 'Two.' }],
        },
        {
          id: 'orphan',
          mission: 'm99-missing',
          timing: 'intro',
          lines: [{ speaker: 'hero', line: 'Three.' }],
        },
      ],
      campaign.nodes,
    );
    expect(duplicate).toHaveLength(1);
    expect(duplicate[0].lines[0].line).toBe('One.');
  });

  it('appends a scene once so the same trigger cannot play it twice', () => {
    const line: Scene = {
      speaker: 'narrator',
      line: 'The obelisk marks the border.',
    };
    const dest: Scene[] = [line];
    appendSceneLines(dest, [line, { speaker: 'hero', line: 'Forward.' }]);
    expect(dest).toHaveLength(2);
    expect(dest.filter((l) => l.line === line.line)).toHaveLength(1);
  });

  it('plays the Act I ford cutscene through the mission briefing player to its last step', async () => {
    const content = await loadMissionContent('ford');
    expect(content?.intro_scene?.length ?? 0).toBeGreaterThan(0);
    const script = act1Scripts.find((s) => s.id === 'cs-act1-sunken-ford-breach')!;
    const lastScriptLine = script.lines!.at(-1)!;
    const steps = sceneSteps(content!.intro_scene!);
    expect(steps.length).toBeGreaterThan(script.lines!.length);
    expect(steps.filter((s) => s.line === lastScriptLine.line)).toHaveLength(1);
    // The scripted beat is appended after the act-start scene, so its final slide ends the intro.
    expect(steps.at(-1)).toEqual({
      speaker: lastScriptLine.speaker,
      line: lastScriptLine.line,
      last: true,
    });
    expect(steps.at(-1)!.last).toBe(true);
  });

  it('adds the boundary obelisk teaser to m11 once, before the closing narration', async () => {
    const content = await loadMissionContent('m11');
    const epilogue = content?.victory_epilogue ?? [];
    const obelisk = act1Scripts.find((s) => s.id === 'cs-act1-boundary-obelisk')!;
    const firstObelisk = epilogue.findIndex((l) => l.line === obelisk.lines![0].line);
    expect(firstObelisk).toBeGreaterThan(-1);
    // The act ending already carries the whole closing narration, so the boundary
    // teaser leads into it and the act ending is the final word (C-22).
    const closing = epilogue[epilogue.length - 1].line;
    expect(closing).toContain('Ash on the Southern Road');
    expect(closing).toContain('Ashbrook');
    expect(firstObelisk).toBeLessThan(epilogue.length - 1);
    expect(epilogue.filter((l) => l.line === obelisk.lines![0].line)).toHaveLength(1);
    expect(scriptedScenesFor(normalized, 'm11-ashbrook-retreat', 'epilogue')).toHaveLength(1);
  });
});

describe('Act I cutscenes load through the continuous world', () => {
  it('resolves the ford intro by campaign node id on act1-world', async () => {
    const byId = await loadMissionContent('act1-world', 'm01-blood-at-the-ford');
    const byMap = await loadMissionContent('ford');
    expect(byId?.intro_scene?.length ?? 0).toBeGreaterThan(0);
    expect(byId?.intro_scene).toEqual(byMap?.intro_scene);
    const script = act1Scripts.find((s) => s.id === 'cs-act1-sunken-ford-breach')!;
    expect(byId!.intro_scene!.some((l) => l.line === script.lines!.at(-1)!.line)).toBe(true);
  });

  it('resolves the m11 epilogue with the act ending and boundary teaser on act1-world', async () => {
    const content = await loadMissionContent('act1-world', 'm11-ashbrook-retreat');
    const epilogue = content?.victory_epilogue ?? [];
    const obelisk = act1Scripts.find((s) => s.id === 'cs-act1-boundary-obelisk')!;
    expect(epilogue.some((l) => l.line === obelisk.lines![0].line)).toBe(true);
    expect(epilogue.at(-1)!.line).toContain('Ash on the Southern Road');
    expect(epilogue.at(-1)!.line).toContain('Ashbrook');
  });

  it('plays all six Act I scripted scenes when loaded by node id on act1-world', async () => {
    for (const scene of act1Scripts) {
      const content = await loadMissionContent('act1-world', scene.mission!);
      const pool = scene.timing === 'epilogue' ? content?.victory_epilogue : content?.intro_scene;
      const lines = new Set((pool ?? []).map((l) => l.line));
      for (const line of scene.lines!) expect(lines.has(line.line), `${scene.id} line missing`).toBe(true);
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
