#!/usr/bin/env node
/**
 * Restore the legacy base-set boxes in src/doll-layers.json.
 *
 *   node tools/restore-doll-base-layers.mjs
 *
 * These six painted pieces per body are hand-authored for exactly one pose and body (the
 * sword art already includes the gripping hand, the gauntlet spans both hands, the mage robe
 * is cut to the full figure). tools/fit-doll-layers.mjs deliberately leaves keys without a
 * ':' alone; this script is how they get back to their original, verified boxes after an
 * experiment, taken verbatim from the values that used to live in src/doll.ts.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const path = 'src/doll-layers.json';
const j = JSON.parse(readFileSync(path, 'utf8'));

const WARRIOR_WEAPONS = {
  'weapon-bow': { file: 'warrior-weapon-bow.png', x: 26.13, y: 28.88, w: 10.05, h: 49.88 },
  'weapon-axe': { file: 'warrior-weapon-axe.png', x: 10.55, y: 48.38, w: 30.49, h: 32.38 },
  'weapon-mace': { file: 'warrior-weapon-mace.png', x: 15.75, y: 48.88, w: 24.62, h: 26.88 },
  'weapon-spear': { file: 'warrior-weapon-spear.png', x: 22.95, y: 4.75, w: 23.45, h: 90.38 },
  'weapon-dagger': { file: 'warrior-weapon-dagger.png', x: 26.3, y: 49.38, w: 13.07, h: 16.5 },
};

const BASE = {
  'warrior-m': {
    armor: { file: 'warrior-m-armor-plate.png', x: 33.54, y: 17.5, w: 36.1, h: 28.17 },
    shield: { file: 'warrior-m-shield-round.png', x: 54.52, y: 35.46, w: 24.33, h: 25.58 },
    boots: { file: 'warrior-m-boots-riveted.png', x: 30.86, y: 71.49, w: 35.21, h: 26.06 },
    weapon: { file: 'warrior-m-sword-long.png', x: 9.26, y: 46.81, w: 29.78, h: 37.45 },
    gloves: { file: 'warrior-m-gloves-gauntlet.png', x: 29.07, y: 44.19, w: 33.45, h: 14.07 },
    helm: { file: 'warrior-m-helm-plume.png', x: 40.96, y: 2.33, w: 26.06, h: 21.46 },
    ...WARRIOR_WEAPONS,
  },
  'warrior-f': {
    armor: { file: 'warrior-f-armor-plate.png', x: 33.81, y: 16.44, w: 36.07, h: 39.96 },
    shield: { file: 'warrior-f-shield-round.png', x: 57.18, y: 34.57, w: 23.99, h: 26.08 },
    boots: { file: 'warrior-f-boots-riveted.png', x: 32.62, y: 71.32, w: 35.15, h: 25.79 },
    gloves: { file: 'warrior-f-gloves-gauntlet.png', x: 29.3, y: 40.5, w: 41.67, h: 19.54 },
    weapon: { file: 'warrior-f-sword-long.png', x: 18.82, y: 44.04, w: 19.76, h: 44.12 },
    helm: { file: 'warrior-f-helm-crest.png', x: 43.26, y: 1.91, w: 18.31, h: 19.06 },
    ...WARRIOR_WEAPONS,
  },
  'mage-m': {
    armor: { file: 'mage-m-armor.png', x: 29.72, y: 17.65, w: 43.84, h: 66.14 },
    boots: { file: 'mage-m-boots-tall.png', x: 33.17, y: 81.1, w: 31.96, h: 16.51 },
    gloves: { file: 'mage-m-gloves-rune.png', x: 31.65, y: 48.29, w: 36.58, h: 12.35 },
    weapon: { file: 'mage-m-staff-crystal.png', x: 17.77, y: 8.6, w: 23.38, h: 85.56 },
    helm: { file: 'mage-m-helm-wizard.png', x: 33.19, y: 1.21, w: 33.72, h: 16.76 },
  },
  'mage-f': {
    armor: { file: 'mage-f-armor.png', x: 30, y: 6.11, w: 39.88, h: 90.86 },
    helm: { file: 'mage-f-hat.png', x: 31.67, y: 2.19, w: 36.89, h: 16.63 },
    boots: { file: 'mage-f-boots.png', x: 35.8, y: 82.94, w: 31.78, h: 14.34 },
    gloves: { file: 'mage-f-gloves.png', x: 34.89, y: 47.5, w: 33.62, h: 11.7 },
    weapon: { file: 'mage-f-staff.png', x: 70.05, y: 6.27, w: 15.36, h: 87.91 },
  },
};

let restored = 0;
for (const [body, layers] of Object.entries(BASE)) {
  for (const [k, v] of Object.entries(layers)) {
    j[body][k] = v;
    restored++;
  }
}
writeFileSync(path, JSON.stringify(j, null, 1) + '\n');
console.log(`restored ${restored} legacy base-set boxes in ${path}`);
