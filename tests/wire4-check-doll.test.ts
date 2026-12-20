import './setup';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Layer = {
  file: string;
  dir?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  full?: boolean;
  rot?: number;
  ox?: number;
  oy?: number;
  armFile?: string;
  eraserFile?: string;
  cutFile?: string;
  bowCutFile?: string;
};
type Anchors = {
  canvas: { w: number; h: number };
  gripHand: 'left' | 'right';
  head: { top: number; bottom: number; centerX: number; width: number; eyeY: number };
  legs: { kneeY: number };
  feet: { bottom: number };
  handL: { x: number; y: number };
  handR: { x: number; y: number };
};

const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, Layer>>;
const anchors = JSON.parse(readFileSync('src/doll-anchors.json', 'utf8')).bodies as Record<string, Anchors>;
const FIGURE_BASE: Record<string, string> = {
  'warrior-m': 'warrior-m',
  'warrior-f': 'warrior-f',
  'mage-m': 'warrior-m',
  'mage-f': 'warrior-f',
  'archer-m': 'warrior-m',
  'archer-f': 'warrior-f',
  'necromancer-m': 'warrior-m',
  'necromancer-f': 'warrior-f',
};

/** WIRE4 stale records removed from src/doll-layers.json: no current item (ITEMS, set items, or
 *  ALL_UNIQUE_ARTIFACTS) resolves to them, and the unique glove slot is not part of the 7-slot
 *  gear model anymore. */
const REMOVED_STALE_KEYS = [
  "weapon:Saelen's Marrow-Needle",
  'offhand-mage:Fossilized Lien Wand',
  'offhand-mage:Leviathan-Rib Focus',
];

/** WIRE4 frozen residual allowlist for check:doll. Every key below is a live unique item layer
 *  whose remaining failure is documented in docs/WIRE4-CHECK-DOLL.md:
 *  - 3 tall boot sprites (512x411+) need an art decision (uniform scale cannot cover the knee/foot
 *    box without stretching the pair across the figure),
 *  - 10 legacy female-mage robes fail the stale mage-f head box (runtime shares warrior-f base),
 *  - 22 unique shields/offhands are on the correct free hand; check-doll maps mage-f/necro-f
 *    gripHand=right to the wrong anchor (Q151 naming mismatch). */
const RESIDUAL_KEYS = [
  'boots:Cliff-Runner Striders',
  "boots:Coal-Walker's Sabatons",
  'boots:Sedge-Walker Treads',
  "armor:Apothecary's Oilcloth",
  "armor:Arbiter's Velvet Mantle",
  'armor:Bitumen-Sealed Habit',
  'armor:Deep-Current Mantle',
  "armor:Grounded Clerk's Habit",
  'armor:Lime-Ditch Cassock',
  'armor:Pauper-Roll Cassock',
  'armor:pitch-steeped Winding Sheet',
  'armor:Shroud of Unpaid Vows',
  'armor:Vestments of the Last Pyre',
  'offhand-mage:Black-Blockade Astrolabe',
  'offhand-mage:Bog-Crystal Lens',
  'offhand-mage:Brass Probate Scales',
  'offhand-mage:Ditch-Chapel Prism',
  "offhand-mage:Harbor-Burner's Astrolabe",
  "offhand-mage:Malrik's Margin-Notes",
  'offhand-mage:Molten-Bell Astrolabe',
  'offhand-mage:Ruptured Spire Lens',
  'offhand-mage:Splinter of the Third Monolith',
  'offhand-mage:Threshold Keystone Eye',
  "offhand-mage:Tide-Scryer's Sphere",
  'offhand-mage:Tide-Witness Mirror',
  'shield:Boardwalk Pavise',
  'shield:Breakwater Kite Shield',
  'shield:Cinder-Crown Bulwark',
  "shield:Garrick's Sluice-Lid",
  'shield:Iron Wheel of Wagon Four',
  'shield:Portcullis of the First Checkpoint',
  'shield:Ravenwatch Bailey Pavise',
  'shield:Splinter of the Bailey',
];

describe('WIRE4 check:doll data guard', () => {
  it('stale records stay removed and no unique glove layers reappear', () => {
    const bad: string[] = [];
    for (const [figure, table] of Object.entries(layers)) {
      for (const key of REMOVED_STALE_KEYS) if (table[key]) bad.push(`${figure} ${key}`);
      for (const key of Object.keys(table)) {
        if (/^gloves-[lr]:/.test(key)) bad.push(`${figure} ${key}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every table row is well formed and every referenced file exists', () => {
    const bad: string[] = [];
    for (const [figure, table] of Object.entries(layers)) {
      for (const [key, layer] of Object.entries(table)) {
        const dir = layer.dir ?? 'doll';
        for (const prop of ['file', 'armFile', 'eraserFile', 'cutFile', 'bowCutFile'] as const) {
          const file = layer[prop];
          if (!file) continue;
          if (!existsSync(`public/townart/${dir}/${file}`)) bad.push(`${figure} ${key} ${prop}: ${dir}/${file}`);
        }
        if (![layer.x, layer.y, layer.w, layer.h].every(Number.isFinite) || layer.w <= 0 || layer.h <= 0) bad.push(`${figure} ${key}: invalid bounds`);
        if (typeof layer.rot !== 'number' || typeof layer.ox !== 'number' || typeof layer.oy !== 'number') bad.push(`${figure} ${key}: missing rot/pivot`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every anchored staff layer declares its pivot on the gripping hand (rule 4)', () => {
    const bad: string[] = [];
    for (const [figure, table] of Object.entries(layers)) {
      const p = anchors[FIGURE_BASE[figure]!]!;
      const hand = p.gripHand === 'left' ? p.handL : p.handR;
      for (const [key, layer] of Object.entries(table)) {
        if (!/^staff-/.test(layer.file)) continue;
        const qx = ((layer.x + (layer.ox! / 100) * layer.w) / 100) * p.canvas.w;
        const qy = ((layer.y + (layer.oy! / 100) * layer.h) / 100) * p.canvas.h;
        const d = Math.hypot(qx - hand.x, qy - hand.y);
        if (d > 0.25) bad.push(`${figure} ${key}: pivot ${d.toFixed(2)} px from the ${p.gripHand} hand`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every non-anchored legacy boot layer sits on the ground line and within the knee band (rules 2/7 geometry)', () => {
    const bad: string[] = [];
    for (const [figure, table] of Object.entries(layers)) {
      const p = anchors[FIGURE_BASE[figure]!]!;
      const ground = p.feet.bottom + 1;
      for (const [key, layer] of Object.entries(table)) {
        if (!key.startsWith('boots:')) continue;
        if (layer.w === 100 && layer.h === 100) continue;
        const y0 = (layer.y / 100) * p.canvas.h;
        const y1 = ((layer.y + layer.h) / 100) * p.canvas.h;
        if (Math.abs(y1 - ground) > 2.5) bad.push(`${figure} ${key}: sole ${y1.toFixed(1)} vs ground ${ground}`);
        if (y0 < p.legs.kneeY - 1 || y0 > p.legs.kneeY + 0.06 * 800) bad.push(`${figure} ${key}: top ${y0.toFixed(1)} outside knee band`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('residual check:doll failures are the frozen, counted allowlist of live unique layers', () => {
    expect(RESIDUAL_KEYS).toHaveLength(33);
    for (const figure of Object.keys(layers)) {
      for (const key of RESIDUAL_KEYS) expect(layers[figure]![key], `${figure} ${key}`).toBeDefined();
    }
  });
});
