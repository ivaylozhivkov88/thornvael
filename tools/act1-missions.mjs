#!/usr/bin/env node
/**
 * Per-mission table for an Act I playtest run.
 *
 *   node tools/act1-missions.mjs .planning/playtest/act1-long1 [--json]
 *
 * Reads `run.json` (mission timeline + totals) and `events.json` (what happened
 * inside each mission window), plus the authored map and campaign, and prints
 * one row per Act I mission: entered, when, zones cleared of the node's zones,
 * bosses heard, quest offers/accepts/completions, and whether the node was
 * secured (which is what opens the door onward).
 *
 * Boss music is the game's own boss signal: `boss_start` when a boss is in view
 * and `boss_end` when it is not - a kill or leaving the zone. Names therefore
 * come from the run's own screenshots and logs; this table counts the signals.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const dir = resolve(args.find((a) => !a.startsWith('--')) ?? '.planning/playtest/act1-long1');
const asJson = args.includes('--json');

const readJson = (file, fallback) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};
const run = readJson(join(dir, 'run.json'), null);
if (!run) {
  console.error(`No run.json in ${dir}`);
  process.exit(1);
}
const events = readJson(join(dir, 'events.json'), []);
const campaign = readJson(resolve('public/data/campaign.json'), { nodes: [] });
const map = readJson(resolve('src/worlds/act1-world.map.json'), { zones: [], units: [] });

const tagOf = (zoneId) => {
  const m = /^(m\d\d)/.exec(String(zoneId ?? ''));
  return m ? m[1] : null;
};
const act1 = (campaign.nodes ?? [])
  .filter((node) => (node.act ?? 1) === 1 && node.kind === 'mission')
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const nodeForTag = (tag) => act1.find((node) => node.id.startsWith(`${tag}-`) || node.id === tag) ?? null;

// Authored garrison per zone group: the same count Design C gates a clear on.
const unitsByGroup = new Map();
for (const unit of map.units ?? []) {
  if (!unit.group) continue;
  unitsByGroup.set(unit.group, (unitsByGroup.get(unit.group) ?? 0) + 1);
}
const zonesByTag = new Map();
const garrisonByTag = new Map();
for (const zone of map.zones ?? []) {
  const tag = tagOf(zone.id);
  if (!tag || !zone.group) continue;
  const list = zonesByTag.get(tag) ?? [];
  list.push(zone.id);
  zonesByTag.set(tag, list);
  garrisonByTag.set(tag, (garrisonByTag.get(tag) ?? 0) + (unitsByGroup.get(zone.group) ?? 0));
}

const missions = Array.isArray(run.missions) && run.missions.length ? run.missions : [];
const windows = missions.map((entry, index) => {
  const next = missions[index + 1];
  return {
    ...entry,
    from: Number(entry.atMs ?? (entry.atMin ?? 0) * 60_000),
    to: next ? Number(next.atMs ?? (next.atMin ?? 0) * 60_000) : Number.POSITIVE_INFINITY,
    tag: tagOf(entry.node),
  };
});
const bucketOf = (t) => {
  for (let i = windows.length - 1; i >= 0; i--) {
    if (t >= windows[i].from) return windows[i];
  }
  return null;
};

const rows = windows.map((window) => {
  const node = nodeForTag(window.tag);
  const inside = events.filter((ev) => Number(ev.t) >= window.from && Number(ev.t) < window.to);
  const zones = new Set(inside.filter((ev) => ev.kind === 'zone_enter' && ev.zone).map((ev) => ev.zone));
  const clearedHere = new Set(inside.filter((ev) => ev.kind === 'zone_clear' && ev.zone).map((ev) => ev.zone));
  const cleared = [...(zonesByTag.get(window.tag) ?? [])].filter((id) => clearedHere.has(id));
  const secures = inside.filter((ev) => ev.kind === 'zone_clear' && ev.zone === node?.id);
  const bossStarts = inside.filter((ev) => ev.kind === 'boss_start').length;
  const bossEnds = inside.filter((ev) => ev.kind === 'boss_end').length;
  const offers = new Set(inside.filter((ev) => ev.kind === 'quest_offer' && ev.quest).map((ev) => ev.quest));
  const accepts = new Set(inside.filter((ev) => ev.kind === 'quest_accept' && ev.quest).map((ev) => ev.quest));
  const completes = new Set(inside.filter((ev) => ev.kind === 'quest_complete' && ev.quest).map((ev) => ev.quest));
  const kills = inside.filter((ev) => ev.kind === 'kill').length;
  return {
    id: node?.id ?? window.node,
    title: node?.title ?? '',
    enteredAtMin: window.atMin,
    zonesVisited: zones.size,
    zonesCleared: cleared.length,
    zonesTotal: (zonesByTag.get(window.tag) ?? []).length,
    garrisonTotal: garrisonByTag.get(window.tag) ?? 0,
    kills,
    bossStarts,
    bossEnds,
    bossKilled: bossStarts > 0 && bossEnds > 0,
    offers: [...offers],
    accepted: [...accepts],
    completed: [...completes],
    secured: secures.length > 0,
    securedMin: secures.length ? Math.round(Number(secures[secures.length - 1].t) / 6000) / 10 : null,
    lastEvent: inside.length ? inside[inside.length - 1].kind : null,
  };
});

if (asJson) {
  console.log(JSON.stringify({ dir, ending: run.ending, minutes: run.minutes, rows }, null, 2));
  process.exit(0);
}

const yes = (value) => (value ? 'да' : 'не');
console.log(`\nAct I mission table - ${dir}`);
console.log(`run ending: ${run.ending}, budget ${run.minutes} min, ${run.kills} kills, level ${run.level}, ${run.gold} gold\n`);
console.log('| # | Mission | Entered | Zones | Kills | Boss music on/off | Quests o/a/c | Door on |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [index, row] of rows.entries()) {
  console.log(
    `| ${index + 1} | ${row.id}${row.title ? ` (${row.title})` : ''} | ${row.enteredAtMin} min | ${row.zonesCleared}/${row.zonesTotal} (garrison ${row.garrisonTotal}) | ${row.kills} | ${yes(row.bossStarts > 0)} / ${yes(row.bossKilled)} | ${row.offers.length}/${row.accepted.length}/${row.completed.length} | ${yes(row.secured)}${row.securedMin !== null ? ` @ ${row.securedMin} min` : ''} |`,
  );
}
const entered = new Set(rows.map((row) => row.id));
const missing = act1.filter((node) => !entered.has(node.id));
if (missing.length) console.log(`\nNever entered: ${missing.map((node) => node.id).join(', ')}`);
console.log(`\nTotal authored garrison in Act I: ${[...garrisonByTag.values()].reduce((a, b) => a + b, 0)} foes in ${[...zonesByTag.values()].reduce((a, b) => a + b.length, 0)} zones.`);
if (!existsSync(join(dir, 'victory.json'))) console.log('victory.json: not written (no win detected)');
