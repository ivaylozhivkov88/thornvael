import { loadDoc, type LoadedMission } from './mapdoc';
import {
  BUILT_IN_NAMES,
  SKIRMISH_MAP_NAMES,
  TEST_KEY,
  createMission,
  loadMissionByName,
  type MissionDirectors,
  type MissionGame,
} from './mission-runtime';
export {
  BUILT_IN_NAMES,
  SKIRMISH_MAP_NAMES,
  TEST_KEY,
  createMission,
  loadMissionByName,
  type MissionDirectors,
  type MissionGame,
};
import ashentier from './missions/ashen-tier.map.json';
import blackwater from './missions/blackwater-reach.map.json';
import blood from './missions/blood-at-the-ford.map.json';
import crossroads from './missions/crossroads-of-ash.map.json';
import fen from './missions/whispers-in-the-fen.map.json';
import glade from './missions/bracken-glade.map.json';
import inward from './missions/inward-march.map.json';
import market from './missions/thornwick-market.map.json';
import redmarshOutpost from './missions/redmarsh-outpost.map.json';
import oakhavenBastion from './missions/oakhaven-bastion.map.json';
import highcrestCitadel from './missions/highcrest-citadel.map.json';
import muddlefen from './missions/muddlefen.map.json';
import opening from './missions/kids-paradise-opening.map.json';
import ravenwatch from './missions/nightfall-at-ravenwatch.map.json';
import sanctum from './missions/the-sunken-sanctum.map.json';
import scarlet from './missions/scarlet-ridge.map.json';
import shallowford from './missions/shallow-ford.map.json';
import shattered from './missions/shattered-shore.map.json';
import tidebreak from './missions/tidebreak-cove.map.json';
import twinfuries from './missions/twin-furies.map.json';
import m05 from './missions/m05-lantern-passage.map.json';
import m06 from './missions/m06-greywood-supply.map.json';
import m07 from './missions/m07-split-vanguard.map.json';
import m08 from './missions/m08-alder-bridge.map.json';
import m09 from './missions/m09-ironhide-hunt.map.json';
import m10 from './missions/m10-undervault-links.map.json';
import m11 from './missions/m11-ashbrook-retreat.map.json';
import ossuary from './missions/weeping-ossuary.map.json';
import gullet from './missions/gullet-of-dunes.map.json';
import drowned from './missions/drowned-choir.map.json';
import cinder from './missions/cinder-throne.map.json';
import map1_border_fords from './missions/map1-border-fords.map.json';
import map2_redmarsh_wastes from './missions/map2-redmarsh-wastes.map.json';
import map3_iron_coast from './missions/map3-iron-coast.map.json';
import map4_obsidian_caldera from './missions/map4-obsidian-caldera.map.json';
import act1World from './worlds/act1-world.map.json';
import act2World from './worlds/act2-world.map.json';
import act3World from './worlds/act3-world.map.json';
import act4World from './worlds/act4-world.map.json';

import sk_skirmish_twin_fords from './missions/skirmish-twin-fords.map.json';
import sk_skirmish_ash_hourglass from './missions/skirmish-ash-hourglass.map.json';
import sk_skirmish_sunken_causeway from './missions/skirmish-sunken-causeway.map.json';
import sk_skirmish_fen_attrition from './missions/skirmish-fen-attrition.map.json';
import sk_skirmish_quarry_passes from './missions/skirmish-quarry-passes.map.json';
import sk_skirmish_lantern_labyrinth from './missions/skirmish-lantern-labyrinth.map.json';
import sk_skirmish_night_bastion from './missions/skirmish-night-bastion.map.json';
import sk_skirmish_four_corners from './missions/skirmish-four-corners.map.json';
import sk_skirmish_wardstone_ring from './missions/skirmish-wardstone-ring.map.json';
import sk_skirmish_riverlock_cross from './missions/skirmish-riverlock-cross.map.json';
import sk_skirmish_citadel_crown from './missions/skirmish-citadel-crown.map.json';
import sk_skirmish_grand_estuary from './missions/skirmish-grand-estuary.map.json';

/** Old per-mission map keys all play on the act's one stitched world (`m12-128` → `act2-world`). */
function actWorldAliases(act: 2 | 3 | 4, world: unknown): Record<string, unknown> {
  const [first, last, side] = act === 2 ? [12, 23, 128] : act === 3 ? [24, 35, 192] : [36, 46, 256];
  const out: Record<string, unknown> = {};
  for (let i = first; i <= last; i++) out[`m${String(i).padStart(2, '0')}-${side}`] = world;
  return out;
}

/** Missions that ship with the game, by the name used in `?mission=`. */
export const BUILT_IN: Record<string, unknown> = {
  ford: blood,
  market,
  'thornwick-market': market,
  fen,
  'redmarsh-outpost': redmarshOutpost,
  'oakhaven-bastion': oakhavenBastion,
  'highcrest-citadel': highcrestCitadel,
  ravenwatch,
  sanctum,
  glade,
  scarlet,
  tidebreak,
  blackwater,
  crossroads,
  shattered,
  twinfuries,
  inward,
  muddlefen,
  shallowford,
  ashentier,
  m05, m06, m07, m08, m09, m10, m11,
  ...actWorldAliases(2, act2World),
  ...actWorldAliases(3, act3World),
  ...actWorldAliases(4, act4World),
  'weeping-ossuary': ossuary,
  'gullet-of-dunes': gullet,
  'drowned-choir': drowned,
  'cinder-throne': cinder,
  'map1-border-fords': map1_border_fords,
  'map2-redmarsh-wastes': map2_redmarsh_wastes,
  'map3-iron-coast': map3_iron_coast,
  'map4-obsidian-caldera': map4_obsidian_caldera,
  'act1-world': act1World,
  'act2-world': act2World,
  'act3-world': act3World,
  'act4-world': act4World,
  'skirmish-twin-fords': sk_skirmish_twin_fords,
  'skirmish-ash-hourglass': sk_skirmish_ash_hourglass,
  'skirmish-sunken-causeway': sk_skirmish_sunken_causeway,
  'skirmish-fen-attrition': sk_skirmish_fen_attrition,
  'skirmish-quarry-passes': sk_skirmish_quarry_passes,
  'skirmish-lantern-labyrinth': sk_skirmish_lantern_labyrinth,
  'skirmish-night-bastion': sk_skirmish_night_bastion,
  'skirmish-four-corners': sk_skirmish_four_corners,
  'skirmish-wardstone-ring': sk_skirmish_wardstone_ring,
  'skirmish-riverlock-cross': sk_skirmish_riverlock_cross,
  'skirmish-citadel-crown': sk_skirmish_citadel_crown,
  'skirmish-grand-estuary': sk_skirmish_grand_estuary,
  ossuary,
  gullet,
  drowned,
  cinder,
};

/** The mission a page asked for: a built-in name, or `test` for the map the editor stored. Throws a readable error. */
export function missionFromName(name: string): LoadedMission {
  if (name === 'test') {
    const raw = localStorage.getItem(TEST_KEY);
    if (!raw) throw new Error('No test map found. Open the editor and press Test play.');
    return loadDoc(JSON.parse(raw));
  }
  const doc = name === 'kids-paradise-opening' ? opening : BUILT_IN[name];
  if (!doc) throw new Error(`Unknown mission "${name}".`);
  return loadDoc(doc);
}
