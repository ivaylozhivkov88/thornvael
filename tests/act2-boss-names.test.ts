import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const DATA = resolve(ROOT, 'public', 'data');
const CONTENT = resolve(DATA, 'content');

const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

/** Every .json under public/data, keyed by its path relative to public/data. */
function jsonFilesUnder(dir: string, prefix = ''): { rel: string; path: string }[] {
  const out: { rel: string; path: string }[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) out.push(...jsonFilesUnder(path, rel));
    else if (entry.name.endsWith('.json')) out.push({ rel, path });
  }
  return out;
}

/** The retired Act II boss name: Hexer Saelen -> Lady Selene (m16) / Matriarch Voss (m19). */
const RETIRED_NAME = 'Saelen';

/**
 * The artifact that carried the retired name. The rename shipped with the art commit that
 * reflowed src/doll-layers.json around the new display name, so nothing keeps the old one.
 */
const RENAMED_ARTIFACT = {
  id: 'uniq-kaelen-marrow-needle',
  name: "Voss's Marrow-Needle",
};

interface BossDef {
  id: string;
  title: string;
  mission: string;
  pre_fight: { line: string }[];
  phases: { line: string; taunt_barks?: string[] }[];
  death_scene: { line: string }[];
  hero_reaction?: string;
  loot_flavor?: string;
}

interface CampaignNode {
  id: string;
  act?: number;
  kind?: string;
  title?: string;
  briefing?: string;
  result?: { win?: string; lose?: string };
}

const bosses = read<Record<string, BossDef>>('bosses.json');
const campaign = JSON.parse(readFileSync(resolve(DATA, 'campaign.json'), 'utf8')) as {
  nodes: CampaignNode[];
};

/** 'lady-selene' -> 'Lady Selene', 'matriarch-voss' -> 'Matriarch Voss'. */
function displayName(bossId: string): string {
  return bossId
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/** The two Act II story-boss slots that replaced Hexer Saelen. */
const SLOTS = ['m16-wardstone-rupture', 'm19-hexer-capture'].map((mission) => {
  const boss = Object.values(bosses).filter((b) => b.mission === mission);
  expect(boss, `bosses.json must bind exactly one boss to ${mission}`).toHaveLength(1);
  return { mission, boss: boss[0], name: displayName(boss[0].id) };
});

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const v of value) strings(v, out);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) strings(v, out);
  return out;
}

/** All authored text that belongs to one mission, across the content files. */
function missionText(mission: string): string {
  const short = mission.split('-')[0];
  const chunks: string[] = [];

  const node = campaign.nodes.find((n) => n.id === mission);
  if (node) chunks.push(...strings(node));

  const texts = read<{ mission_id: string }[]>('mission-texts.json').find((t) => t.mission_id === mission);
  if (texts) chunks.push(...strings(texts));

  const radio = read<{ mission: string }[]>('mission-radio.json').find((r) => r.mission === short);
  if (radio) chunks.push(...strings(radio));

  const radioExtra = read<{ radio_extra: { mission: string }[] }>('mission-radio-extra.json').radio_extra.find(
    (r) => r.mission === short,
  );
  if (radioExtra) chunks.push(...strings(radioExtra));

  const scripts = read<{ mission?: string }[]>('cutscene-scripts.json').filter((s) => s.mission === mission);
  chunks.push(...strings(scripts));

  const boss = Object.values(bosses).find((b) => b.mission === mission);
  if (boss) chunks.push(...strings(boss));

  const dialogue = read<{ boss: string }[]>('boss-dialogue.json').find((d) => d.boss === boss?.id);
  if (dialogue) chunks.push(...strings(dialogue));

  const extra = read<{ boss_extra: { boss: string }[] }>('boss-extra.json').boss_extra.find(
    (b) => b.boss === boss?.id,
  );
  if (extra) chunks.push(...strings(extra));

  const kill = read<{ args?: { boss?: string } }[]>('kill-achievements.json').find(
    (k) => k.args?.boss === boss?.id,
  );
  if (kill) chunks.push(...strings(kill));

  return chunks.join('\n');
}

describe('Act II boss names replace the retired hexer', () => {
  it('never mentions the retired hexer in public/data', () => {
    const leftovers: string[] = [];
    for (const { rel, path } of jsonFilesUnder(DATA)) {
      const lines = readFileSync(path, 'utf8').split(/\r?\n/);
      lines.forEach((line, i) => {
        if (!line.includes(RETIRED_NAME)) return;
        leftovers.push(`${rel}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(leftovers, `retired name "${RETIRED_NAME}" still in content data`).toEqual([]);
  });

  it('renames the artifact the retired name used to hang on', () => {
    const uniques = read<{ id: string; name: string }[]>('uniques.json');
    const artifact = uniques.find((u) => u.id === RENAMED_ARTIFACT.id);
    expect(artifact, `missing unique ${RENAMED_ARTIFACT.id}`).toBeDefined();
    expect(artifact!.name).toBe(RENAMED_ARTIFACT.name);
  });

  it.each(SLOTS)('$mission briefs the boss bosses.json names', ({ mission, name }) => {
    expect(missionText(mission), `${mission} never names ${name}`).toContain(name);
  });

  it.each(SLOTS)('$mission does not borrow the other Act II boss name', ({ mission, name }) => {
    const other = SLOTS.find((s) => s.mission !== mission)!;
    expect(other.name).not.toBe(name);
    expect(missionText(mission), `${mission} mentions ${other.name}`).not.toContain(other.name);
  });

  it('binds both renamed slots to their authored missions in campaign.json', () => {
    for (const { mission, boss } of SLOTS) {
      const node = campaign.nodes.find((n) => n.id === mission);
      expect(node, `${mission} missing from campaign.json`).toBeDefined();
      expect(node!.act).toBe(2);
      expect(node!.kind).toBe('mission');
      expect(boss.mission).toBe(mission);
    }
  });
});
