import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { loadMissionContent, splitBriefingScene, type Scene } from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');

const line = (n: number): Scene => ({ speaker: n % 2 ? 'narrator' : 'hero', line: `line ${n}` });

describe('T-045 briefing starts the player fast', () => {
  it('keeps at most two beats as modal dialogue and preserves every line in order', () => {
    const scene = Array.from({ length: 23 }, (_, i) => line(i + 1));
    const { opening, dispatch } = splitBriefingScene(scene);

    expect(opening).toHaveLength(1);
    expect(opening.length + 1).toBeLessThanOrEqual(2); // command briefing + opening beat
    expect(dispatch).toHaveLength(scene.length - opening.length);
    expect([...opening, ...dispatch]).toEqual(scene);
  });

  it('handles empty, one-line and two-line scenes without dropping anything', () => {
    expect(splitBriefingScene([])).toEqual({ opening: [], dispatch: [] });
    const one = [line(1)];
    expect(splitBriefingScene(one)).toEqual({ opening: one, dispatch: [] });
    const two = [line(1), line(2)];
    const split = splitBriefingScene(two);
    expect(split.opening).toHaveLength(1);
    expect(split.dispatch).toEqual([two[1]]);
  });
});

describe('T-045 Act I intro fits the new start flow', () => {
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

  it('leaves the bulk of the ford intro for in-play dispatch cards', async () => {
    const content = await loadMissionContent('act1-world', 'm01-blood-at-the-ford');
    const scene = content?.intro_scene ?? [];
    expect(scene.length).toBeGreaterThan(10);

    const { opening, dispatch } = splitBriefingScene(scene);
    expect(opening.length + 1).toBeLessThanOrEqual(2);
    expect(dispatch.length).toBe(scene.length - opening.length);
    expect([...opening, ...dispatch].map((l) => l.line)).toEqual(scene.map((l) => l.line));
  });
});
