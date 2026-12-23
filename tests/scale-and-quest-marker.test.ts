import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ObjectKind, TILE, type GameMap } from '../src/map';
import { Kind } from '../src/sim/combat';
import {
  BOSS_ANIM_DISPLAY_SCALE,
  CITY_BUILDING_SCALE,
  ENEMY_ANIM_DISPLAY_SCALE,
  FAMILY_LEGACY_SCALE_MULT,
  HOUSE_SCALE,
  KIND_RENDER_SCALE,
  LEGACY_TOWNNPC_SCALE,
  NATURE_DEAD_TREE_SCALE,
  NATURE_OAK_PINE_SCALE,
  NPC_LABEL_OFFSET_Y,
  QUEST_MARKER_FONT_SIZE,
  QUEST_MARKER_LABEL_GAP_Y,
  TOWNSFOLK_NPC_SCALE,
  TOWN_FOLK_ROLE_SCALES,
  TREE_SCALE,
  npcLabelBaseY,
  questMarkerY,
} from '../src/render/scale-constants';
import { MARKET_PROP_LAYOUT } from '../src/render/town-art-pack';
import { TOWN_LOOKS } from '../src/render/town-folk';
import { sceneryPlacement } from '../src/terrain';
import { DIR16_DISPLAY_SCALE } from '../src/sprites/hero16';

const root = resolve(__dirname, '..');
const readJson = <T = Record<string, unknown>>(rel: string): T =>
  JSON.parse(readFileSync(resolve(root, rel), 'utf8')) as T;

describe('World scale proportions (humanoids ~52-59 px, buildings >= 2x human height)', () => {
  it('shrinks hero, mercenaries, townsfolk and humanoid enemies without enlarging any people', () => {
    // Old scales before shrink: Hero 2.75, Warrior 1.65, Archer 1.55, Mage 1.6, Gnoll 1.35, Golem 1.85, Imp 1.22
    expect(KIND_RENDER_SCALE[Kind.Hero]).toBeLessThan(2.75);
    expect(KIND_RENDER_SCALE[Kind.Warrior]).toBeLessThan(1.65);
    expect(KIND_RENDER_SCALE[Kind.Archer]).toBeLessThan(1.55);
    expect(KIND_RENDER_SCALE[Kind.Mage]).toBeLessThan(1.6);
    expect(KIND_RENDER_SCALE[Kind.Gnoll]).toBeLessThan(1.35);
    expect(KIND_RENDER_SCALE[Kind.Golem]).toBeLessThan(1.85);
    expect(KIND_RENDER_SCALE[Kind.Imp]).toBeLessThan(1.22);

    // Town NPCs and paket-6 enemy sprites are also shrunk, never enlarged
    expect(TOWNSFOLK_NPC_SCALE).toBeLessThan(0.22);
    expect(LEGACY_TOWNNPC_SCALE).toBeLessThanOrEqual(0.82);
    expect(ENEMY_ANIM_DISPLAY_SCALE).toBeLessThan(1);
    expect(BOSS_ANIM_DISPLAY_SCALE).toBeLessThan(1);
    expect(FAMILY_LEGACY_SCALE_MULT).toBeLessThan(1.32);

    // Fallback town-folk pool mirrors TOWN_FOLK_ROLE_SCALES and stays <= old 1.3
    for (const [role, scale] of Object.entries(TOWN_FOLK_ROLE_SCALES)) {
      expect(TOWN_LOOKS[role as keyof typeof TOWN_LOOKS].scale).toBe(scale);
      expect(scale).toBeLessThanOrEqual(1.3);
    }

    // Measure actual on-screen pixel heights using shipped asset bounds
    const heroHeightPx = 69 * (64 / 96) * KIND_RENDER_SCALE[Kind.Hero]!;
    const hero16HeightPx = 460 * DIR16_DISPLAY_SCALE * KIND_RENDER_SCALE[Kind.Hero]!;
    const warriorHeightPx = 66 * (64 / 96) * KIND_RENDER_SCALE[Kind.Warrior]!;
    const archerHeightPx = 66 * (64 / 96) * KIND_RENDER_SCALE[Kind.Archer]!;
    const mageHeightPx = 66 * (64 / 96) * KIND_RENDER_SCALE[Kind.Mage]!;

    const npcManifest = readJson<{ 'townsfolk-npcs': { npcs: Array<{ name: string; bbox: number[] }> } }>(
      'public/art/sprites/townsfolk-npcs/manifest.json',
    );
    const npcHeightsPx = npcManifest['townsfolk-npcs'].npcs.map(
      (n) => (n.bbox[3]! - n.bbox[1]!) * TOWNSFOLK_NPC_SCALE,
    );
    const avgNpcPx = npcHeightsPx.reduce((a, b) => a + b, 0) / npcHeightsPx.length;

    const enemyAnim = readJson<{ baseCellPx: number; families: Record<string, { cellSize: number; scale: number }> }>(
      'public/art/paket6/enemy-anim.json',
    );
    const raiderArt = enemyAnim.families['sand-raider']!;
    const raiderHeightPx = 351 * (enemyAnim.baseCellPx / raiderArt.cellSize) * raiderArt.scale * ENEMY_ANIM_DISPLAY_SCALE;

    // All human figures sit in a tight ~50-60 px band (no giant hero towering over NPCs)
    for (const h of [heroHeightPx, hero16HeightPx, warriorHeightPx, archerHeightPx, mageHeightPx, avgNpcPx, raiderHeightPx]) {
      expect(h).toBeGreaterThanOrEqual(50);
      expect(h).toBeLessThanOrEqual(60);
    }
    expect(Math.max(heroHeightPx, avgNpcPx) / Math.min(heroHeightPx, avgNpcPx)).toBeLessThan(1.15);
  });

  it('keeps city buildings, terrain houses and trees at least 2x human height', () => {
    const heroHeightPx = 69 * (64 / 96) * KIND_RENDER_SCALE[Kind.Hero]!;
    const minBuildingHeight = heroHeightPx * 2;

    const cityBuildings = readJson<{ frames: Record<string, { frame: { w: number; h: number } }> }>(
      'public/art-wave3/city-buildings.json',
    );
    for (const [key, entry] of Object.entries(cityBuildings.frames)) {
      const renderedH = entry.frame.h * CITY_BUILDING_SCALE;
      expect(renderedH, key).toBeGreaterThanOrEqual(minBuildingHeight);
    }

    const map: GameMap = {
      w: 16,
      h: 16,
      terrain: new Uint8Array(256),
      blocked: new Uint8Array(256),
      height: new Uint8Array(256),
      light: new Uint8Array(256).fill(255),
      objects: [],
    };
    const house = sceneryPlacement(map, { kind: ObjectKind.House, x: 5, y: 5 })!;
    expect(house.h).toBeGreaterThanOrEqual(minBuildingHeight);
    expect(HOUSE_SCALE).toBe(1.8);

    const tree = sceneryPlacement(map, { kind: ObjectKind.Tree, x: 6, y: 6 })!;
    expect(tree.h).toBeGreaterThanOrEqual(minBuildingHeight);
    expect(TREE_SCALE).toBe(1.5);
    expect(NATURE_OAK_PINE_SCALE).toBeGreaterThan(0.76);
    expect(NATURE_DEAD_TREE_SCALE).toBeGreaterThan(0.72);
  });

  it('scales market props down proportionally while keeping test floor > 0.15', () => {
    for (const spot of MARKET_PROP_LAYOUT) {
      expect(spot.scale).toBeGreaterThan(0.15);
      expect(spot.scale).toBeLessThanOrEqual(0.25);
    }
  });
});

describe('NPC overhead labels and floating quest markers (! / ?)', () => {
  it('places NPC label and quest marker cleanly above the tallest NPC head, never on the face', () => {
    const npcManifest = readJson<{ 'townsfolk-npcs': { npcs: Array<{ name: string; bbox: number[] }> } }>(
      'public/art/sprites/townsfolk-npcs/manifest.json',
    );
    const maxNpcHeightPx = Math.max(
      ...npcManifest['townsfolk-npcs'].npcs.map((n) => (n.bbox[3]! - n.bbox[1]!) * TOWNSFOLK_NPC_SCALE),
    );
    // NPC tile centre is py; painted townsfolk anchor at groundY = py + 4 with anchorY = 1
    const py = 10.5 * TILE;
    const npcFeetY = py + 4;
    const npcHeadTopY = npcFeetY - maxNpcHeightPx;

    const labelBottomY = npcLabelBaseY(py, true);
    const markerBottomY = questMarkerY(labelBottomY);

    // Label bottom is strictly above the tallest NPC's head top (negative Y is up)
    expect(labelBottomY).toBeLessThan(npcHeadTopY);
    expect(npcHeadTopY - labelBottomY).toBeGreaterThanOrEqual(6);

    // Quest marker sits strictly above the 12 px name label (no overlap with label or face)
    expect(markerBottomY).toBeLessThan(labelBottomY - 12);
    expect(QUEST_MARKER_LABEL_GAP_Y).toBeGreaterThan(12);
    expect(NPC_LABEL_OFFSET_Y).toBeGreaterThanOrEqual(60);
    expect(QUEST_MARKER_FONT_SIZE).toBeGreaterThanOrEqual(20);
    expect(QUEST_MARKER_FONT_SIZE).toBeLessThanOrEqual(26);

    // Building marks keep base offset 0
    expect(npcLabelBaseY(py, false)).toBe(py);
  });
});
