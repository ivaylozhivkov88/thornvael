import './setup';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolveDialogueVoiceClip } from '../src/audio-catalog';
import { findNpcReaction, loadNpcReactions, loadTownBarks, townBark } from '../src/missioncontent';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import { townNpcGreeting } from '../src/town-npcs';
import { VOICE_CLIP_IDS } from '../src/voice-clips';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');
const QUEST_FILES = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json'];
const ALL = QUEST_FILES.flatMap((f) => JSON.parse(readFileSync(resolve(CONTENT, f), 'utf8')) as SteppedQuestDef[]);

/**
 * WIRE2: the 56 legacy side quests that ship without steps[] in the source data.
 * They are a data gap (no triggers/journal/steps authored anywhere in the repo),
 * so they stay out of SteppedQuestAdapter until someone authors their steps.
 */
const LEGACY_56 = [
  // side-quests.json (12)
  'sq13-the-triage-wagon',
  'sq14-the-mountain-convoy',
  'sq15-the-bell-tower-picket',
  'sq16-low-tide-salvage',
  'sq17-silencing-the-orchard',
  'sq18-pitch-for-the-fire-ships',
  'sq19-iron-on-the-wall',
  'sq20-the-unquenched-jaw',
  'sq21-the-burnt-syllabus',
  'sq22-thunder-on-the-glacis',
  'sq23-slag-trench-convoy',
  'sq24-the-choir-in-the-nave',
  // side-quests-2.json (13)
  'sq36-caulking-oakum',
  'sq37-fumarole-glass',
  'sq38-semaphore-codebooks',
  'sq39-undertow-chains',
  'sq40-mill-wheel-grease',
  'sq41-lodestone-compasses',
  'sq42-barons-cellar-keys',
  'sq43-sulfur-crust-markers',
  'sq44-prism-dust-for-the-anvil',
  'sq45-pumice-mortar-breach',
  'sq46-ashveil-cleft-wardens',
  'sq47-magnetic-vein-spikes',
  'sq48-ashes-of-the-first-watch',
  // side-quests-3.json (20)
  'sq69-salt-crab-carapaces',
  'sq70-fumarole-sulfur-cakes',
  'sq71-split-tooth-cages',
  'sq72-chapel-linen-bales',
  'sq73-lighthouse-fresnel-lens',
  'sq74-shingle-spit-beacons',
  'sq75-orchard-gallows-axes',
  'sq76-capstan-grease-drums',
  'sq77-vane-ledger-strongbox',
  'sq78-culverin-sponge-rods',
  'sq79-obsidian-glass-blades',
  'sq80-highcrest-trench-stakes',
  'sq81-capacitor-ground-wires',
  'sq82-sallyport-slag-craters',
  'sq83-ashveil-charred-grimoires',
  'sq84-unquenched-slag-billets',
  'sq85-portcullis-counterweights',
  'sq86-drawbridge-chain-oil',
  'sq87-three-roads-signal-horns',
  'sq88-anchor-seal-censers',
  // side-quests-4.json (11)
  'sq-m25-aquifer-valves',
  'sq-m26-spotter-mirrors',
  'sq-m27-laudanum-crates',
  'sq-m28-harbor-charts',
  'sq-m29-dropped-quivers',
  'sq-m30-orchard-well',
  'sq-m31-toll-strongbox',
  'sq-m32-binding-anchors',
  'sq-m33-blackmail-writs',
  'sq-m34-salvage-manifest',
  'sq-m35-drydock-winches',
] as const;

function jsonFilesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = resolve(dir, entry);
    if (statSync(p).isDirectory()) out.push(...jsonFilesUnder(p));
    else if (entry.endsWith('.json')) out.push(p);
  }
  return out;
}

/** Any object with an id in `ids` that carries a non-empty steps[] array, anywhere in content data. */
function stepsSourcesFor(ids: ReadonlySet<string>): string[] {
  const hits: string[] = [];
  const visit = (node: unknown, file: string): void => {
    if (Array.isArray(node)) {
      for (const item of node) visit(item, file);
      return;
    }
    if (!node || typeof node !== 'object') return;
    const obj = node as Record<string, unknown>;
    if (typeof obj.id === 'string' && ids.has(obj.id) && Array.isArray(obj.steps) && obj.steps.length > 0) {
      hits.push(`${file}:${obj.id}`);
    }
    for (const value of Object.values(obj)) visit(value, file);
  };
  for (const dir of [CONTENT, resolve(ROOT, 'src', 'data')]) {
    for (const file of jsonFilesUnder(dir)) {
      visit(JSON.parse(readFileSync(file, 'utf8')), file.slice(ROOT.length + 1));
    }
  }
  return hits;
}

const km = JSON.parse(readFileSync(resolve(ROOT, 'tools/kokoro-missing-voices.json'), 'utf8')) as {
  rows: { section: string; file: string; speaker: string; text: string }[];
};
const bRows = km.rows.filter((r) => r.section.startsWith('B.'));

// Serve the content files the loaders fetch from disk.
const realFetch = globalThis.fetch;
globalThis.fetch = (async (url: unknown) => {
  const name = String(url).split('/').pop() as string;
  const body = JSON.parse(readFileSync(resolve(CONTENT, name), 'utf8')) as unknown;
  return { ok: true, json: async () => body } as Response;
}) as typeof fetch;
afterAll(() => {
  globalThis.fetch = realFetch;
});
beforeAll(async () => {
  await Promise.all([loadNpcReactions(), loadTownBarks()]);
});

describe('WIRE2: 56 legacy side-quests audit (no steps[] in any source)', () => {
  it('inventory is exact: 103 quests = 47 stepped + the 56 named legacy quests', () => {
    expect(ALL).toHaveLength(103);
    const stepped = ALL.filter((q) => Array.isArray(q.steps) && q.steps.length > 0);
    const legacy = ALL.filter((q) => !Array.isArray(q.steps) || q.steps.length === 0);
    expect(stepped).toHaveLength(47);
    expect(legacy).toHaveLength(56);
    expect(legacy.map((q) => q.id).sort()).toEqual([...LEGACY_56].sort());
  });

  it('every one of the 56 legacy quests has no steps key, no steps[] in content data, yet keeps its own objective(s) and reward', () => {
    const legacySet = new Set<string>(LEGACY_56);
    const legacyDefs = ALL.filter((q) => legacySet.has(q.id));
    expect(legacyDefs).toHaveLength(56);
    for (const q of legacyDefs as (SteppedQuestDef & {
      steps?: unknown;
      objective?: unknown;
      objectives?: unknown;
      reward?: { gold?: unknown };
    })[]) {
      expect('steps' in q, `${q.id}: stray steps key`).toBe(false);
      expect(Array.isArray(q.steps), `${q.id}: steps[]`).toBe(false);
      expect(q.objective !== undefined || Array.isArray(q.objectives), `${q.id}: objective/objectives`).toBe(true);
      expect(typeof q.reward?.gold, `${q.id}: reward.gold`).toBe('number');
      expect(typeof q.title, `${q.id}: title`).toBe('string');
    }
    // No hidden authored copy of steps[] exists for any legacy id in any JSON data source.
    expect(stepsSourcesFor(legacySet)).toEqual([]);
  });

  it('legacy quests stay outside SteppedQuestAdapter; all 47 stepped quests enter it', () => {
    const adapter = new SteppedQuestAdapter(ALL);
    const entered = Object.keys(adapter.getState().quests).sort();
    const steppedIds = ALL.filter((q) => Array.isArray(q.steps) && q.steps.length > 0).map((q) => q.id).sort();
    expect(entered).toEqual(steppedIds);
    expect(entered).toHaveLength(47);
    for (const id of LEGACY_56) {
      expect(entered, `${id} must stay out of the stepped adapter`).not.toContain(id);
    }
    const legacyOnly = new SteppedQuestAdapter(ALL.filter((q) => !Array.isArray(q.steps) || q.steps.length === 0));
    expect(Object.keys(legacyOnly.getState().quests)).toEqual([]);
  });

  it('all 56 legacy ids are still declarative mission-spec contracts in quest-specs.json (titles resolve)', () => {
    const specs = (JSON.parse(readFileSync(resolve(CONTENT, 'quest-specs.json'), 'utf8')) as {
      quest_specs: { id: string }[];
    }).quest_specs;
    const specIds = new Set(specs.map((s) => s.id));
    for (const id of LEGACY_56) expect(specIds.has(id), id).toBe(true);
  });
});

describe('WIRE2: Kokoro B.6/B.7 fallback reachability (no design change)', () => {
  it('all 106 B.6 reaction lines and 200 B.7 town-bark lines resolve to their indexed clips on disk', () => {
    const reactions = JSON.parse(readFileSync(resolve(CONTENT, 'npc-reactions.json'), 'utf8')) as { id: string; line: string }[];
    const barks = JSON.parse(readFileSync(resolve(CONTENT, 'town-barks.json'), 'utf8')) as { town: string; line: string }[];
    expect(reactions).toHaveLength(106);
    expect(barks).toHaveLength(200);
    const indexed = new Set<string>(VOICE_CLIP_IDS);
    const b6Ids = new Set(bRows.filter((r) => r.section === 'B.6').map((r) => r.file.replace(/\.m4a$/, '')));
    const b7Ids = new Set(bRows.filter((r) => r.section === 'B.7').map((r) => r.file.replace(/\.m4a$/, '')));
    expect(b6Ids.size).toBe(106);
    expect(b7Ids.size).toBe(200);
    const seen6 = new Set<string>();
    for (const r of reactions) {
      const clip = resolveDialogueVoiceClip('Town', r.line);
      expect(clip && b6Ids.has(clip), `${r.id} -> ${clip}`).toBe(true);
      seen6.add(clip!);
    }
    expect(seen6.size).toBe(106);
    const seen7 = new Set<string>();
    for (const b of barks) {
      const clip = resolveDialogueVoiceClip('Town', b.line);
      expect(clip && b7Ids.has(clip), `${b.town} ${b.line.slice(0, 30)} -> ${clip}`).toBe(true);
      seen7.add(clip!);
    }
    expect(seen7.size).toBe(200);
    for (const id of [...b6Ids, ...b7Ids]) {
      expect(indexed.has(id), id).toBe(true);
      const file = resolve(ROOT, 'public/audio/voices', `${id}.m4a`);
      expect(existsSync(file), id).toBe(true);
      expect(statSync(file).size, id).toBeGreaterThan(512);
    }
  });

  it('hub-town roles keep authored greeting priority (the fallback branch is not entered there)', () => {
    const hubs = [
      'Thornwick Market',
      'Redmarsh Outpost',
      'Oakhaven Bastion',
      'Highcrest Citadel',
      'Ironcamp Forge-Hold',
    ];
    for (const town of hubs) {
      for (const role of [0, 1, 2]) {
        for (const variant of [0, 1]) {
          const greet = townNpcGreeting(town, role, variant);
          expect(greet.npc, `${town} role ${role} variant ${variant}: npc`).toBeTruthy();
          expect(greet.line, `${town} role ${role} variant ${variant}: authored greeting`).toBeTruthy();
        }
      }
    }
  });

  it('mission towns without authored greeting reach the fallback: B.6 reaction first, else B.7 town bark (act hub pool)', () => {
    // No authored greeting for mission towns -> fallback branch.
    for (const town of ['Outer Bastion', 'Eastgate Post', 'Bracken Town']) {
      for (const role of [0, 1, 2]) {
        expect(townNpcGreeting(town, role, 0), `${town} role ${role}`).toEqual({});
      }
    }
    // B.6 reaction fires when a matching reaction exists (Shop smith, warrior male, act 1).
    const reaction = findNpcReaction(['smith', 'merchant', 'forgemaster'], 'warrior', false, [], {}, 1);
    expect(reaction?.id).toBe('react-001-smith-war-m-act1');
    expect(resolveDialogueVoiceClip('Town', reaction!.line)).toBe('react__001_smith_war_m_act1');
    // Tavern has no warrior reaction at act 1: the chain falls through to a B.7 town bark.
    expect(findNpcReaction(['innkeeper'], 'warrior', false, [], {}, 1)).toBeUndefined();
    const originalRandom = Math.random;
    Math.random = () => 0;
    try {
      const barks = JSON.parse(readFileSync(resolve(CONTENT, 'town-barks.json'), 'utf8')) as { town: string; line: string }[];
      const act1Line = townBark('Outer Bastion', 1);
      expect(act1Line).toBe(barks.find((b) => b.town === 'town-thornwick')!.line);
      const clip = resolveDialogueVoiceClip('Town', act1Line!);
      expect(clip?.startsWith('townbark__'), `clip=${clip}`).toBe(true);
      const act3Line = townBark('Bracken Town', 3);
      expect(act3Line).toBe(barks.find((b) => b.town === 'town-oakhaven')!.line);
      expect(resolveDialogueVoiceClip('Town', act3Line!)?.startsWith('townbark__')).toBe(true);
      // Exact hub matching is unchanged.
      expect(townBark('Thornwick Market', 4)).toBe(barks.find((b) => b.town === 'town-thornwick')!.line);
      expect(townBark('Redmarsh Outpost', 1)).toBe(barks.find((b) => b.town === 'town-redmarsh')!.line);
    } finally {
      Math.random = originalRandom;
    }
  });

  it('runtime wiring keeps the authored-greeting-else-reaction-else-town-bark order, voices the fallback and passes the act', () => {
    const townui = readFileSync(resolve(ROOT, 'src', 'townui.ts'), 'utf8');
    const greetAt = townui.indexOf('if (npcGreet.line && npcGreet.npc)');
    const reactionAt = townui.indexOf('findNpcReaction(');
    const barkAt = townui.indexOf('townBark(townName, this.ctx.campaignAct?.() ?? 1)');
    const voiceAt = townui.indexOf("resolveDialogueVoiceClip('Town', barkVoiceText)");
    expect(greetAt).toBeGreaterThan(0);
    expect(reactionAt).toBeGreaterThan(greetAt);
    expect(barkAt).toBeGreaterThan(reactionAt);
    expect(voiceAt).toBeGreaterThan(barkAt);
    expect(townui).toContain('playDialogueVoice(clip)');
    const missioncontent = readFileSync(resolve(ROOT, 'src', 'missioncontent.ts'), 'utf8');
    expect(missioncontent).toMatch(/export function townBark\(townName: string, act = 1\)/);
    expect(missioncontent).toMatch(/ACT_HUB_SLUGS = \['thornwick', 'redmarsh', 'oakhaven', 'ironcamp'\]/);
  });
});
