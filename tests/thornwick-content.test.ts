import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Thornwick (town hub) enrichment pass, 2026-12-05.
 *
 * Guards the content added for the hub: eight new barks, six ambient
 * objects, one gate-ledger lore book, six class reactions, two extra
 * region-flavour lines of each kind, and one regional unique.
 */

const CONTENT = resolve(__dirname, '..', 'public', 'data', 'content');
const read = <T>(file: string): T =>
  JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

interface Bark {
  town: string;
  kind: string;
  line: string;
}

interface Ambient {
  id: string;
  kind: string;
  act: number;
  text: string;
}

interface LoreBook {
  id: string;
  title: string;
  author: string;
  act: number;
  text: string;
  found_in: string;
}

interface Reaction {
  id: string;
  npc_kind: string;
  class: string;
  female: boolean | null;
  requires: string;
  line: string;
}

interface Flavour {
  id: string;
  name: string;
  act: number;
  enter_line: string;
  weather_lines: string[];
  ambient_sounds_text: string[];
}

interface Unique {
  id: string;
  name: string;
  base: string;
  class: string;
  tier: number;
  stats: Record<string, number>;
  flavor: string;
  inspect: string;
  act: number;
}

const NEW_BARK_LINES = [
  'Ford-folk crowd the tollhouse steps at night; the clerk counts them twice and feeds them once.',
  "Curfew rings at second bell. After that the weir path answers to Garrick, not to me.",
  "Toll's doubled at the outer gate again—Hobb's nails cost less than the stamp they put on the cart.",
  'Marta says the burned granary still smells of porridge. I dare you to touch the black rafters before the bell.',
  "Bailiff's audit found forty bushels missing... *hic*... found them in his own cellar, they say.",
  'We pray for the ford-refugees by name, though half those names never reached the parish roll.',
  'Garrick wants every pike re-hafted before the bailiff rides out, as if iron grew on the weir stones.',
  'They cleared us off the gate steps for the audit. Fine lodging now—one plank above the tollhouse drain.',
];

const NEW_AMBIENT_IDS = [
  'amb-a1-sign-06',
  'amb-a1-statue-06',
  'amb-a1-chest-06',
  'amb-a1-gravestone-06',
  'amb-a1-altar-06',
  'amb-a1-coffin-06',
];

const NEW_REACTION_IDS = [
  'react-101-smith-war-f-act1',
  'react-102-guard-arc-m-act1',
  'react-103-merchant-mag-m-act1',
  'react-104-ferryman-war-m-act1',
  'react-105-priest-nec-m-act1',
  'react-106-innkeeper-arc-m-act1',
];

/**
 * npc_kind values that already existed in npc-reactions.json before this
 * pass. New reactions may only reuse these, never invent a kind.
 */
const PRE_EXISTING_NPC_KINDS = new Set([
  'smith',
  'guard',
  'alchemist',
  'priest',
  'innkeeper',
  'merchant',
  'ferryman',
  'dockworker',
  'quartermaster',
  'scout',
  'scholar',
  'water_seller',
  'miner',
  'shipwright',
  'harbor_pilot',
  'healer',
  'mudlark',
  'forgemaster',
  'ash_scout',
  'penitent',
  'commander',
  'sapper',
]);

const AMBIENT_KINDS = new Set(['gravestone', 'sign', 'statue', 'coffin', 'altar', 'chest']);
const CLASSES = new Set(['warrior', 'archer', 'mage', 'necromancer']);

describe('Thornwick enrichment pass', () => {
  it('adds eight new Thornwick barks, each unique in the whole file', () => {
    const barks = read<Bark[]>('town-barks.json');
    const lines = barks.map((b) => b.line);
    for (const line of NEW_BARK_LINES) {
      expect(lines.filter((l) => l === line), line).toHaveLength(1);
    }
    const newBarks = barks.filter((b) => NEW_BARK_LINES.includes(b.line));
    expect(newBarks).toHaveLength(8);
    for (const b of newBarks) {
      expect(b.town).toBe('town-thornwick');
      expect(b.line.trim().length).toBeGreaterThan(20);
    }
    const kinds = new Set(newBarks.map((b) => b.kind));
    expect(kinds.size).toBe(8);
  });

  it('adds six act-1 ambient objects with fresh, unique ids and allowed kinds', () => {
    const ambient = read<Ambient[]>('ambient-objects.json');
    const ids = ambient.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of NEW_AMBIENT_IDS) {
      const hit = ambient.filter((a) => a.id === id);
      expect(hit, id).toHaveLength(1);
      expect(hit[0]!.act).toBe(1);
      expect(AMBIENT_KINDS.has(hit[0]!.kind), `${id}: ${hit[0]!.kind}`).toBe(true);
      expect(hit[0]!.text.trim().length).toBeGreaterThan(20);
    }
  });

  it('adds the Thornwick gate ledger as an Act 1 hub document of 80-140 words', () => {
    const books = read<LoreBook[]>('lore-books.json');
    const book = books.find((b) => b.id === 'book-thornwick-gate-ledger');
    expect(book).toBeDefined();
    expect(book!.act).toBe(1);
    expect(book!.found_in).toBe('town-thornwick');
    expect(book!.title.trim().length).toBeGreaterThan(0);
    expect(book!.author.trim().length).toBeGreaterThan(0);
    const words = book!.text.trim().split(/\s+/).length;
    expect(words, `gate ledger word count ${words}`).toBeGreaterThanOrEqual(80);
    expect(words, `gate ledger word count ${words}`).toBeLessThanOrEqual(140);
  });

  it('adds six class reactions that reuse only pre-existing npc kinds', () => {
    const reactions = read<Reaction[]>('npc-reactions.json');
    const ids = reactions.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    const added = reactions.filter((r) => NEW_REACTION_IDS.includes(r.id));
    expect(added).toHaveLength(6);
    for (const r of added) {
      expect(PRE_EXISTING_NPC_KINDS.has(r.npc_kind), `${r.id}: ${r.npc_kind}`).toBe(true);
      expect(CLASSES.has(r.class), `${r.id}: ${r.class}`).toBe(true);
      expect(r.requires).toBe('act_1_started');
      expect(r.line.trim().length).toBeGreaterThan(20);
    }
    expect(added.filter((r) => r.female === true)).toHaveLength(1);
    expect(new Set(added.map((r) => r.class)).size).toBe(4);
  });

  it('extends rf-a1-02 with two more weather and two more sound lines', () => {
    const flavour = read<Flavour[]>('region-flavor.json');
    const rf = flavour.find((f) => f.id === 'rf-a1-02');
    expect(rf).toBeDefined();
    expect(rf!.act).toBe(1);
    expect(rf!.weather_lines).toHaveLength(5);
    expect(rf!.ambient_sounds_text).toHaveLength(5);
    expect(new Set(rf!.weather_lines).size).toBe(5);
    expect(new Set(rf!.ambient_sounds_text).size).toBe(5);
  });

  it('adds one Act 1 unique whose base item exists and stats are act-1 sized', () => {
    const uniques = read<Unique[]>('uniques-3.json');
    const unique = uniques.find((u) => u.id === 'uniq-thornwick-curfew-seal');
    expect(unique).toBeDefined();
    expect(unique!.act).toBe(1);
    expect(unique!.tier).toBe(1);
    expect(CLASSES.has(unique!.class), unique!.class).toBe(true);
    expect(unique!.flavor.trim().length).toBeGreaterThan(10);
    expect(unique!.inspect.trim().length).toBeGreaterThan(20);

    const items = JSON.parse(
      readFileSync(resolve(__dirname, '..', 'public', 'data', 'items.json'), 'utf8'),
    ) as { items: { name: string }[] };
    const baseNames = new Set(items.items.map((i) => i.name.toLowerCase()));
    expect(baseNames.has(unique!.base.toLowerCase()), unique!.base).toBe(true);

    const armor = unique!.stats.armor ?? 0;
    const dmg = unique!.stats.dmg ?? 0;
    expect(armor).toBeGreaterThanOrEqual(3);
    expect(armor).toBeLessThanOrEqual(6);
    expect(dmg).toBeGreaterThanOrEqual(8);
    expect(dmg).toBeLessThanOrEqual(14);
  });
});
