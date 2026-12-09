import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './setup';
import { BOSS_MOD_IDS } from '../src/mapdoc';
import { monsterFamilyById } from '../src/sim/data';
import {
  bossLine,
  loadBarkContent,
  loadMissionContent,
  normalizeCutsceneScripts,
  scriptedScenesFor,
  type CutsceneScript,
  type Scene,
} from '../src/missioncontent';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

interface BossDef {
  id: string;
  title: string;
  mission: string;
  family?: string;
  tier?: number;
  mods?: string[];
  pre_fight: Scene[];
  phases: { hp_pct: number; line: string; taunt_barks?: string[] }[];
  death_scene: Scene[];
  hero_reaction?: string;
  loot_flavor?: string;
}

const bosses = read<Record<string, BossDef>>('bosses.json');
const rosters = read<{ mission_rosters: { mission: string; boss: string | null }[] }>('mission-rosters.json');
const campaign = JSON.parse(
  readFileSync(resolve(ROOT, 'public', 'data', 'campaign.json'), 'utf8'),
) as { nodes: { id: string; act?: number; kind?: string }[] };
const scripts = read<CutsceneScript[]>('cutscene-scripts.json');
const dialogue = read<{ boss: string; intro: string; death_line?: string }[]>('boss-dialogue.json');
const extra = read<{ boss_extra: { boss: string; enrage: string }[] }>('boss-extra.json');
const npcs = read<{ id: string }[]>('npcs.json');
const fieldNpcs = read<{ id: string }[]>('field-npcs.json');
const npcDialogues = read<{ id?: string; npc?: string }[]>('npc-dialogues.json');

const act2Missions = campaign.nodes.filter((n) => n.act === 2 && n.kind === 'mission');
const missionById = new Map(act2Missions.map((n) => [n.id.split('-')[0], n.id]));

/** Every Act II story-boss slot, as authored in mission-rosters.json. */
const act2Slots = rosters.mission_rosters
  .filter((r) => r.boss && missionById.has(r.mission))
  .map((r) => ({ slot: r.mission, id: r.boss!, mission: missionById.get(r.mission)! }));

/** Every speaker the rest of the content can vouch for. */
const knownSpeakers = new Set<string>(['narrator', 'hero']);
for (const n of npcs) knownSpeakers.add(n.id);
for (const n of fieldNpcs) knownSpeakers.add(n.id);
for (const d of npcDialogues) {
  if (d.id) knownSpeakers.add(d.id);
  if (d.npc) knownSpeakers.add(d.npc);
}
for (const id of Object.keys(bosses)) knownSpeakers.add(id);

const normalized = normalizeCutsceneScripts(scripts, campaign.nodes);
const act2Scripts = scripts.filter((s) => s.act === 2);

describe('Act II story-boss slots (mission-rosters.json)', () => {
  it('declares exactly the three Act II boss slots and no Act III-IV one leaks in', () => {
    expect(act2Slots.map((s) => s.mission)).toEqual([
      'm16-wardstone-rupture',
      'm19-hexer-capture',
      'm23-fork-of-spears',
    ]);
    expect(act2Slots.map((s) => s.id)).toEqual(['lady-selene', 'matriarch-voss', 'gorrathul']);
  });

  it.each(act2Slots)('$id has a bosses.json entry bound to $mission', ({ id, mission }) => {
    const boss = bosses[id];
    expect(boss, `missing bosses.json entry for ${id}`).toBeDefined();
    expect(boss.id).toBe(id);
    expect(boss.mission).toBe(mission);
    expect(boss.title.trim().length).toBeGreaterThan(0);
    expect(boss.pre_fight.length).toBeGreaterThanOrEqual(2);
    expect(boss.death_scene.length).toBeGreaterThanOrEqual(2);
    expect(boss.phases.length).toBeGreaterThanOrEqual(2);
    expect(boss.hero_reaction?.length ?? 0).toBeGreaterThan(10);
    expect(boss.loot_flavor?.length ?? 0).toBeGreaterThan(10);
  });

  it.each(act2Slots)('$id names a real monster family and an Act II tier', ({ id }) => {
    const boss = bosses[id];
    expect(boss.family, `${id} has no family`).toBeTruthy();
    expect(monsterFamilyById(boss.family!), `${id} -> ${boss.family}`).toBeDefined();
    expect(boss.tier === 4 || boss.tier === 5, `${id} tier ${boss.tier}`).toBe(true);
    expect(boss.mods?.length ?? 0).toBeGreaterThan(0);
    for (const mod of boss.mods!) expect(BOSS_MOD_IDS.includes(mod as never), `${id} unknown mod ${mod}`).toBe(true);
  });

  it('keeps one boss per mission and unique boss ids across Act II', () => {
    const ids = act2Slots.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { mission } of act2Slots) {
      const owners = Object.values(bosses).filter((b) => b.mission === mission);
      expect(owners).toHaveLength(1);
    }
    // The map value always repeats its key, so a renamed entry cannot drift.
    for (const [key, boss] of Object.entries(bosses)) expect(boss.id).toBe(key);
  });

  it.each(act2Slots)('$id has the dialogue and combat barks the loader appends', ({ id }) => {
    const line = dialogue.find((d) => d.boss === id);
    expect(line, `missing boss-dialogue entry for ${id}`).toBeDefined();
    expect(line!.intro.length).toBeGreaterThan(20);
    expect(extra.boss_extra.find((b) => b.boss === id), `missing boss-extra entry for ${id}`).toBeDefined();
  });
});

describe('Act II cutscenes for m12-m17', () => {
  it('binds exactly one six-line intro per opening Act II mission', () => {
    const opening = act2Missions.filter((n) => /^m1[2-7]-/.test(n.id)).map((n) => n.id);
    expect(opening).toHaveLength(6);
    // Wave 2 added m20-m23 openings, so this wave-1 scope check only counts m12-m17.
    expect(act2Scripts.filter((s) => s.mission && /^m1[2-7]-/.test(s.mission))).toHaveLength(6);
    for (const mission of opening) {
      const bound = act2Scripts.filter((s) => s.mission === mission);
      expect(bound, `${mission} has no Act II cutscene`).toHaveLength(1);
      expect(bound[0].timing).toBe('intro');
      expect(bound[0].lines).toHaveLength(6);
    }
  });

  it('uses only speakers the rest of the content can vouch for', () => {
    for (const scene of act2Scripts) {
      for (const line of scene.lines ?? []) {
        expect(line.line.trim().length).toBeGreaterThan(0);
        expect(knownSpeakers.has(line.speaker), `${scene.id} speaker ${line.speaker}`).toBe(true);
      }
    }
  });

  it('parses into the playable scripted-scene list once per mission', () => {
    for (const mission of ['m12-redmarsh-border', 'm13-twin-passes', 'm14-scattered-scouts', 'm15-outpost-palisade', 'm16-wardstone-rupture', 'm17-mire-convoy']) {
      expect(scriptedScenesFor(normalized, mission, 'intro')).toHaveLength(1);
    }
    expect(new Set(normalized.map((s) => s.id)).size).toBe(normalized.length);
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

describe('Act II bosses are read by the mission loader it expects', () => {
  it.each(act2Slots)('$id surfaces its pre-fight and death scene in $mission', async ({ id, mission }) => {
    const boss = bosses[id];
    const content = await loadMissionContent(null, mission);
    expect(content, `no mission content for ${mission}`).not.toBeNull();
    const intro = (content!.intro_scene ?? []).map((l) => l.line);
    const epilogue = (content!.victory_epilogue ?? []).map((l) => l.line);
    for (const line of boss.pre_fight) expect(intro, `${id} pre-fight line missing`).toContain(line.line);
    for (const line of boss.death_scene) expect(epilogue, `${id} death line missing`).toContain(line.line);
  });

  it('serves the boss-extra barks through bossLine()', async () => {
    await loadBarkContent();
    for (const { id, mission } of act2Slots) {
      const enrage = extra.boss_extra.find((b) => b.boss === id)!.enrage;
      expect(await bossLine(mission, 'enrage')).toBe(enrage);
    }
  });
});
