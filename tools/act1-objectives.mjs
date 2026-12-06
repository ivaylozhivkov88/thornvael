#!/usr/bin/env node
/**
 * Authored zone objectives for the Act I stitched world.
 *
 *   node tools/act1-objectives.mjs         # apply (idempotent)
 *   node tools/act1-objectives.mjs --check # verify only, write nothing
 *
 * The design lives in `.planning/ZONE-OBJECTIVES.md`: one objective per zone (`fetch`, `take`, `su`,
 * `boss`), never „kill every enemy“. This tool writes the objective into `src/worlds/act1-world.map.json`
 * and promotes the marked unit (a plain foe becomes the elite that drops the quest item; a Super-Unique
 * zone gets its named family, which `src/main.ts` turns into a real encounter on load).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const MAP = resolve('src/worlds/act1-world.map.json');
const checkOnly = process.argv.includes('--check');

/** zone id → [objective kind, label, extra]. `unit` is the world unit index the objective needs. */
const OBJECTIVES = {
  'm01-outskirts': ['take', 'Slay Briar Matron and take the Ford Ledger', { item: 'Ford Ledger', unit: 36, elite: 'Briar Matron' }],
  'm01-willows': ['fetch', 'Recover the Drowned Reliquary', { item: 'Drowned Reliquary', x: 331, y: 198 }],
  'm01-ford': ['take', 'Slay the Ford Warden and take the River Seal', { item: 'River Seal', unit: 72, elite: 'The Ford Warden' }],
  'm01-granary': ['fetch', 'Open the Granary Strongbox', { item: 'Granary Strongbox', x: 680, y: 103 }],
  'm01-bluff': ['su', 'Slay Thornmaw the Ironroot', { unit: 88, su: 'bramblefist-oakhulk' }],
  'm01-warcamp': ['boss', 'Slay Warlord Grok’tar', { unit: 105 }],
  m02: ['fetch', 'Take the Fen Lantern', { item: 'Fen Lantern', x: 320, y: 401 }],
  m03: ['take', 'Slay the Bell-Warden and take the Ravenwatch Key', { item: 'Ravenwatch Key', unit: 165, elite: 'The Bell-Warden' }],
  m04: ['fetch', 'Take the Sunken Signet', { item: 'Sunken Signet', x: 140, y: 430 }],
  m05: ['fetch', 'Take the Lantern Passage Scroll', { item: 'Lantern Passage Scroll', x: 58, y: 437 }],
  m06: ['su', 'Slay Malgath, Chanter of the Pyre', { unit: 205, su: 'pyre-chanter-malgath' }],
  m07: ['take', 'Slay the Vanguard Captain and take the Split Orders', { item: 'Split Orders', unit: 218, elite: 'Vanguard Captain' }],
  m08: ['fetch', 'Take the Alder Bridge Ward', { item: 'Alder Bridge Ward', x: 228, y: 583 }],
  m09: ['su', 'Slay Krag Ironhide', { unit: 237, su: 'krag-ironhide' }],
  m10: ['fetch', 'Take the Undervault Seal', { item: 'Undervault Seal', x: 357, y: 582 }],
  m11: ['boss', 'Slay Morvessa, the Widow of Ashbrook', { unit: 286 }],
};

const doc = JSON.parse(readFileSync(MAP, 'utf8'));
const problems = [];
const seen = new Set();

for (const [zoneId, [kind, label, extra]] of Object.entries(OBJECTIVES)) {
  const zone = doc.zones?.find((z) => z.id === zoneId);
  if (!zone) {
    problems.push(`no zone ${zoneId}`);
    continue;
  }
  seen.add(zoneId);
  const objective = { kind, label };
  if (extra.item) objective.item = extra.item;
  if (extra.x !== undefined) {
    objective.x = extra.x;
    objective.y = extra.y;
  }
  if (extra.unit !== undefined) objective.unit = extra.unit;
  if (extra.su) objective.su = extra.su;

  const unit = extra.unit !== undefined ? doc.units[extra.unit] : undefined;
  if (extra.unit !== undefined && !unit) problems.push(`${zoneId}: no unit ${extra.unit}`);
  if (unit && unit.group !== zone.group) problems.push(`${zoneId}: unit ${extra.unit} is not in group ${zone.group}`);

  if (extra.elite) {
    // A plain garrison foe becomes the zone's marked elite: two affixes read as elite to both the
    // rank split and CombatState; the quest drop is spawned on its death by the clear rule.
    unit.tier = Math.max(2, unit.tier ?? 1);
    unit.bossMods = ['extra_strong', 'magic_resistant'];
    // The zone's objective must be a live, attackable foe from the first tick. Authored zone units
    // start dormant and are phased in by an entry trigger; a marked objective that is still dormant
    // while the zone reads as „empty“ leaves the bot standing on an invisible elite (probe 1).
    unit.dormant = false;
  } else if (extra.su) {
    unit.family = extra.su;
    unit.vip = true;
    unit.bossMods = undefined;
    unit.dormant = false;
  }
  zone.objective = objective;
}

// Act I mission zones all carry an objective now; a missing row would silently fall back to the
// old „clear the whole garrison“ rule, which is exactly what this change removes.
for (const zone of doc.zones ?? []) {
  if (zone.group && !seen.has(zone.id)) problems.push(`zone ${zone.id} has no objective row`);
}
if (problems.length) {
  console.error(`Act I objectives failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`Act I objectives present: ${seen.size} zones.`);
} else {
  writeFileSync(MAP, `${JSON.stringify(doc, null, 2)}\n`);
  console.log(`Act I objectives written to ${MAP} (${seen.size} zones).`);
}
