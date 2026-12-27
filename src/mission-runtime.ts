import { loadDoc, type LoadedMission } from './mapdoc';
import { BOSS_PROFILES, BossPhaseController, type CampaignBossId } from './sim/ai/boss-phases';
import { CompanionController } from './sim/ai/companion-orders';
import { EliteDirector } from './sim/ai/elite-director';
import { WORLD_SHRINE_KINDS, WorldEventsDirector } from './sim/ai/shrines-events';
import { DIFFICULTY_TIERS, SkirmishModeController } from './sim/ai/skirmish-modes';
import { MonsterAi, SkirmishDirector, placeScenario } from './sim/bot';
import { Kind, Ord } from './sim/combat';
import { applyEarlyGrace } from './sim/early-grace';
import { placeCampaignGoldPiles } from './sim/loot';
import { D2R_BOSS_MODS, applyDynamicSessionRespawn } from './sim/respawn';
import { ScriptRuntime } from './sim/script';
import { Sim } from './sim/sim';
import { DEFAULT_DAY_OFFSET } from './sim/daynight';

export const TEST_KEY = 'thornvael.testmap';

export const SKIRMISH_MAP_NAMES = new Set([
  'Bracken Glade',
  'Scarlet Ridge',
  'Tidebreak Cove',
  'Blackwater Reach',
  'Crossroads of Ash',
  'Shattered Shore',
  'Twin Furies',
  'Inward March',
  'Muddlefen',
  'Shallow Ford',
  'Ashen Tier',
  'Twin Fords of Alder',
  'The Cinder Hourglass',
  'Sunken Causeway',
  'Blackmire Basin',
  'Split-Stone Passes',
  'Lantern Hedge Maze',
  'Vigil of Ironcamp',
  'Four-Corner Keep',
  'Wardstone Atoll',
  'Riverlock Crossroads',
  'Throne of Cinders',
  'Grand Iron Estuary',
]);

export interface MissionDirectors {
  elites: EliteDirector;
  events: WorldEventsDirector;
  bosses: BossPhaseController[];
  bossUnitIds?: number[];
  companions: CompanionController[];
  skirmishMode: SkirmishModeController | null;
  tierName: string;
}

export interface MissionGame {
  loaded: LoadedMission;
  sim: Sim;
  ai: MonsterAi;
  directors?: MissionDirectors;
}

/**
 * Super-Uniques this map already places by hand as zone objectives. The dynamic session respawn must
 * never roll one of them again as a random pack leader, or a session would hold two copies of the
 * same named boss. Reads `objective.su` straight from the loaded document — one source of truth.
 */
function authoredSuperUniqueIds(doc: LoadedMission['doc']): string[] {
  const ids: string[] = [];
  for (const zone of doc.zones ?? []) {
    const su = zone.objective?.su;
    if (su) ids.push(su);
  }
  return ids;
}

type MapModuleLoader = () => Promise<{ default: unknown }>;

const loadOssuary: MapModuleLoader = () => import('./missions/weeping-ossuary.map.json');
const loadGullet: MapModuleLoader = () => import('./missions/gullet-of-dunes.map.json');
const loadDrowned: MapModuleLoader = () => import('./missions/drowned-choir.map.json');
const loadCinder: MapModuleLoader = () => import('./missions/cinder-throne.map.json');
const loadAct1World: MapModuleLoader = () => import('./worlds/act1-world.map.json');
const loadAct2World: MapModuleLoader = () => import('./worlds/act2-world.map.json');
const loadAct3World: MapModuleLoader = () => import('./worlds/act3-world.map.json');
const loadAct4World: MapModuleLoader = () => import('./worlds/act4-world.map.json');

/** Old per-mission keys keep working but load the act's one stitched world. */
function actWorldAliases(act: 2 | 3 | 4, loader: MapModuleLoader): Record<string, MapModuleLoader> {
  const [first, last, side] = act === 2 ? [12, 23, 128] : act === 3 ? [24, 35, 192] : [36, 46, 256];
  const out: Record<string, MapModuleLoader> = {};
  for (let i = first; i <= last; i++) out[`m${String(i).padStart(2, '0')}-${side}`] = loader;
  return out;
}

/** Dynamic per-act/skirmish mission loaders for Vite code-splitting (zero eager JSON in initial bundle). */
export const BUILTIN_MISSION_LOADERS: Readonly<Record<string, MapModuleLoader>> = {
  ford: () => import('./missions/blood-at-the-ford.map.json'),
  ...actWorldAliases(2, loadAct2World),
  ...actWorldAliases(3, loadAct3World),
  ...actWorldAliases(4, loadAct4World),
  'act2-world': loadAct2World,
  'act3-world': loadAct3World,
  'act4-world': loadAct4World,
  'act1-world': loadAct1World,
  market: () => import('./missions/thornwick-market.map.json'),
  'thornwick-market': () => import('./missions/thornwick-market.map.json'),
  'redmarsh-outpost': () => import('./missions/redmarsh-outpost.map.json'),
  'oakhaven-bastion': () => import('./missions/oakhaven-bastion.map.json'),
  'highcrest-citadel': () => import('./missions/highcrest-citadel.map.json'),
  fen: () => import('./missions/whispers-in-the-fen.map.json'),
  ravenwatch: () => import('./missions/nightfall-at-ravenwatch.map.json'),
  sanctum: () => import('./missions/the-sunken-sanctum.map.json'),
  glade: () => import('./missions/bracken-glade.map.json'),
  scarlet: () => import('./missions/scarlet-ridge.map.json'),
  tidebreak: () => import('./missions/tidebreak-cove.map.json'),
  blackwater: () => import('./missions/blackwater-reach.map.json'),
  crossroads: () => import('./missions/crossroads-of-ash.map.json'),
  shattered: () => import('./missions/shattered-shore.map.json'),
  twinfuries: () => import('./missions/twin-furies.map.json'),
  inward: () => import('./missions/inward-march.map.json'),
  muddlefen: () => import('./missions/muddlefen.map.json'),
  shallowford: () => import('./missions/shallow-ford.map.json'),
  ashentier: () => import('./missions/ashen-tier.map.json'),
  m05: () => import('./missions/m05-lantern-passage.map.json'),
  m06: () => import('./missions/m06-greywood-supply.map.json'),
  m07: () => import('./missions/m07-split-vanguard.map.json'),
  m08: () => import('./missions/m08-alder-bridge.map.json'),
  m09: () => import('./missions/m09-ironhide-hunt.map.json'),
  m10: () => import('./missions/m10-undervault-links.map.json'),
  m11: () => import('./missions/m11-ashbrook-retreat.map.json'),
  'weeping-ossuary': loadOssuary,
  'gullet-of-dunes': loadGullet,
  'drowned-choir': loadDrowned,
  'cinder-throne': loadCinder,
  'map1-border-fords': () => import('./missions/map1-border-fords.map.json'),
  'map2-redmarsh-wastes': () => import('./missions/map2-redmarsh-wastes.map.json'),
  'map3-iron-coast': () => import('./missions/map3-iron-coast.map.json'),
  'map4-obsidian-caldera': () => import('./missions/map4-obsidian-caldera.map.json'),
  'skirmish-twin-fords': () => import('./missions/skirmish-twin-fords.map.json'),
  'skirmish-ash-hourglass': () => import('./missions/skirmish-ash-hourglass.map.json'),
  'skirmish-sunken-causeway': () => import('./missions/skirmish-sunken-causeway.map.json'),
  'skirmish-fen-attrition': () => import('./missions/skirmish-fen-attrition.map.json'),
  'skirmish-quarry-passes': () => import('./missions/skirmish-quarry-passes.map.json'),
  'skirmish-lantern-labyrinth': () => import('./missions/skirmish-lantern-labyrinth.map.json'),
  'skirmish-night-bastion': () => import('./missions/skirmish-night-bastion.map.json'),
  'skirmish-four-corners': () => import('./missions/skirmish-four-corners.map.json'),
  'skirmish-wardstone-ring': () => import('./missions/skirmish-wardstone-ring.map.json'),
  'skirmish-riverlock-cross': () => import('./missions/skirmish-riverlock-cross.map.json'),
  'skirmish-citadel-crown': () => import('./missions/skirmish-citadel-crown.map.json'),
  'skirmish-grand-estuary': () => import('./missions/skirmish-grand-estuary.map.json'),
  ossuary: loadOssuary,
  gullet: loadGullet,
  drowned: loadDrowned,
  cinder: loadCinder,
};

export const BUILT_IN_NAMES: ReadonlySet<string> = new Set(Object.keys(BUILTIN_MISSION_LOADERS));

function initMissionDirectors(
  loaded: LoadedMission,
  sim: Sim,
  seed: number,
  useDirector: boolean,
  difficulty = 1,
  ngPlusTier = 0,
): MissionDirectors {
  const elites = new EliteDirector(seed);
  const events = new WorldEventsDirector(seed);
  const bosses: BossPhaseController[] = [];
  const bossUnitIds: number[] = [];
  const companions: CompanionController[] = [];

  for (let i = 0; i < (loaded.doc.shrines?.length ?? 0); i++) {
    const sh = loaded.doc.shrines![i];
    events.addShrine(WORLD_SHRINE_KINDS[i % WORLD_SHRINE_KINDS.length], sh.x * 256, sh.y * 256);
  }

  for (let i = 0; i < sim.count; i++) {
    const fam = loaded.scenario.families?.[i] as CampaignBossId | undefined;
    if (fam && fam in BOSS_PROFILES) {
      bosses.push(new BossPhaseController(fam, sim.cb.hpMax[i], seed + i));
      bossUnitIds.push(i);
    }
    const tier = loaded.scenario.tiers?.[i] ?? 0;
    if (sim.team[i] === 1 && tier >= 3) {
      elites.spawnPack([{ id: i, x: sim.x[i], y: sim.y[i], maxHp: sim.cb.hpMax[i] }], 1);
    }
    if (sim.team[i] === 0 && sim.cb.kind[i] !== Kind.Hero) {
      const arch = sim.cb.kind[i] === Kind.Archer ? 'archer' : sim.cb.kind[i] === Kind.Mage ? 'mage' : 'warrior';
      companions.push(new CompanionController(i, arch, sim.x[i], sim.y[i], sim.cb.hpMax[i]));
    }
  }

  const skirmishMode = useDirector ? new SkirmishModeController('capture_shrines') : null;
  const tierIdx = Math.min(DIFFICULTY_TIERS.length - 1, Math.max(0, difficulty <= 1 ? 0 : difficulty === 2 ? 1 : 2));
  const baseTierName = DIFFICULTY_TIERS[tierIdx].name;
  const tierName = ngPlusTier > 0 ? `${baseTierName} (NG+${ngPlusTier})` : baseTierName;
  return { elites, events, bosses, bossUnitIds, companions, skirmishMode, tierName };
}

/** Build the sim for a loaded mission: units placed, script attached, monsters on watch. */
export function createMission(
  loaded: LoadedMission,
  seed = 1,
  options?: {
    director?: boolean;
    sessionSeed?: number;
    nodeId?: string;
    act?: 1 | 2 | 3 | 4;
    isTownNode?: boolean;
    ngPlusTier?: number;
    difficulty?: number;
    /** Overrides doc.day (used by ?time=… for day/night phases). */
    dayOffset?: number;
  },
): MissionGame {
  const { scenario, map, def, doc } = loaded;
  const ngPlusTier = Math.max(0, Math.floor(options?.ngPlusTier ?? 0));
  const difficulty = Math.max(0, Math.min(3, Math.floor(options?.difficulty ?? 1)));
  const sim = new Sim(map, seed, scenario.teams, {
    combat: true,
    kinds: scenario.kinds,
    // New games/missions start at 07:00 (paket18-020 §2.1); ?time= still overrides.
    dayOffset: options?.dayOffset ?? doc.day ?? DEFAULT_DAY_OFFSET,
    tiers: scenario.tiers,
    families: scenario.families,
    bossMods: scenario.bossMods,
    ngPlusTier,
    act: options?.act ?? 1,
  });
  placeScenario(sim, scenario);
  sim.settle();
  sim.attachTowns(doc.towns ?? [], options?.act);
  if (doc.shrines?.length) sim.attachShrines(doc.shrines);
  sim.attachScript(new ScriptRuntime(structuredClone(def)));
  // Spawn interactive clickable gold piles alongside chests and monster camps (isolated PRNG)
  placeCampaignGoldPiles(sim, doc);

  const townOnly = options?.isTownNode ?? Boolean(doc.towns?.length && !options?.nodeId);
  // If dynamic session respawn is requested for a wilderness / non-town mission, apply it
  if (options?.sessionSeed && !townOnly) {
    applyDynamicSessionRespawn(
      sim,
      scenario,
      options.sessionSeed,
      options.nodeId ?? doc.name,
      options.act ?? 1,
      ngPlusTier,
      authoredSuperUniqueIds(doc),
    );
  }
  if (ngPlusTier > 0 && !townOnly) {
    const extraModBudget = Math.min(3, ngPlusTier);
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0 || sim.hidden[i]) continue;
      const mods = sim.cb.bossMods[i];
      if (!mods || mods.length === 0) continue;
      const next = [...mods];
      for (let m = 0; m < extraModBudget; m++) {
        const cand = D2R_BOSS_MODS[(Math.abs(seed + i * 31 + m * 7) >>> 0) % D2R_BOSS_MODS.length];
        if (!next.includes(cand)) next.push(cand);
      }
      (sim.cb.bossMods as string[][])[i] = next;
    }
  }

  // Act I opens gently, then ramps back to the full bestiary; directors snapshot HP after this.
  applyEarlyGrace(sim, doc.zones ?? [], options?.act ?? 1);

  const useDirector = options?.director ?? SKIRMISH_MAP_NAMES.has(doc.name);
  const ai = useDirector
    ? new SkirmishDirector(structuredClone(scenario.packs), { seed, team: 1 })
    : new MonsterAi(structuredClone(scenario.packs));
  const directors = initMissionDirectors(loaded, sim, seed, useDirector, difficulty, ngPlusTier);
  sim.attachDirectors(directors, townOnly);
  const heroId = sim.hero?.id ?? 0;
  if (heroId >= 0 && heroId < sim.count && sim.team[heroId] === 0 && !sim.hidden[heroId] && sim.cb.hp[heroId] > 0) {
    for (let i = 0; i < sim.count; i++) {
      if (
        i !== heroId &&
        sim.team[i] === 0 &&
        !sim.hidden[i] &&
        sim.cb.hp[i] > 0 &&
        sim.cb.ord[i] === Ord.Guard &&
        sim.cb.aux[i] === 0 &&
        sim.cb.tgt[i] === -1
      ) {
        sim.cb.ord[i] = Ord.Defend;
        sim.cb.aux[i] = heroId;
        sim.cb.tgt[i] = -1;
      }
    }
  }
  return { loaded, sim, ai, directors };
}

/** Dynamically load a built-in mission chunk on demand, or `test` from localStorage. */
export async function loadMissionByName(name: string): Promise<LoadedMission> {
  if (name === 'test') {
    const raw = localStorage.getItem(TEST_KEY);
    if (!raw) throw new Error('No test map found. Open the editor and press Test play.');
    return loadDoc(JSON.parse(raw));
  }
  if (name === 'kids-paradise-opening') {
    const mod = await import('./missions/kids-paradise-opening.map.json');
    return loadDoc(mod.default);
  }
  if (name === 'act1-world') {
    const mod = await import('./worlds/act1-world.map.json');
    return loadDoc(mod.default);
  }
  const loader = BUILTIN_MISSION_LOADERS[name];
  if (!loader) throw new Error(`Unknown mission "${name}".`);
  const mod = await loader();
  return loadDoc(mod.default);
}
