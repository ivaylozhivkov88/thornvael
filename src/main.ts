import { loadDoc } from "./mapdoc";
import { heroHudLevel, heroHudName } from "./hero-presentation";
import { createPanelDismisser } from "./ui/panel-dismiss";
import { registerWorker } from "./updategate";
import { mountUpdateBanner } from "./updatebanner";
import { SteppedQuestAdapter, isEscortSafePlace, type QuestTalkView } from "./sidequests-adapter";
import { grantSteppedQuestRewards } from "./sidequests-rewards";
import type { SteppedQuestDef } from "./sidequests";
import tutorialData from "./data/tutorial.json";
import { loadExtraContent, type ExtraContentKey } from "./content-extras";
import { LoadingScreen } from "./loadingscreen";
import { bootMark } from "./boot-timeline";
import {
  createInstallController,
  isInstallPrompt,
  type InstallPrompt,
} from "./pwa-install";
import {
  attachBlurMuteListeners,
  audioState,
  blip,
  cancelShopEntry,
  isAudioRunning,
  isMusicPlaying,
  play,
  playDialogueVoice,
  playSurfaceFootstep,
  playPickupRustle,
  playShopEntry,
  playNotEnoughMana,
  playInventoryFull,
  playLowHpHeartbeat,
  preloadAudioCues,
  resumeAudio,
  setAmbience,
  setDialogueDucking,
  setMusic,
  setMusicAct,
  setRegionMusicIndex,
  setSkirmishMusic,
  setSpecialMusic,
  setAmbienceAct,
  setSfx,
  stopDialogueVoice,
  suspendAudio,
  whenCoreAudioReady,
  unloadOnDemandAudio,
  unlock,
  audioDebugSnapshot,
  playBossRoar,
  type MusicMode,
} from "./audio";
import {
  getBossMusic,
  resolveBarkVoiceClip,
  resolveDialogueVoiceClip,
} from "./audio-catalog";
import { isBossArt } from "./sprites/units";
import {
  MusicDirector,
  SPELL_CAST_SFX,
  classifyWeapon,
  cueFor,
  pickPotionDrink,
  type CueContext,
} from "./audiologic";
import { ControlGroups, GROUP_COUNT } from "./groups";
import {
  GestureRecognizer,
  pickUnit,
  reticle,
  unitsInBox,
  type Intent,
} from "./input";
import { TILE, generateMap, PropKind, type MapObject } from "./map";
import type { LoadedMission } from "./mapdoc";
import {
  SKIRMISH_MAP_NAMES,
  createMission,
  loadMissionByName,
  type MissionGame,
} from "./mission-runtime";
import { scatterFoes } from "./scatter";
import { respawnFamiliesForAct } from "./sim/respawn";
import {
  actOf,
  actProgress,
  completeClearedZones,
  nodeForZone,
  nodeOf,
  townSeed,
  type Campaign,
} from "./campaign";
import { mergeQuestFlags, setFlag } from "./campaign-flags";
import { loadCampaign, readRecord, writeRecord } from "./campaignstore";
import { applyCarryover, extractCarryover, waivePurse } from "./carryover";
import { MERC_CAP, capMercs, partyMercIds } from "./party";
import { bondsForMercIndex } from "./sim/mercenary-bonds";
import { characterCarry, characterLevel, getCharacter, refreshCharacterLevel, saveCharacter } from "./characters";
import { CLASS_KEYS, DIFFICULTY_KEYS, freshRecordAt, type CampaignRecord } from "./flow";
import { activeWorldExits, nextZoneNavLeg } from "./connected-world";
import { clearedNodeIds, clearedZoneIds, spawnTileForNode, zoneClearBounty, zoneGarrison, type ZoneFoe } from "./world-zones";
import { type ZoneObjective, type ZoneObjectiveState } from "./zone-objectives";
import { createCampaignLifecycle } from "./campaign-lifecycle";
import { createInputController } from "./input-controller";
import { keybindManager } from "./keybinds";
import { resumeSave, type SaveFile, type SaveState } from "./save";
import { autoSlotFor, getSave, isAutoSlot, restoreSaveCampaign } from "./savedb";
import { SaveUi, simulationPaused } from "./saveui";
import { applyZoneEventChoiceOnce, isZoneEventShown, zoneEventFlag, zoneEventTitle } from "./zone-events";
import { TownUi, type ShopTrade } from "./townui";
import {
  Role,
  ROLE_COUNT,
  Tfx,
  isTownMerchantNpc,
  itemRarity,
  priceOf,
  sellPrice,
  townCommand,
  type NpcDef,
} from "./sim/town";
import { MissionUi, showMissionMenu } from "./missionui";
import { Minimap } from "./minimap";
import { AutomapOverlay } from "./automap";
import { Renderer, type View } from "./render";
import {
  getTownDefNpcLiveTileCenter,
  setTownNpcRoutineContext,
  townNpcRoutineSnapshot,
} from "./render/town-npc-motion";
import {
  Bot,
  MonsterAi,
  battleScenario,
  fightScenario,
  placeScenario,
  setupCrowd,
  setupSquads,
  type Scenario,
} from "./sim/bot";
import { DEFS, Elem, Kind, Ord, lootPos, nearestLoot, strike } from "./sim/combat";
import { dir16 } from "./sim/path";
import { mercPrice } from "./sim/difficulty";
import { D2InteractionController } from "./sim/movement";
import {
  evaluateAutoCast,
  computeRegroupFormation,
  performLootSweep,
  stepAutoNavigate,
  type SquadStance,
} from "./sim/tactics";
import { DEFAULT_DAY_OFFSET, clockText, dayPhase, dayTimeOffset, heroLightIntensity, heroLightRadius } from "./sim/daynight";
import { SHOP_CLOSED_TEXT, TAVERN_REST_TOAST, isShopOpen } from "./sim/town-hours";
import { HeroUi } from "./heroui";
import { staminaMax } from "./sim/mechanics";
import { jsonUnique } from "./sim/affixes";
import {
  MAX_SPELL_RANK,
  SKILL_MAX,
  SKILL_NAMES,
  WHY_TEXT,
  addHeroXp,
  addItem,
  createHero,
  heroKnowsSpell,
  getMonsterRank,
  spawnBagAt,
  spellPrereqMet,
  spellRankLevelNeed,
  spellRankOf,
  type HeroSkillId,
  type HeroState,
} from "./sim/hero";
import { HERO_SKILL_STATS } from "./sim/hero-skill-stats";
import { Cls, Ik, getItemDef, itemId, itemText, Slot } from "./sim/items";
import { itemScore } from "./playtest/shopper";
import { canAllocateSkill, createSkillTreeState } from "./skills/engine";
import { getSkillNode, getSkillTreeForClass } from "./skills/trees";
import type { SkillClass } from "./skills/types";
import {
  checkWaypointTouch,
  checkZoneExitTouch,
  ADVENTURE_OBJECT_KINDS,
} from "./sim/script";
import { getSuperUniqueForUnit, spawnSuperUniqueInPack } from "./sim/super-uniques";
import { loadGameData } from "./loaddata";
import { loadHeroVoices, heroBark } from "./herovoice";
import {
  loadAchievements,
  achKills,
  achTrack,
  achReset,
  achHired,
  achLevel,
  achGold,
  achWin,
  achCampaign,
} from "./achievements";
import {
  loadMissionContent,
  loadMissionHints,
  loadItemFlavor,
  loadFlavorLists,
  loadMonsterCodex,
  loadCodexLore,
  loadTownBarks,
  loadSpellText,
  defeatFlavor,
  loadDifficultyFlavor,
  difficultyLine,
  loadMercLines,
  mercContent,
  mercHireLine,
  regionEnterLine,
  loadHeroFlavor,
  promotionLine,
  classBanter,
  missionRadio,
  loadBarkContent,
  mercBark,
  bossLine,
  bossPhaseAtHp,
  bossCalloutAt,
  bossDropLine,
  type BossContent,
  setMercAct,
} from "./missioncontent";
import {
  DANGER_RADIUS_TILES,
  MissionRadioTriggers,
  objectiveProgress,
} from "./mission-radio-triggers";
import {
  applyChoiceEffect,
  applyMissionStartEffects,
  type ChoiceSide,
} from "./mission-choice";
import { sqTrack, sqFinish, sideQuestBonusGold, type AdvanceStepResult } from "./sidequests";
import { DebugPanel } from "./debugpanel";
import { KNOWN_HI, SPELLS, St, Tk, maskHas } from "./sim/spelldata";
import { addStatus, validTarget } from "./sim/spells";
import { SHIELD_BASH_SID, heroHasShield } from "./sim/shield-rule";
import { installDebugBridge } from "./debug-bridge";
import { installScrollAffordance } from "./ui/scroll-affordance";
import {
  botInput,
  buildSnapshot,
  applyAct,
  installPlaytestBridge,
  type ActionOutcome,
  type BotInput,
  type PlaytestProbeUnit,
  type PlaytestSnapshot,
  type PlaytestZonePopulation,
  type RawSnapshot,
} from "./playtest/bridge";
import { telemetry } from "./playtest/telemetry";
import { DamageAggregator, type DamageBucket } from "./playtest/damage-aggregator";
import { damageTakenEvent, questTalkEvents, shopTradeEvents } from "./playtest/game-events";
import { EscortTether, escortTrackerSuffix } from "./escort-tether";
import type { VictoryScreenContext } from "./victory-screen";
import {
  FP,
  Sim,
  TICKS_PER_SECOND,
  type Command,
  type OrderName,
} from "./sim/sim";
import { regionAtTile } from "./atmosphere";
import { zoneAnnouncer, type ZoneArrival } from "./zonebanner";
import { cityQuestBarks } from "./city-quest-barks";
import { zoneBarks } from "./zone-barks";
import {
  buildZoneContent,
  loadZoneContent,
  type ZoneContent,
  type ZoneEvent,
} from "./zone-content";
import { zoneHunt } from "./missionui";
import { globalQuestNavigator } from "./questlog";
import { S } from "./strings";
import { LOW_HP_TIP, Tips, hydrateCuratedTips } from "./tips";
import { loadLocationPlaques } from "./data/text/index";
import { applyUxSettings, loadUxSettings } from "./ui-extra/settings-panel";
import { readPreferences, writePreference } from "./preferences";
import { getDeviceProfile } from "./device-tier";
import {
  type AdaptiveState,
  createAdaptiveState,
  effectivePreset,
  estimateRefreshHz,
  FrameTimeMonitor,
  GRAPHICS_MODE_STORAGE_KEY,
  GRAPHICS_PRESETS,
  type GraphicsMode,
  type GraphicsPreset,
  LEGACY_QUALITY_STORAGE_KEY,
  nextGraphicsMode,
  parseGraphicsMode,
  resolveGraphicsMode,
  stepAdaptiveQuality,
} from "./adaptive-quality";
import { detectBiomeFromMap } from "./aesthetic-vfx";
import { DoubleTap, unitsOfKind } from "./touchx";
import { SquadBar, extractSquadMembers } from "./ui/squad-bar";
import { ConfirmDialog } from "./ui/confirm-dialog";
import { createSaveExitConfirmer } from "./ui/save-exit-confirm";
import { CameraController } from "./camera";
import { LootOverlayManager } from "./loot-overlay";
import { DropLog, itemUseAt } from "./ui/drop-log";
import { grailFeedLine } from "./ui/grail-feed";
import {
  HudController,
  getBeltPotions as getBeltPotionsHelper,
} from "./hud-controller";
import { discoverBossTrophy, discoverItem, onGrailDiscovery } from "./codex";
import { SpellbookUi } from "./spellbookui";
import { ClassSkillsUi } from "./skillsscreen";
import { PauseMenu } from "./pausemenu";
import { initMobileHud } from "./ui/mobile-hud";
import {
  GamepadController,
  SkillAssignmentModal,
  D2RActionBarUi,
} from "./gamepad";
import { VirtualStick } from "./virtualstick";
import { getHubEvolutionStage } from "./data/hub-evolution";
import { IsoMainRenderer } from "./iso-main";
import "./style.css";
import "./styles/q149b-no-scroll.css";
import "./styles/look-addendum.css";
import "./ui/squad-bar.css";

const initialParams = new URLSearchParams(location.search);
const loadingScreen =
  initialParams.size > 0 && !initialParams.has("menu")
    ? new LoadingScreen({
        mission: initialParams.get("mission"),
        campaign: initialParams.get("campaign"),
        biome: initialParams.get("biome"),
      })
    : null;
bootMark("screen");
loadingScreen?.setStatus("Loading realm chronicles...", 8);

await loadGameData(); // item and spell tables, before any sim or mission is built
bootMark("data");
applyUxSettings(loadUxSettings());
attachBlurMuteListeners();
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("contextmenu", (e) => e.preventDefault());
const nav = navigator as Navigator & { standalone?: boolean };
let persisted: boolean | string = "?";
let earlyInstallPrompt: InstallPrompt | null = null;
let onDeferredInstall: ((ev: InstallPrompt) => void) | null = null;
window.addEventListener("beforeinstallprompt", (e) => {
  if (isInstallPrompt(e)) {
    e.preventDefault();
    earlyInstallPrompt = e;
    onDeferredInstall?.(e);
  }
});
void nav.storage?.persist?.().then(
  (ok) =>
    void nav.storage
      ?.estimate?.()
      .then(
        (q) =>
          (persisted = `${ok} (${Math.round((q.usage ?? 0) / 1024)} KB of ${Math.round((q.quota ?? 0) / 1048576)} MB)`),
      ),
  () => (persisted = "error"),
);
void hydrateCuratedTips();
void loadLocationPlaques(import.meta.env.BASE_URL).catch(() => undefined);

const $ = (id: string): HTMLElement => document.getElementById(id)!;
let spellbookUi!: SpellbookUi;
let classSkillsUi!: ClassSkillsUi;
const params = initialParams;
/** Zone-to-zone travel reloads the page, so the mission intro must not play a second time. */
const seamlessEntry = params.has("resume");
/** The persistent hero that plays this page (picked on the hero screen); null for a one-off hero. */
let activeChar = params.has("char")
  ? await getCharacter(params.get("char")!)
  : null;
const crowd = params.has("crowd"); // 300 units, all yours, no combat: the crowd-movement benchmark
const stress = params.has("stress");
const battle = params.has("battle"); // 150 against 150, both sides swarm: the combat benchmark
const diag = params.has("diag"); // self-test panel for phones
const debug = params.has("debug") || stress || crowd || battle;
// A bare address (or ?menu) opens the campaign shell: main menu, hero creation, global map. Nodes start through ?mission=..&campaign=..
if (params.size === 0 || params.has("menu")) {
  loadingScreen?.hide();
  const { runShell } = await import("./shell");
  await runShell(registerWorker);
}
loadingScreen?.setStatus("Unfolding campaign atlas...", 22);

// --- world ---
const missionName = params.get("mission");
let loadedMission: LoadedMission | null = null;
let missionError = "";
// `?load=<slot>` resumes a save (the autosave is slot `auto`): the save carries its own map.
const loadId = params.get("load");
let resumed: { save: SaveFile; game: MissionGame } | null = null;
if (loadId && !crowd && !stress && !battle) {
  try {
    const save = await getSave(loadId);
    if (!save) {
      if (isAutoSlot(loadId)) {
        location.replace("./?menu=hub");
      }
      throw new Error(`"${loadId}" is empty.`);
    }
    resumed = { save, game: resumeSave(save) };
    loadedMission = resumed.game.loaded;
  } catch (e) {
    missionError = (e as Error).message;
  }
}
// A loaded slot carries its owning hero id: resolve the persistent hero from the save itself,
// so Continue/slot load keeps tagging future saves and never drops back to an untagged one.
if (resumed?.save.state.characterId) {
  const owner = await getCharacter(resumed.save.state.characterId);
  if (owner) activeChar = owner;
}
if (!resumed && missionName && !crowd && !stress && !battle) {
  try {
    loadedMission = await loadMissionByName(missionName);
  } catch (e) {
    missionError = (e as Error).message;
  }
}
bootMark("world");
const expeditionSeed = params.get("expedition");
if (
  !resumed &&
  !loadedMission &&
  expeditionSeed &&
  !crowd &&
  !stress &&
  !battle
) {
  try {
    const seed = Number.parseInt(expeditionSeed, 10) || 12345;
    const biome =
      (params.get("biome") as
        | "forest"
        | "marsh"
        | "desert"
        | "crypt"
        | "oasis"
        | "highlands"
        | "volcanic") || "forest";
    const { generateExpeditionMap } = await import("./map-generator");
    const { loadDoc } = await import("./mapdoc");
    const doc = generateExpeditionMap({ seed, biome, size: 64 });
    loadedMission = loadDoc(doc);
    const { setTerrainTheme } = await import("./terrain");
    await setTerrainTheme(biome, seed);
  } catch (e) {
    missionError = (e as Error).message;
  }
}
const skirmishSeed = params.get("randskirmish");
if (
  !resumed &&
  !loadedMission &&
  skirmishSeed &&
  !crowd &&
  !stress &&
  !battle
) {
  try {
    const seed = Number.parseInt(skirmishSeed, 10) || 12345;
    const biome =
      (params.get("biome") as
        | "forest"
        | "marsh"
        | "desert"
        | "crypt"
        | "oasis"
        | "highlands"
        | "volcanic") || "forest";
    const pc = Number.parseInt(params.get("players") ?? "2", 10);
    const players = pc >= 4 ? 4 : pc === 3 ? 3 : 2;
    const { generateSkirmishMap } = await import("./skirmish-generator");
    const { loadDoc } = await import("./mapdoc");
    loadedMission = loadDoc(
      generateSkirmishMap({
        seed,
        biome,
        players,
        size: players === 4 ? 80 : 64,
      }),
    );
    const { setTerrainTheme } = await import("./terrain");
    await setTerrainTheme(biome, seed);
  } catch (e) {
    missionError = (e as Error).message;
  }
}
const depthsSeed = params.get("depths");
if (!resumed && !loadedMission && depthsSeed && !crowd && !stress && !battle) {
  try {
    const seed = Number.parseInt(depthsSeed, 10) || 12345;
    const depth = Math.max(
      1,
      Number.parseInt(params.get("depth") ?? "1", 10) || 1,
    );
    const { generateDepthsLevel } = await import("./sim/procgen");
    const { loadDoc } = await import("./mapdoc");
    loadedMission = loadDoc(generateDepthsLevel({ seed, depth, size: 64 }));
  } catch (e) {
    missionError = (e as Error).message;
  }
}
const pinnacleSeed = params.get("pinnacle");
if (
  !resumed &&
  !loadedMission &&
  pinnacleSeed &&
  !crowd &&
  !stress &&
  !battle
) {
  try {
    const { generatePinnacleArena } = await import("./sim/procgen");
    const { loadDoc } = await import("./mapdoc");
    loadedMission = loadDoc(
      generatePinnacleArena({
        seed: Number.parseInt(pinnacleSeed, 10) || 12345,
      }),
    );
  } catch (e) {
    missionError = (e as Error).message;
  }
}
// Campaign node: the record holds the hero pick, difficulty and what the hero carries in.
const campaignId = resumed
  ? (resumed.save.state.node ?? null)
  : params.get("campaign");
let campaign: Campaign | null = null;
let crec: CampaignRecord | null = null;
let isTownNode = false;
if (campaignId && loadedMission) {
  try {
    campaign = await loadCampaign();
    const cNode = nodeOf(campaign, campaignId);
    // Act I is one continuous world: a hand-written or stale URL must not open a solo map for it.
    if (!resumed && actOf(cNode) === 1 && missionName !== "act1-world") {
      loadedMission = await loadMissionByName("act1-world");
    }
    if (cNode.kind === "town") {
      isTownNode = true;
      if (loadedMission.doc.towns?.length) {
        loadedMission.doc.towns[0] = {
          ...loadedMission.doc.towns[0],
          name: cNode.title,
          ...(cNode.tiers ? { tiers: cNode.tiers } : {}),
        };
      }
    }
    crec = resumed
      ? await restoreSaveCampaign(resumed.save, campaign)
      : await readRecord();
    if (!crec && !resumed) {
      // A bare node link (shared URL, bookmark) has no IndexedDB record. Dropping
      // the campaign here used to leave a pretty but dead world: no roads, no
      // quests, no error. Start a fresh record at the link's node instead.
      const [cls, sex, diff] = (params.get("hero") ?? "warrior,m,medium")
        .split(",")
        .map((s) => s.trim().toLowerCase());
      const heroCls = CLASS_KEYS.indexOf(cls as (typeof CLASS_KEYS)[number]);
      const heroDiff = DIFFICULTY_KEYS.indexOf(diff as (typeof DIFFICULTY_KEYS)[number]);
      crec = freshRecordAt(campaign, campaignId, {
        cls: heroCls < 0 ? 0 : heroCls,
        female: sex === "f" || sex === "female",
      }, heroDiff < 0 ? 1 : heroDiff);
      if (activeChar) crec.characterId = activeChar.id;
      await writeRecord(crec).catch(() => {});
    }
    // A hero-owned campaign record carries its owner id (RDY8): Continue in the shell only
    // resumes a record tagged with the selected hero. Tag fresh/restored records when the
    // loaded save itself proves the owner (never guess for an untagged legacy save).
    if (crec && activeChar && !crec.characterId && (!resumed || resumed.save.state.characterId === activeChar.id)) {
      crec.characterId = activeChar.id;
      void writeRecord(crec).catch(() => {});
    }
    if (!crec) campaign = null;
    if (resumed && !crec) missionError = S.save.legacyCampaign;
  } catch (e) {
    campaign = null;
    missionError = (e as Error).message;
  }
}
/** Content is keyed by campaign node when the page was opened for one; a world map name is shared by every node. */
const contentKey = campaignId ?? missionName ?? "";
const missionSeed =
  resumed?.save.state.seed ??
  (campaign && crec ? townSeed(1, crec.progress.townVisits) : 1);
const map = loadedMission ? loadedMission.map : generateMap(7);
let missionAi: MonsterAi | null = null;
const dayOffset = params.has("time") ? dayTimeOffset(params.get("time")) : DEFAULT_DAY_OFFSET;
let scenario: Scenario | null = null;
let sim: Sim;
if (crowd || stress) {
  const mine = crowd ? 300 : 24;
  sim = new Sim(
    map,
    1,
    [...Array(mine).fill(0), ...Array(300 - mine).fill(1)],
    { dayOffset },
  );
  if (crowd) setupCrowd(sim, 300);
  else setupSquads(sim);
} else if (loadedMission) {
  // A fresh visit scatters the foes anew; a resumed save already carries its own map.
  if (!resumed && loadedMission.doc.zones?.length) {
    const seed =
      crec?.progress.sessionSeed ??
      (Number.parseInt(params.get("session") ?? "", 10) || 1234567);
    loadedMission = loadDoc(
      scatterFoes(loadedMission.doc, seed, crec?.progress.difficulty ?? 1),
    );
  }
  const g =
    resumed?.game ??
    createMission(loadedMission, missionSeed, {
      sessionSeed:
        crec?.progress.sessionSeed ??
        (params.has("session")
          ? Number.parseInt(params.get("session")!, 10)
          : undefined),
      nodeId: campaignId ?? undefined,
      act: campaign && campaignId ? actOf(nodeOf(campaign, campaignId)) : 1,
      isTownNode: Boolean(
        campaign && campaignId && nodeOf(campaign, campaignId).kind === "town",
      ),
      ngPlusTier: crec?.progress.ngPlusTier ?? 0,
      difficulty: crec?.progress.difficulty ?? activeChar?.diff ?? 1,
      dayOffset,
    });
  sim = g.sim;
  scenario = loadedMission.scenario;
  missionAi = g.ai;
} else {
  scenario = battle ? battleScenario(map) : fightScenario(map);
  sim = new Sim(map, 1, scenario.teams, {
    dayOffset,
    kinds: scenario.kinds,
    combat: true,
    hpMul: battle ? 8 : 1,
  });
  placeScenario(sim, scenario);
}
sim.cb.recordFx = true;
sim.updateFog();
/** D2 towns are never covered by unexplored fog: reveal the whole town zone on arrival. */
function revealTownZone(): void {
  const zones = loadedMission?.doc.zones;
  if (!zones?.length) return;
  const z = zones.find((q) => q.group === 0) ?? zones.find((q) => q.id === "town");
  if (!z) return;
  const x0 = Math.max(0, z.x);
  const y0 = Math.max(0, z.y);
  const x1 = Math.min(map.w, z.x + z.w);
  const y1 = Math.min(map.h, z.y + z.h);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) sim.explored[y * map.w + x] = 1;
  sim.updateFog();
  sim.fogVersion++;
}
if (isTownNode || (campaign && campaignId?.startsWith("town-"))) revealTownZone();
// RDY8: HUD name/level must be right from the first frame, including while the opening
// dialogue still holds the hero creation (no "Hero / Lvl 1" placeholder during the intro).
if (campaign && crec && activeChar) {
  const hudName = document.getElementById("hud-hero-name");
  if (hudName) hudName.textContent = activeChar.name;
  const hudLvl = document.getElementById("hud-hero-lvl");
  if (hudLvl) {
    const savedHero = resumed?.save.state.snap.hero;
    const lvl = savedHero
      ? (savedHero.level ?? 1)
      : crec.carry?.hero
        ? crec.carry.hero.level ?? 1
        : characterLevel(activeChar);
    hudLvl.textContent = `Lvl ${Math.max(1, Math.floor(lvl))}`;
  }
}
// Authored zone objectives: a fetch item must exist before the first clear check, and a `su`
// zone keeps its named encounter even if the map only names the family.
authorZoneObjectives();
const combatMode = scenario !== null;
const ai =
  scenario && !battle ? (missionAi ?? new MonsterAi(scenario.packs)) : null;
const bot = combatMode ? null : new Bot(1, 12, 5);
const groups = new ControlGroups();
const SPEEDS = [1, 0.5, 0.25];
let speedIdx = 0;
const pending: Command[] = [];
const selected = new Set<number>();
const prevX = sim.x.slice();
const prevY = sim.y.slice();
const STEP_MS = 1000 / TICKS_PER_SECOND;
/** Your army: units on team 0 that are on the map (mercenaries still waiting in a tavern are hidden). */
function army(): [number, number] {
  const heroId = sim.hero?.id ?? -1;
  let size = 0;
  let up = 0;
  for (const id of capMercs(partyMercIds(sim, true), MERC_CAP)) {
    size++;
    if (sim.cb.hp[id] > 0) up++;
  }
  if (heroId >= 0 && sim.team[heroId] === 0 && !sim.hidden[heroId]) {
    size++;
    if (sim.cb.hp[heroId] > 0) up++;
  }
  return [up, size];
}

let userPause = false;
let deathModalOpen = false;
let pausedToast = false;
let pauseMenu!: PauseMenu;
let hidden = document.hidden;
let acc = 0;
let boxMode =
  typeof matchMedia === "function"
    ? !matchMedia("(pointer: fine)").matches
    : false;
let addMode = false;
let setMode = false;
let looseMode = false; // orders ignore formations
let forceState = 0; // 0 off, 1 forced move, 2 forced attack (touch toggle; Alt and Ctrl do the same on desktop)
let armed: ArmKind | null = null;
let outcome: "win" | "lose" | null = null;
/** Sim tick when the hero's HP first hit 0; delays the defeat screen so death-4dir plays. */
let heroDownAtTick = -1;
let pendingLose: { at: number; text?: string } | null = null;
let boxDrag: View["box"] = null;
let ping: { x: number; y: number; t: number } | null = null;
/** Quest goal set by the journal's Navigate button or auto-guidance; stays marked until the hero arrives. */
let questGoal: { x: number; y: number } | null = null;
let manualQuestGoal = false;
/** Target of the journal's Navigate order; persists across zone doors so the march continues. */
let navGoal: { x: number; y: number; label: string } | null = null;
let hover: View["hover"] = null;
const mods = { alt: false, ctrl: false };

type ArmKind = "move" | "attack" | "guard" | "defend" | "spell" | "pickup";

// --- spells: the current spell, nine quick slots (F4 to F12) and the aim reticle ---
let armedSpell = 0;
let curSpell = 0; // the spell the Cast button, C key and Auto act on
let activeRmbSpell: number | null = null;
let activeRmbSkill: HeroSkillId | null = null;

const SKILL_ICONS: Record<
  HeroSkillId,
  { icon: string; name: string; key: string }
> = {
  whirlwind: { icon: "⚔️", name: "Whirlwind", key: "Q" },
  shield_charge: { icon: "🛡️", name: "Shield Charge", key: "W" },
  iron_bulwark: { icon: "⚜️", name: "Iron Bulwark", key: "E" },
  chain_lightning: { icon: "⚡", name: "Chain Lightning", key: "Q" },
  frost_nova: { icon: "❄️", name: "Frost Nova", key: "W" },
  teleport: { icon: "🌀", name: "Teleport", key: "E" },
  barbed_volley: { icon: "🏹", name: "Barbed Volley", key: "Q" },
  weir_snares: { icon: "🕸️", name: "Weir Snares", key: "W" },
  gale_pin: { icon: "💨", name: "Gale Pin", key: "E" },
  grave_chill: { icon: "💀", name: "Grave Chill", key: "Q" },
  quicklime_cloud: { icon: "☠️", name: "Quicklime Cloud", key: "W" },
  bone_splinter: { icon: "🦴", name: "Bone Splinter", key: "E" },
};

/**
 * Cost, reach and role of each class skill, read from the single source of truth
 * shared with executeHeroSkill (src/sim/hero-skill-stats.ts). The scripted player
 * aims by these; the sim still re-checks cooldown and mana.
 */
const SKILL_META: Record<
  HeroSkillId,
  { cost: number; range: number; kind: "damage" | "defence" | "escape" }
> = Object.fromEntries(
  Object.entries(HERO_SKILL_STATS).map(([id, stat]) => [
    id,
    { cost: stat.mana + stat.stamina, range: stat.range, kind: stat.kind },
  ]),
) as Record<
  HeroSkillId,
  { cost: number; range: number; kind: "damage" | "defence" | "escape" }
>;

function getHeroSkills(): HeroSkillId[] {
  if (!sim.hero) return [];
  if (sim.hero.cls === Cls.Mage)
    return ["chain_lightning", "frost_nova", "teleport"];
  if (sim.hero.cls === 2) return ["barbed_volley", "weir_snares", "gale_pin"];
  if (sim.hero.cls === 3)
    return ["grave_chill", "quicklime_cloud", "bone_splinter"];
  return ["whirlwind", "shield_charge", "iron_bulwark"];
}

function updateActiveSkillUI(): void {
  const rmbIcon = document.getElementById("icon-rmb");
  const rmbHotkey = document.getElementById("skill-hotkey-label");
  if (activeRmbSkill && SKILL_ICONS[activeRmbSkill]) {
    const meta = SKILL_ICONS[activeRmbSkill];
    if (rmbIcon) rmbIcon.textContent = meta.icon;
    if (rmbHotkey) rmbHotkey.textContent = `${meta.name} (RMB)`;
  } else if (activeRmbSpell !== null) {
    if (rmbIcon) rmbIcon.textContent = "✨";
    if (rmbHotkey)
      rmbHotkey.textContent = `${SPELLS[activeRmbSpell].name} (RMB)`;
  }
}

function triggerHeroSkill(idx: number): void {
  if (outcome || !sim.hero || !alive(sim.hero.id)) return;
  const skills = getHeroSkills();
  if (idx < 0 || idx >= skills.length) return;
  const skill = skills[idx];
  activeRmbSkill = skill;
  activeRmbSpell = null;
  const [lpx, lpy] = inputController.getLastPointerPos();
  const [wx, wy] = renderer.toTile(lpx, lpy);
  const targetFoe = pickUnit(sim.count, posEnemy, lpx, lpy, PICK);
  queue({
    type: "hero",
    op: "skill",
    skill,
    x: wx,
    y: wy,
    target: targetFoe >= 0 ? targetFoe : undefined,
  });
  updateActiveSkillUI();
}
const DEFAULT_SLOTS = [0, 1, 4, 7, 9, 19, 11, 15, 17]; // Fire Bolt, Fireball, Frost Bolt, Healing, Lightning, Blessing, Haste, Stone Curse, Poison Cloud
/** A quick slot holds a spell id (0..23), an item (100 + item id) or -1 for empty. */
const ITEM_BASE = 100;
const validSlot = (v: unknown): boolean =>
  Number.isInteger(v) &&
  (v as number) >= -1 &&
  ((v as number) < SPELLS.length ||
    ((v as number) >= ITEM_BASE &&
      getItemDef((v as number) - ITEM_BASE) !== undefined));
let slots: number[] = [...DEFAULT_SLOTS];
let savedSlots = false; // slots the player has already arranged (kept across games)
let aimView: View["aim"] = null;
try {
  const raw = JSON.parse(
    localStorage.getItem("thornvael.slots") ?? "null",
  ) as unknown;
  if (Array.isArray(raw) && raw.length === 9 && raw.every(validSlot)) {
    slots = raw as number[];
    savedSlots = true;
  }
} catch {
  // storage may be blocked or hold junk; keep the defaults
}

let missionAct = 1;
const renderer = new Renderer($("game") as HTMLCanvasElement, map);
const ACT_TO_BIOME = ["forest", "desert", "highlands", "volcanic"] as const;
let currentBiomeKey = "forest";
if (campaign && campaignId) {
  try {
    const cNode = nodeOf(campaign, campaignId);
    missionAct = cNode.act ?? 1;
    setMercAct(missionAct);
    if (!isTownNode) {
      const idx = (
        campaign.nodes as { kind?: string; act?: number; id: string }[]
      )
        .filter((n) => n.kind === "mission" && n.act === missionAct)
        .findIndex((n) => n.id === campaignId);
      void regionEnterLine(missionAct, Math.max(0, idx)).then((l) => {
        if (l) setTimeout(() => toast(l), 4000);
      });
    }
    renderer.setBiome(cNode.act ?? 1);
    currentBiomeKey =
      ACT_TO_BIOME[Math.max(0, Math.min(3, (cNode.act ?? 1) - 1))] ?? "forest";
    setMusicAct(cNode.act ?? 1);
    setAmbienceAct(cNode.act ?? 1, isTownNode);
    if (isTownNode) {
      const hubStage = getHubEvolutionStage(
        campaignId,
        crec?.progress.completed ?? [],
      );
      const gameCanvas = $("game") as HTMLCanvasElement | null;
      if (gameCanvas?.style) {
        gameCanvas.style.filter = hubStage.visualFilter;
      }
      if (document.body?.dataset) {
        document.body.dataset.hubStage = hubStage.id;
        document.body.dataset.hubParticles = hubStage.particles;
      }
    }
  } catch {}
} else if (params.has("act")) {
  const a = Number(params.get("act"));
  if (a >= 1 && a <= 4) {
    renderer.setBiome(a);
    currentBiomeKey = ACT_TO_BIOME[a - 1] ?? "forest";
    setMusicAct(a);
    setAmbienceAct(a);
  }
} else if (loadedMission) {
  const detectedBiome = detectBiomeFromMap(
    loadedMission.doc.name || "",
    map.terrain,
  );
  currentBiomeKey = detectedBiome;
  renderer.setBiome(detectedBiome);
}
// A mission whose regions declare the volcanic biome gets the ash ground whatever the campaign act says.
if (loadedMission?.doc.regions?.some((r) => r.biome === "volcanic"))
  currentBiomeKey = "volcanic";
if (loadedMission?.doc.regions?.length && !expeditionSeed && !skirmishSeed) {
  const { setTerrainTheme } = await import("./terrain");
  await setTerrainTheme(
    currentBiomeKey,
    missionSeed,
    loadedMission.doc.regions,
  );
  bootMark("terrain-theme");
}
renderer.setRegionContext({
  biome: currentBiomeKey,
  ...(loadedMission?.doc.name ? { region: loadedMission.doc.name } : {}),
});
const cameraController = new CameraController({
  viewW: renderer.viewW,
  viewH: renderer.viewH,
  zoom: renderer.zoom,
  camX: renderer.camX,
  camY: renderer.camY,
});
const preferences = readPreferences();
const deviceProfile = getDeviceProfile();
// Q152: Auto by default. A URL ?quality= override is for tests/debug and never
// persisted; a saved mode wins next, then the legacy 0..2 key from older saves.
let storedModeRaw: string | null = null;
let storedLegacyRaw: string | null = null;
let storedUxQualityRaw: string | null = null;
try {
  storedModeRaw = localStorage.getItem(GRAPHICS_MODE_STORAGE_KEY);
  storedLegacyRaw = localStorage.getItem(LEGACY_QUALITY_STORAGE_KEY);
  storedUxQualityRaw = localStorage.getItem("thornvael.graphicsQuality");
} catch {
  // storage may be blocked
}
const urlGraphicsMode = parseGraphicsMode(params.get("quality"));
const resolvedMode = resolveGraphicsMode(storedModeRaw, storedLegacyRaw, storedUxQualityRaw);
let graphicsMode: GraphicsMode = urlGraphicsMode ?? resolvedMode.mode;
let activePreset: GraphicsPreset = effectivePreset(graphicsMode, deviceProfile);
let adaptiveState: AdaptiveState = createAdaptiveState(activePreset);
const initialGraphics = GRAPHICS_PRESETS[activePreset];
renderer.setGraphics(
  adaptiveState.effectQuality,
  initialGraphics.dprCap,
  adaptiveState.scale,
);
console.info(
  "[quality]",
  `mode=${graphicsMode} preset=${activePreset} fx=${adaptiveState.effectQuality} dprCap=${initialGraphics.dprCap} url=${urlGraphicsMode ?? "no"} legacy=${resolvedMode.legacy} device=${deviceProfile.form}/${deviceProfile.os} gpu=${deviceProfile.gpu} network=${deviceProfile.network} reducedMotion=${deviceProfile.reducedMotion}`,
  deviceProfile.reasons.join("; "),
);
renderer.setWeatherEnabled(preferences.weather);
renderer.setAtmosphereRegions(loadedMission?.doc.regions);
let autoRecenter = localStorage.getItem("thornvael.autoRecenter") === "true";

// --- helpers ---
const alive = (i: number): boolean => sim.cb.hp[i] > 0;
const px = (s: Sim, u: number): number => s.x[u] / FP;
const py = (s: Sim, u: number): number => s.y[u] / FP;
let cameraFollow = true;
const posMine = (i: number): [number, number] | null =>
  sim.team[i] === 0 && alive(i) ? renderer.unitScreen(i) : null;
const posEnemy = (i: number): [number, number] | null =>
  sim.team[i] !== 0 && alive(i) ? renderer.unitScreen(i) : null;
const posAny = (i: number): [number, number] | null =>
  alive(i) ? renderer.unitScreen(i) : null;
const PICK = 24; // screen pixels, so a touch target is 48 px
const selectedIds = (): number[] =>
  [...selected]
    .filter((i) => alive(i) && sim.team[i] === 0)
    .sort((a, b) => a - b);
const forced = (): number => (mods.alt ? 1 : mods.ctrl ? 2 : forceState);

// --- intents ---
const rec = new GestureRecognizer({
  boxMode: () => boxMode,
  additive: () => addMode,
  aimMode: () => armed === "spell",
  dragSteer: () =>
    inputController.getControlMode() === "wasd" && !boxMode && armed === null,
});
const d2Controller = new D2InteractionController();

function findEnemyNearFacing(sim: Sim, heroId: number, facing: number): number {
  const hx = sim.x[heroId];
  const hy = sim.y[heroId];
  const d = DEFS[sim.cb.kind[heroId]];
  const reach = d.reach + Math.round(0.4 * FP);
  const reach2 = reach * reach;
  let best = -1;
  let bestD = reach2;
  for (let i = 0; i < sim.count; i++) {
    if (sim.team[i] === sim.team[heroId] || sim.cb.hp[i] <= 0 || sim.hidden[i])
      continue;
    const dx = sim.x[i] - hx;
    const dy = sim.y[i] - hy;
    const dist2 = dx * dx + dy * dy;
    if (dist2 <= bestD) {
      const ef = dir16(dx, dy);
      const diff = Math.abs(ef - facing);
      const angleDiff = Math.min(diff, 16 - diff);
      if (angleDiff <= 3) {
        bestD = dist2;
        best = i;
      }
    }
  }
  return best;
}

function notePing(sx: number, sy: number): void {
  const [x, y] = renderer.toTile(sx, sy);
  ping = { x, y, t: performance.now() };
  blip();
}

function queue(cmd: Command): void {
  pending.push(cmd);
  if (cmd.type === "move") triggerTutorial("order_issued");
  if (userPause && !pausedToast) {
    pausedToast = true;
    toast(S.queued);
  }
}

/** Issue an order from a point on the screen. Returns false when the target is not valid for the order. */
function execute(kind: ArmKind, sx: number, sy: number): boolean {
  const ids = selectedIds();
  if (ids.length === 0) return false;
  if (ids.includes(0)) cameraFollow = true;
  const [x, y] = renderer.toTile(sx, sy);
  const enemy = pickUnit(sim.count, posEnemy, sx, sy, PICK);
  switch (kind) {
    case "move":
      navGoal = null;
      queue({ type: "move", ids, x, y, loose: looseMode });
      playMercVoiceBark(ids, "order");
      break;
    case "attack": {
      const t =
        forced() === 2 ? pickUnit(sim.count, posAny, sx, sy, PICK) : enemy;
      queue(
        t >= 0
          ? { type: "order", order: "attack", ids, target: t }
          : { type: "order", order: "attack", ids, x, y },
      );
      playMercVoiceBark(ids, t >= 0 ? "combat" : "order");
      break;
    }
    case "guard":
      queue({ type: "order", order: "guard", ids, x, y });
      break;
    case "defend": {
      const w = pickUnit(sim.count, posMine, sx, sy, PICK);
      if (w < 0) return false;
      queue({ type: "order", order: "defend", ids, target: w });
      break;
    }
    case "spell":
      triggerTutorial("spell_cast");
      return castAt(armedSpell, sx, sy, PICK);
    case "pickup":
      if (nearestLoot(sim, Math.round(x * FP), Math.round(y * FP), 2 * FP) < 0)
        return false;
      queue({ type: "order", order: "pickup", ids, x, y });
      break;
  }
  notePing(sx, sy);
  return true;
}

const casters = (sid: number): number[] => {
  // Shield Bash is available ONLY with a shield equipped on the hero (portrait + sprite rule).
  const shieldBlocked = (i: number): boolean =>
    sid === SHIELD_BASH_SID && !!sim.hero && i === sim.hero.id && !heroHasShield(sim.hero);
  const who = selectedIds().filter(
    (i) =>
      maskHas(sim.cb.known[i], sim.cb.knownHi, i * KNOWN_HI, sid) && !shieldBlocked(i),
  );
  // WASD mode drives the hero without selecting him, so the right button casts as him.
  if (
    who.length === 0 &&
    inputController.getControlMode() === "wasd" &&
    sim.hero &&
    alive(sim.hero.id) &&
    heroKnows(sid) &&
    !shieldBlocked(sim.hero.id)
  )
    return [sim.hero.id];
  return who;
};

/** The unit (or body) a spell would take as its target at a screen point, or -1. */
function spellTargetAt(
  sid: number,
  sx: number,
  sy: number,
  snap: number,
): number {
  const who = casters(sid);
  if (who.length === 0) return -1;
  switch (SPELLS[sid].tk) {
    case Tk.Foe:
    case Tk.Multi:
      return pickUnit(sim.count, posEnemy, sx, sy, snap);
    case Tk.Ally:
      return pickUnit(sim.count, posMine, sx, sy, snap);
    case Tk.Corpse:
      return pickUnit(
        sim.count,
        (i) =>
          validTarget(sim, who[0], sid, i)
            ? renderer.pointScreen(sim.x[i], sim.y[i])
            : null,
        sx,
        sy,
        snap,
      );
    default:
      return -1;
  }
}

/** Order the selected casters to cast spell `sid` at a screen point. Returns false (and says why) when nothing valid is there. */
function castAt(sid: number, sx: number, sy: number, snap: number): boolean {
  const who = casters(sid);
  if (who.length === 0) {
    if (sid === SHIELD_BASH_SID && sim.hero && heroKnows(sid) && !heroHasShield(sim.hero)) {
      toast("Shield Bash requires an equipped shield");
      return false;
    }
    toast(S.noKnown);
    return false;
  }
  if (who.every((i) => sim.cb.mana[i] < SPELLS[sid].cost)) {
    try {
      playNotEnoughMana();
    } catch {}
    toast("⚠️ Not enough mana!");
    return false;
  }
  const tk = SPELLS[sid].tk;
  const [x, y] = renderer.toTile(sx, sy);
  const target = spellTargetAt(sid, sx, sy, snap);
  if (tk !== Tk.Ground && tk !== Tk.Self && target < 0) {
    toast(`${SPELLS[sid].name}: point at a target`);
    return false;
  }
  queue({
    type: "order",
    order: "cast",
    ids: who,
    spell: sid,
    target: target >= 0 ? target : undefined,
    x,
    y,
  });
  notePing(sx, sy);
  return true;
}

/** Reticle data for the renderer. `cancel` marks the touch cancel zone. */
function aimInfo(
  sid: number,
  sx: number,
  sy: number,
  cancel = false,
): View["aim"] {
  const sp = SPELLS[sid];
  const target = spellTargetAt(sid, sx, sy, 30);
  const ok =
    !cancel &&
    (sp.tk === Tk.Ground || sp.tk === Tk.Self || target >= 0) &&
    casters(sid).length > 0;
  return {
    x: sx,
    y: sy,
    r: sp.tk === Tk.Ground ? sp.radius * TILE * renderer.zoom : 0,
    ok,
    target,
  };
}

function spellBanner(sid: number): string {
  const sp = SPELLS[sid];
  return `${sp.name} (${S.cost} ${sp.cost}): ${S.targetHint[sp.tk]}`;
}

/** Arm a spell, or cast it at once when it needs no target. */
function armSpell(sid: number): void {
  if (outcome) return;
  const who = casters(sid);
  if (who.length === 0) {
    if (sid === SHIELD_BASH_SID && sim.hero && heroKnows(sid) && !heroHasShield(sim.hero)) {
      toast("Shield Bash requires an equipped shield");
      return;
    }
    toast(selectedIds().length === 0 ? S.selectFirst : S.noKnown);
    return;
  }
  if (who.every((i) => sim.cb.mana[i] < SPELLS[sid].cost)) {
    try {
      playNotEnoughMana();
    } catch {}
    toast("⚠️ Not enough mana!");
    return;
  }
  curSpell = sid;
  if (SPELLS[sid].tk === Tk.Self) {
    queue({ type: "order", order: "cast", ids: who, spell: sid });
    blip();
    arm(null);
    return;
  }
  armedSpell = sid;
  arm("spell");
}

const itemCount = (id: number): number =>
  sim.hero?.inv.find((s) => s.item === id)?.n ?? 0;

/** Use an item from the quick row: potions drink, scrolls are read, gear is put on. */
function useItemSlot(id: number): void {
  if (outcome) return;
  if (sim.hero === null) {
    toast(S.hero.noHero);
    return;
  }
  if (itemCount(id) === 0) {
    toast(S.hero.noItem);
    return;
  }
  if (getItemDef(id)?.kind === Ik.Portal) {
    townPortalAction();
    return;
  }
  queue({ type: "hero", op: "use", item: id });
}

/** H / HUD button / inventory scroll click: cast the scroll in the field or step back through an open Town Portal in town. */
function townPortalAction(): void {
  if (outcome) return;
  void castTownPortal();
}

function getBeltPotions() {
  return getBeltPotionsHelper(sim.hero);
}

const hudController = new HudController({
  getSim: () => sim,
  isOutcome: () => Boolean(outcome),
  toast: (m) => toast(m),
  useItemSlot: (id) => useItemSlot(id),
  playSfx: (name, bus) =>
    play(name === "potion_drink" ? pickPotionDrink() : name, bus),
  addFloater: (text, x, y, color) =>
    renderer.feel.addDamageFloater(
      text,
      x,
      y,
      color,
      true,
      true,
      performance.now(),
    ),
  toggleHeroUi: () => {
    heroUi.toggle();
    blip();
  },
  openSpellbook: () => openBook(-1),
  getCurSpell: () => curSpell,
  getQuickSlots: () => slots,
});

function drinkBelt(slot: number): void {
  hudController.drinkBelt(slot);
}

// --- classic ARPG Town Portal & Waypoint System ---
const activeWaypoints = new Set<string>();
const campaignLifecycle = createCampaignLifecycle({
  getSim: () => sim,
  getOutcome: () => outcome,
  getCampaign: () => campaign,
  getCampaignId: () => campaignId,
  getCrec: () => crec,
  setCrec: (next) => {
    crec = next;
  },
  getActiveChar: () => activeChar,
  getLoadedMission: () => loadedMission,
  getMissionName: () => missionName,
  getIsTownNode: () => isTownNode,
  getSlots: () => slots,
  autoSlot: () => autoSlotFor(activeChar?.id ?? null),
  alive,
  army,
  setUserPause: (v) => {
    userPause = v;
  },
  centerCamera: (tx: number, ty: number) => {
    cameraFollow = true;
    renderer.centerOn(tx, ty);
  },
  armZoneExit: (tx: number, ty: number) => {
    exitArmed = false;
    exitArmAt = { x: tx + 0.5, y: ty + 0.5 };
    const townZone = loadedMission?.doc.zones?.find((z) => z.group === 0);
    if (
      townZone &&
      tx >= townZone.x &&
      tx < townZone.x + townZone.w &&
      ty >= townZone.y &&
      ty < townZone.y + townZone.h
    ) {
      revealTownZone();
    }
    if (navGoal) {
      // A zone transition (or warp) finished mid-navigate: drop the old-leg motion and march the next leg.
      for (let u = 0; u < sim.count; u++) if (sim.team[u] === 0) sim.stop(u);
      issueNavigateLeg(false);
    }
  },
  toast: (msg) => toast(msg),
  playSfx: (name, prio) => play(name, prio),
  closeAllOverlays: () => {
    townUi.close();
    pauseMenu.close();
    saveUi.close();
    heroUi.close();
  },
  closeTownUi: () => townUi.close(),
  persistChar,
  saveRecord: () => saveRecord(),
  suppressAutosave: () => {
    autosaveSuppressed = true;
  },
});

const {
  castTownPortal,
  triggerWaypointTravel,
  transitionToZone,
  saveAndExit,
  endNode,
  toMap,
} = campaignLifecycle;

// --- classic ARPG Style Ground Loot Overlay ---
const lootOverlay = new LootOverlayManager();
// RB-04: plain-text pickup/gold/quest/grail stack in the bottom-left feed (no panel).
const dropLog = new DropLog();
const grailNotifiedAt = new Map<string, number>();
let altMobileToggle = false;

function ensureLootOverlay(): HTMLElement {
  return lootOverlay.ensureLootOverlay();
}

function updateAltButtonStates(active: boolean): void {
  lootOverlay.updateAltButtonStates(active);
}

function toggleLootMode(): void {
  lootOverlay.toggleLootMode(mods.alt, toast);
  altMobileToggle = lootOverlay.altMobileToggle;
}

function initAltButton(): void {
  lootOverlay.initAltButton(() => toggleLootMode());
}

function orderPickupLoot(code: number): void {
  if (outcome) return;
  if (armed) arm(null);
  if (sim.hero !== null && alive(sim.hero.id) && !selected.has(sim.hero.id)) {
    select([sim.hero.id], false);
  }
  const ids = selectedIds();
  if (ids.length === 0) return;
  const [lx, ly] = lootPos(sim, code);
  const wx = lx / FP;
  const wy = ly / FP;
  const pt = renderer.pointScreen(lx, ly);
  queue({ type: "order", order: "pickup", ids, x: wx, y: wy });
  if (pt) notePing(pt[0], pt[1]);
  blip();
}

function updateLootOverlay(now: number): void {
  lootOverlay.update(
    now,
    sim,
    (fx, fy) => renderer.pointScreen(fx, fy),
    townUi.open,
    mods.alt,
    (code) => orderPickupLoot(code),
  );
}

function toggleMinimap(): void {
  const miniEl = document.getElementById("minimap");
  if (!miniEl) return;
  const isLarge = miniEl.classList.toggle("large");
  // Draw at once when opening (the frame loop also refreshes it every 125 ms while open).
  if (isLarge && typeof minimap !== "undefined") minimap.draw(sim, renderer.viewTiles(), selected);
  const btnToggle = document.getElementById("btn-minimap-toggle");
  if (btnToggle) {
    btnToggle.textContent = isLarge ? "⤡" : "⤢";
    tipOn(btnToggle, isLarge ? "Minimize Minimap [M]" : "Enlarge Minimap [M]");
    btnToggle.setAttribute("aria-pressed", isLarge ? "true" : "false");
  }
}

function closeCompetingModals(except?: "hero" | "spellbook" | "quest" | "skills"): void {
  hideTip();
  if (except !== "hero" && heroUi.isOpen) heroUi.close();
  if (except !== "spellbook") {
    if (spellbookUi?.isOpen) spellbookUi.close();
    if (!bookEl.hidden) closeBook();
  }
  if (except !== "skills" && classSkillsUi?.isOpen) classSkillsUi.close();
  if (except !== "quest") {
    if (missionUi?.isJournalOpen()) missionUi.closeJournal();
    const qm = document.getElementById("quest-modal");
    if (qm) qm.hidden = true;
  }
  if (townUi.open) townUi.close();
  if (saveUi.open) saveUi.close();
}

function toggleQuestLog(): void {
  if (missionUi) {
    const opening = !missionUi.isJournalOpen();
    if (opening) closeCompetingModals("quest");
    missionUi.toggleJournal(sim);
    return;
  }
  const qm = document.getElementById("quest-modal");
  if (!qm) return;
  if (!qm.hidden) {
    qm.hidden = true;
    return;
  }
  closeCompetingModals("quest");
  const title =
    loadedMission?.doc.name ||
    (campaign && campaignId
      ? campaign.nodes.find((n) => n.id === campaignId)?.title
      : null) ||
    "Adventure";
  const titleEl = document.getElementById("quest-title");
  if (titleEl) titleEl.textContent = title;

  let desc = "";
  if (loadedMission?.doc.text["body"]) desc = loadedMission.doc.text["body"];
  else if (loadedMission?.doc.text["briefing"])
    desc = loadedMission.doc.text["briefing"];
  else desc = "Slay all foes and bring peace to the realm.";
  const descEl = document.getElementById("quest-desc");
  if (descEl) descEl.textContent = desc;

  const goalsList = document.getElementById("quest-goals");
  if (goalsList) {
    goalsList.replaceChildren();
    if (loadedMission?.doc) {
      const st = sim.script?.st;
      let anyGoals = false;
      for (let i = 0; loadedMission.doc.text[`obj.${i}`] !== undefined; i++) {
        const li = document.createElement("li");
        const text = loadedMission.doc.text[`obj.${i}`];
        const isDone = st && st.sub[i] === 2;
        li.textContent = `${isDone ? "✓ " : "⚔️ "} ${text}`;
        li.className = isDone ? "goal-done" : "goal-active";
        goalsList.append(li);
        anyGoals = true;
      }
      if (!anyGoals) {
        const li = document.createElement("li");
        li.textContent = `⚔️ Enemies remaining: ${sim.cb.alive[1]}`;
        goalsList.append(li);
      }
    } else {
      const li = document.createElement("li");
      li.textContent = `⚔️ Enemies remaining: ${sim.cb.alive[1]}`;
      goalsList.append(li);
    }
  }
  qm.hidden = false;
  blip();
}

function togglePauseMenu(): void {
  if (pauseMenu && pauseMenu.isOpen) {
    pauseMenu.close();
    userPause = false;
    $("btn-pause").classList.remove("on");
  } else if (pauseMenu) {
    userPause = true;
    $("btn-pause").classList.add("on");
    pauseMenu.open();
    blip();
  }
}

let tipStore: Storage | null = null;
try {
  tipStore = localStorage;
} catch {
  /* private mode */
}
const tips = new Tips(tipStore);

let lastHeroHp = 0;
/** Bursts of hero damage collapse into one telemetry line per source per 250 ms (U-03). */
const heroDamage = new DamageAggregator();
function heroDamageSource(): string {
  const hx = sim.x[0] / FP;
  const hy = sim.y[0] / FP;
  let best = Number.POSITIVE_INFINITY;
  let source = "hazard";
  for (let i = 1; i < sim.count; i++) {
    if (sim.team[i] !== 1 || (sim.cb.hp[i] ?? 0) <= 0) continue;
    const d = Math.hypot(hx - sim.x[i] / FP, hy - sim.y[i] / FP);
    if (d > 6 || d >= best) continue;
    best = d;
    source = DEFS[sim.cb.kind[i]]?.ranged ? "missile" : "melee";
  }
  return source;
}
function emitHeroDamage(buckets: DamageBucket[]): void {
  if (!telemetry.enabled) return;
  for (const b of buckets) {
    const line = damageTakenEvent(b, {
      zone: loadedMission?.doc.name,
      x: sim.x[0] / FP,
      y: sim.y[0] / FP,
    });
    telemetry.event(line.kind, line.fields);
  }
}
let victoryBarked = false;
let lastFoes = 0;
let lastHeroLevel = 0;
let idleN = 0;
let lastInputAt = Date.now();
for (const ev of ["pointerdown", "keydown"])
  window.addEventListener(
    ev,
    () => {
      lastInputAt = Date.now();
    },
    { passive: true },
  );
function updateGothicHud(): void {
  const hp = Math.max(0, sim.cb.hp[0] ?? 0);
  const hpMax = Math.max(1, sim.cb.hpMax[0] ?? 1);
  const hpPct = Math.min(100, Math.max(0, (hp / hpMax) * 100));
  if (
    combatMode &&
    sim.cb.kind[0] === Kind.Hero &&
    hp > 0 &&
    hpPct < LOW_HP_TIP &&
    tips.once("lowHp")
  )
    toast(S.firstTips.lowHp);
  if (combatMode && sim.cb.kind[0] === Kind.Hero && hp > 0) {
    const bark =
      hpPct < 25
        ? heroBark("low_hp", 20000)
        : hp < lastHeroHp
          ? heroBark("hurt", 12000)
          : null;
    if (bark) toast(`"${bark}"`);
    if (missionName && !isTownNode && lastHeroHp > 0) {
      const drop = (lastHeroHp - hp) / hpMax;
      if (drop > 0.2 && Date.now() - lastBossLineAt > 25000) {
        lastBossLineAt = Date.now();
        void bossLine(contentKey, "big_hit").then((l) => {
          if (l) toast(`"${l}"`);
        });
      } else if (hpPct < 40 && !bossEnraged) {
        bossEnraged = true;
        void bossLine(contentKey, "enrage").then((l) => {
          if (l) toast(`"${l}"`);
        });
      }
    }
  }
  if (telemetry.enabled && lastHeroHp > 0 && hp < lastHeroHp) {
    const now = performance.now();
    emitHeroDamage(heroDamage.add(lastHeroHp - hp, heroDamageSource(), now));
  }
  lastHeroHp = hp;
  const hl = sim.hero?.level ?? 0;
  if (lastHeroLevel && hl > lastHeroLevel) {
    const lb = heroBark("level_up", 0);
    if (lb) toast(`"${lb}"`);
    const pl = promotionLine(hl);
    if (pl) setTimeout(() => toast(pl), 1800);
  }
  lastHeroLevel = hl;
  if (hl && Date.now() - lastInputAt > 45000) {
    lastInputAt = Date.now();
    const ib = heroBark("idle", 0);
    if (ib) toast(`"${ib}"`);
    {
      const mi = mercBark("idle", missionAct, idleN + 7);
      if (mi && idleN % 2 === 1) setTimeout(() => toast(`"${mi}"`), 1200);
    }
    if (activeChar && idleN++ % 3 === 2) {
      const cb = classBanter(
        ["warrior", "mage", "archer", "necromancer"][activeChar.cls] ??
          "warrior",
        idleN,
      );
      if (cb) setTimeout(() => toast(cb), 2500);
    }
  }

  const mana = Math.max(0, sim.cb.mana[0] ?? 0);
  const manaMax = Math.max(1, sim.cb.manaMax[0] ?? 1);
  const manaPct = Math.min(100, Math.max(0, (mana / manaMax) * 100));

  const liquidHealth = document.getElementById("liquid-health");
  if (liquidHealth) liquidHealth.style.height = `${hpPct}%`;
  const globeHpText = document.getElementById("globe-health-text");
  if (globeHpText) globeHpText.textContent = `${hp} / ${hpMax}`;

  const liquidMana = document.getElementById("liquid-mana");
  if (liquidMana) liquidMana.style.height = `${manaPct}%`;
  const globeManaText = document.getElementById("globe-mana-text");
  if (globeManaText) globeManaText.textContent = `${mana} / ${manaMax}`;

  const belt = getBeltPotions();
  const c1 = document.getElementById("belt-count-1");
  if (c1) {
    c1.textContent = String(belt.heal.count);
    document
      .getElementById("belt-slot-1")
      ?.classList.toggle("empty", belt.heal.count === 0);
  }
  const c2 = document.getElementById("belt-count-2");
  if (c2) {
    c2.textContent = String(belt.mana.count);
    document
      .getElementById("belt-slot-2")
      ?.classList.toggle("empty", belt.mana.count === 0);
  }
  const c3 = document.getElementById("belt-count-3");
  if (c3) {
    c3.textContent = String(belt.greater.count);
    document
      .getElementById("belt-slot-3")
      ?.classList.toggle("empty", belt.greater.count === 0);
  }
  const c4 = document.getElementById("belt-count-4");
  if (c4) {
    c4.textContent = String(belt.buff.count);
    document
      .getElementById("belt-slot-4")
      ?.classList.toggle("empty", belt.buff.count === 0);
  }

  const sp = SPELLS[curSpell];
  const rmbIcon = document.getElementById("icon-rmb");
  const rmbHotkey = document.getElementById("skill-hotkey-label");
  const slotRmb = document.getElementById("slot-rmb");
  if (rmbIcon && sp) {
    const schoolIcons = ["✨", "🔥", "💧", "⚡", "🌿", "💀"];
    rmbIcon.textContent = schoolIcons[sp.school] ?? "✨";
    const slotIdx = slots.indexOf(curSpell);
    if (rmbHotkey)
      rmbHotkey.textContent = slotIdx >= 0 ? `F${slotIdx + 4}` : `${sp.cost}M`;
    if (slotRmb) tipOn(slotRmb, `${sp.name} [RMB]\nCost: ${sp.cost} MP`);
  }

  if (sim.hero) {
    const heroImg = document.getElementById(
      "hud-hero-img",
    ) as HTMLImageElement | null;
    if (heroImg) {
      const clsName =
        sim.hero.cls === 3
          ? "necromancer"
          : sim.hero.cls === 2
            ? "archer"
            : sim.hero.cls
              ? "mage"
              : "warrior";
      const gen = sim.hero.female ? "f" : "m";
      // The male necromancer uses the shared portrait: there is no portrait-necromancer-m.png.
      const portrait =
        clsName === "necromancer" && gen === "m" ? "necromancer" : `${clsName}-${gen}`;
      const src = `${import.meta.env.BASE_URL}townart/portrait-${portrait}.png`;
      if (!heroImg.src.endsWith(src)) heroImg.src = src;
    }
    const heroLvl = document.getElementById("hud-hero-lvl");
    if (heroLvl) {
      const { level, skillPoints } = heroHudLevel(sim.hero);
      heroLvl.textContent = `Lvl ${level}`;
      heroLvl.title = `${skillPoints} skill points`;
    }
    const heroName = document.getElementById("hud-hero-name");
    if (heroName) {
      heroName.textContent = heroHudName(sim.hero);
    }
  }

  const runBtn = document.getElementById("btn-run");
  if (runBtn && sim.hero) {
    const on = sim.hero.running === true;
    const pct = Math.round(
      ((sim.hero.stamina ?? staminaMax(sim.hero.attr[0])) * 100) /
        staminaMax(sim.hero.attr[0]),
    );
    runBtn.setAttribute("aria-pressed", on ? "true" : "false");
    runBtn.classList.toggle("on", on);
    const lbl = document.getElementById("run-label");
    if (lbl)
      lbl.textContent = on
        ? `Run ${pct}%`
        : pct < 100
          ? `Walk ${pct}%`
          : "Walk";
  }

  defaultRmb();
  const pinBtn = document.getElementById("btn-pinnacle");
  if (pinBtn) pinBtn.hidden = sim.hero?.pinnacle !== true;

  const tpBtn = document.getElementById("btn-town-portal");
  if (tpBtn) {
    const tpKey = keybindManager.getBinding("townPortal").key;
    const tpScrollId = itemId("Scroll of Town Portal");
    let inTownNow = isTownNode;
    try {
      if (campaign && crec) inTownNow = nodeOf(campaign, crec.progress.node).kind === "town";
    } catch {
      /* keep the page flag */
    }
    const canReturn = inTownNow && Boolean(crec?.progress.townPortal);
    const scrolls = tpScrollId >= 0 ? itemCount(tpScrollId) : 0;
    const show = Boolean(sim.hero) && !outcome && (canReturn || (!inTownNow && scrolls > 0));
    tpBtn.hidden = !show;
    if (show) {
      const keyEl = document.getElementById("btn-town-portal-key");
      const labelEl = document.getElementById("btn-town-portal-label");
      if (keyEl) keyEl.textContent = tpKey;
      if (labelEl) labelEl.textContent = canReturn ? "Return" : scrolls > 1 ? `Portal (${scrolls})` : "Portal";
      tpBtn.title = canReturn
        ? `Return through Town Portal [${tpKey}]`
        : `Cast Scroll of Town Portal [${tpKey}] — ${scrolls} in pack`;
    }
  }

  const statsEl = document.getElementById("stats");
  if (statsEl) {
    statsEl.textContent = `Gold: ${sim.cb.gold[0] ?? 0}`;
  }
}

function toggleRun(): void {
  if (!sim.hero) return;
  queue({ type: "hero", op: "run", on: sim.hero.running !== true });
}

/** A caster starts with a known spell on the right button; a fighter with a skill. The hero may appear after the HUD is built. */
function defaultRmb(): void {
  if (!sim.hero || activeRmbSkill || activeRmbSpell !== null) return;
  const spell = DEFAULT_SLOTS.find((sid) => heroKnows(sid));
  const caster = sim.hero.cls === Cls.Mage || sim.hero.cls === 3;
  if (caster && spell !== undefined && casters(spell).length > 0) activeRmbSpell = spell;
  else activeRmbSkill = getHeroSkills()[0] ?? null;
  updateActiveSkillUI();
}

function initGothicHud(): void {
  const hudLeft = document.querySelector("#gothic-hud .hud-left");
  const globeMana = document.getElementById("globe-mana");
  if (hudLeft && globeMana && globeMana.parentElement !== hudLeft) {
    hudLeft.append(globeMana);
  }
  for (let i = 1; i <= 4; i++) {
    const slot = document.getElementById(`belt-slot-${i}`);
    if (slot) slot.onclick = () => drinkBelt(i);
  }

  const decal = document.getElementById("hero-decal");
  if (decal)
    decal.onclick = () => {
      heroUi.toggle();
      blip();
    };

  const slotRmb = document.getElementById("slot-rmb");
  if (slotRmb) {
    slotRmb.onclick = () => {
      const skills = getHeroSkills();
      if (skills.length === 0) {
        openBook(-1);
        return;
      }
      const curIdx = activeRmbSkill ? skills.indexOf(activeRmbSkill) : -1;
      const nextIdx = (curIdx + 1) % skills.length;
      activeRmbSkill = skills[nextIdx];
      activeRmbSpell = null;
      updateActiveSkillUI();
      toast(`RMB Skill: ${SKILL_ICONS[activeRmbSkill].name}`);
    };
  }
  const slotLmb = document.getElementById("slot-lmb");
  if (slotLmb)
    slotLmb.onclick = () => {
      arm(null);
      toast("Primary Attack / Move (LMB)");
    };

  const btnQuest = document.getElementById("btn-quest");
  if (btnQuest)
    btnQuest.onclick = () => {
      if (missionUi) missionUi.toggleObjectives();
      else toggleQuestLog();
    };
  const btnInv = document.getElementById("btn-inv");
  if (btnInv) btnInv.onclick = () => heroUi.toggleInventory();
  const btnSpells = document.getElementById("btn-spells-hud");
  if (btnSpells) btnSpells.onclick = () => classSkillsUi.toggle();
  const btnChar = document.getElementById("btn-char");
  if (btnChar) btnChar.onclick = () => heroUi.toggleStats();
  const btnAlt = document.getElementById("btn-alt-loot");
  if (btnAlt) btnAlt.onclick = toggleLootMode;
  const btnMenu = document.getElementById("btn-menu");
  if (btnMenu) btnMenu.onclick = togglePauseMenu;
  const btnRun = document.getElementById("btn-run");
  if (btnRun) btnRun.onclick = toggleRun;
  const btnTownPortal = document.getElementById("btn-town-portal");
  if (btnTownPortal) btnTownPortal.onclick = () => townPortalAction();
  const btnPin = document.getElementById("btn-pinnacle");
  if (btnPin)
    btnPin.onclick = () => {
      location.assign(
        `./?pinnacle=${sim.rng.state >>> 1 || 1}&hero=${encodeURIComponent(params.get("hero") ?? "warrior,m,hard")}`,
      );
    };

  const questClose = document.getElementById("quest-close");
  if (questClose)
    questClose.onclick = () => {
      const q = document.getElementById("quest-modal");
      if (q) q.hidden = true;
    };
  const questAll = document.getElementById("quest-all-missions");
  if (questAll) {
    const isConnectedWorld = Boolean(
      loadedMission?.doc.zones &&
      loadedMission.doc.zones.length > 1 &&
      loadedMission.doc.waypoints?.length,
    );
    if (campaign)
      questAll.textContent = isConnectedWorld ? "Waypoints" : S.shell.toMap;
    questAll.onclick = () => {
      const q = document.getElementById("quest-modal");
      if (q) q.hidden = true;
      if (isConnectedWorld) triggerWaypointTravel();
      else if (campaign) void toMap();
      else showMissionMenu();
    };
  }
}

function castSlot(n: number): void {
  const sid = slots[n];
  if (sid < 0) {
    openBook(n);
    return;
  }
  if (sid >= ITEM_BASE) useItemSlot(sid - ITEM_BASE);
  else armSpell(sid);
}

function toggleAuto(): void {
  const who = casters(curSpell);
  if (who.length === 0) {
    toast(selectedIds().length === 0 ? S.selectFirst : S.noKnown);
    return;
  }
  const on = who.every((i) => sim.cb.auto[i] === curSpell + 1);
  queue({ type: "autocast", ids: who, spell: on ? -1 : curSpell });
  toast(`${SPELLS[curSpell].name}: ${on ? S.autoOff : S.autoOn}`);
}

let pendingSmashProp: MapObject | null = null;
const queuedAdvObjects = new WeakSet<object>();

function findDestructibleProp(tx: number, ty: number): MapObject | null {
  for (const obj of map.objects) {
    if (obj.destroyed) continue;
    if (
      obj.kind === PropKind.Barrel ||
      obj.kind === PropKind.Urn ||
      obj.kind === PropKind.Sarcophagus
    ) {
      if (
        Math.abs(tx - (obj.x + 0.5)) <= 0.85 &&
        Math.abs(ty - (obj.y + 0.5)) <= 0.85
      ) {
        return obj;
      }
    }
  }
  return null;
}

/** The order a plain click or tap means: pickup if near loot, forced move, forced attack, attack when an enemy is under the pointer, else move. */
function smart(sx: number, sy: number): void {
  if (townTap(sx, sy)) return;
  const [wx, wy] = renderer.toTile(sx, sy);
  const loot = nearestLoot(
    sim,
    Math.round(wx * FP),
    Math.round(wy * FP),
    2.0 * FP,
  );
  if (loot >= 0) {
    if (sim.hero !== null && alive(sim.hero.id) && !selected.has(sim.hero.id)) {
      select([sim.hero.id], false);
    }
    if (selectedIds().length > 0) {
      execute("pickup", sx, sy);
      return;
    }
  }
  const prop = findDestructibleProp(wx, wy);
  if (prop) {
    const ids = selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
    if (ids.length > 0) {
      const heroId = sim.hero ? sim.hero.id : 0;
      const hDist = Math.hypot(
        sim.x[heroId] / FP - (prop.x + 0.5),
        sim.y[heroId] / FP - (prop.y + 0.5),
      );
      if (hDist <= 2.0) {
        queue({ type: "smash_prop", x: prop.x, y: prop.y });
      } else {
        pendingSmashProp = prop;
        queue({
          type: "move",
          ids,
          x: prop.x + 0.5,
          y: prop.y + 0.5,
          loose: true,
        });
        toast("Marching to break prop...");
      }
      return;
    }
  }
  if (selectedIds().length === 0) return;
  const f = forced();
  const enemy = pickUnit(sim.count, posEnemy, sx, sy, PICK);
  execute(f === 1 ? "move" : f === 2 || enemy >= 0 ? "attack" : "move", sx, sy);
}

function arm(kind: ArmKind | null): void {
  armed = kind;
  const lit = kind === "spell" ? "cast" : kind;
  for (const b of document.querySelectorAll<HTMLButtonElement>("#cmds button"))
    b.classList.toggle("on", b.dataset.ord === lit);
  if (kind !== "spell") aimView = null;
  const banner = $("armed");
  banner.hidden = kind === null;
  if (kind)
    banner.textContent =
      kind === "spell" ? spellBanner(armedSpell) : S.armed[kind];
  canvas.style.cursor = kind ? "crosshair" : "";
}

let lastMercVoiceAt = 0;
let mercVoiceSeq = 0;
const ACT_MERC_BARK_IDS: Record<
  number,
  { warrior: string; archer: string; mage: string }
> = {
  1: {
    warrior: "thornwick_levyman",
    archer: "alder_poacher",
    mage: "lantern_novice",
  },
  2: {
    warrior: "quarry_sapper",
    archer: "cistern_acolyte",
    mage: "tomb_notary",
  },
  3: {
    warrior: "oakhaven_marine",
    archer: "harbor_arbalest",
    mage: "storm_channeler",
  },
  4: {
    warrior: "ironcamp_halberdier",
    archer: "penitent_flagellant",
    mage: "ash_battlemage",
  },
};

function playMercVoiceBark(
  ids: readonly number[],
  category: "select" | "order" | "combat",
): void {
  if (ids.length === 0) return;
  if (townUi.open || !$("panel").hidden || missionUi?.isDialogueOpen()) return;
  const now = performance.now();
  if (now - lastMercVoiceAt < 4500) return;
  const mercId = ids.find(
    (id) => alive(id) && sim.team[id] === 0 && sim.cb.kind[id] !== Kind.Hero,
  );
  if (mercId === undefined) return;
  const k = sim.cb.kind[mercId];
  const role =
    k === Kind.Archer
      ? "archer"
      : k === Kind.Mage || k === Kind.Imp
        ? "mage"
        : "warrior";
  const actPack = ACT_MERC_BARK_IDS[missionAct] ?? ACT_MERC_BARK_IDS[1];
  const arch = actPack[role];
  const idx = (mercVoiceSeq++ % 2) + 1;
  const clip = resolveBarkVoiceClip(`merc.${arch}.${category}.${idx}`);
  if (clip) {
    lastMercVoiceAt = now;
    playDialogueVoice(clip);
  }
}

function select(ids: number[], additive: boolean, toggleSingle = true): void {
  if (!additive) selected.clear();
  for (const id of ids) {
    if (additive && toggleSingle && ids.length === 1 && selected.has(id))
      selected.delete(id);
    else selected.add(id);
  }
  playMercVoiceBark(ids, "select");
}

const dtap = new DoubleTap();

function handle(intents: Intent[]): void {
  for (const it of intents) {
    switch (it.type) {
      case "click":
      case "tap": {
        if (inputController.isHoldShown()) break; // a press-and-hold only shows info
        if (armed) {
          if (execute(armed, it.x, it.y)) arm(null);
          else toast(S.invalidTarget);
          break;
        }
        const hit = pickUnit(sim.count, posMine, it.x, it.y, PICK);
        if (
          hit >= 0 &&
          it.type === "tap" &&
          dtap.hit(performance.now(), it.x, it.y, hit)
        ) {
          // Double tap: every living unit of the same kind (the whole map, not just the screen)
          select(
            unitsOfKind(
              sim.count,
              (i) => sim.cb.kind[i],
              (i) => sim.team[i] === 0 && alive(i) && !sim.hidden[i],
              sim.cb.kind[hit],
            ),
            it.additive,
            false,
          );
          toast(S.touch.sameKind);
          break;
        }
        if (hit >= 0 && !(forced() === 2 && it.type === "tap")) {
          // A townsperson under the pointer wins over a selectable ally standing
          // in front of them (the tavern mercenary idles beside the quest givers);
          // the hero itself stays selectable when the player taps their own sprite.
          if (hit !== (sim.hero?.id ?? -1) && townTap(it.x, it.y, true)) break;
          select([hit], it.additive);
        } else if (townTap(it.x, it.y)) break;
        else {
          const [wx, wy] = renderer.toTile(it.x, it.y);
          const loot = nearestLoot(
            sim,
            Math.round(wx * FP),
            Math.round(wy * FP),
            2.0 * FP,
          );
          if (loot >= 0) {
            smart(it.x, it.y);
          } else if (it.type === "tap") {
            smart(it.x, it.y);
          } else if (!it.additive) {
            selected.clear();
          }
        }
        break;
      }
      case "move-to":
        if (armed) arm(null);
        else if (
          inputController.getControlMode() === "wasd" &&
          activeRmbSkill !== null &&
          sim.hero &&
          alive(sim.hero.id)
        ) {
          const [wx, wy] = renderer.toTile(it.x, it.y);
          const targetFoe = pickUnit(sim.count, posEnemy, it.x, it.y, PICK);
          queue({
            type: "hero",
            op: "skill",
            skill: activeRmbSkill,
            x: wx,
            y: wy,
            target: targetFoe >= 0 ? targetFoe : undefined,
          });
        } else if (
          inputController.getControlMode() === "wasd" &&
          activeRmbSpell !== null &&
          casters(activeRmbSpell).length > 0
        ) {
          castAt(activeRmbSpell, it.x, it.y, PICK);
        } else {
          smart(it.x, it.y);
        }
        break;
      case "box-preview":
        boxDrag =
          it.x0 === it.x1 && it.y0 === it.y1
            ? null
            : { x0: it.x0, y0: it.y0, x1: it.x1, y1: it.y1 };
        break;
      case "box":
        // Additive area selection unions membership, even when the box holds one unit.
        select(unitsInBox(sim.count, posMine, it), it.additive, false);
        break;
      case "aim": {
        if (armed !== "spell") break;
        const r = reticle(it.x, it.y, canvas.clientHeight);
        if (it.phase === "cancel") aimView = null;
        else if (it.phase === "end") {
          aimView = null;
          if (r.cancel) {
            arm(null);
            toast(S.castCancelled);
          } else if (castAt(armedSpell, r.x, r.y, 30)) arm(null);
          else toast(S.noTarget);
        } else aimView = aimInfo(armedSpell, r.x, r.y, r.cancel);
        break;
      }
      case "pan":
        cameraFollow = false;
        renderer.pan(it.dx, it.dy);
        break;
      case "zoom":
        renderer.zoomBy(it.dir, it.x, it.y);
        break;
    }
  }
}

// --- tooltips: toolbar and skill buttons ---
const tipEl = $("tip");
let tipHide = 0;
let hoveredUnit: number | null = null;
let activeTipTarget: HTMLElement | null = null;
function showTip(
  text: string,
  x: number,
  y: number,
  target?: HTMLElement | null,
): void {
  activeTipTarget = target ?? null;
  tipEl.textContent = text;
  tipEl.hidden = false;
  tipEl.style.left = `${Math.max(4, Math.min(window.innerWidth - 270, x - 120))}px`;
  tipEl.style.top = `${Math.max(4, Math.min(window.innerHeight - 100, y - 70))}px`;
}
function hideTip(): void {
  activeTipTarget = null;
  tipEl.hidden = true;
  clearTimeout(tipHide);
}
function tipOn(b: HTMLElement, text: string): void {
  b.setAttribute("aria-label", text.replace(/\n/g, " "));
  (b as unknown as { __tipText?: string }).__tipText = text;
  if ((b as unknown as { __hasTipOn?: boolean }).__hasTipOn) return;
  (b as unknown as { __hasTipOn?: boolean }).__hasTipOn = true;

  let t = 0;
  let shown = false;
  b.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      const curText =
        (b as unknown as { __tipText?: string }).__tipText ?? text;
      const r = b.getBoundingClientRect();
      showTip(curText, r.left + r.width / 2 + 120, r.top - 4 + 70, b);
    }
  });
  b.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      hideTip();
    }
  });
  b.addEventListener("pointerdown", (e) => {
    shown = false;
    if (e.pointerType === "mouse") return;
    t = window.setTimeout(() => {
      shown = true;
      const curText =
        (b as unknown as { __tipText?: string }).__tipText ?? text;
      const r = b.getBoundingClientRect();
      showTip(curText, r.left + r.width / 2 + 120, r.top - 4 + 70, b);
      tipHide = window.setTimeout(hideTip, 2500);
    }, 450);
  });
  const stop = (): void => clearTimeout(t);
  b.addEventListener("pointerup", stop);
  b.addEventListener("pointerleave", stop);
  b.addEventListener("pointercancel", stop);
  b.addEventListener(
    "click",
    (e) => {
      if (shown) {
        e.stopImmediatePropagation();
        e.preventDefault();
        shown = false;
      }
    },
    true,
  );
}
function unitAt(x: number, y: number, r: number): number {
  return pickUnit(sim.count, posAny, x, y, r);
}

const canvas = $("game") as HTMLCanvasElement;
const inputController = createInputController({
  canvas,
  pickRadius: PICK,
  getSim: () => sim,
  getLoadedMission: () => loadedMission,
  toTile: (sx, sy) => renderer.toTile(sx, sy),
  centerOnTile: (tx, ty) => renderer.centerOn(tx, ty),
  posEnemy,
  posMine,
  unitAt,
  alive,
  px: (id) => px(sim, id),
  py: (id) => py(sim, id),
  selectedIds,
  d2Controller,
  recognizer: rec,
  handleIntent: handle,
  mods,
  getAltMobileToggle: () => altMobileToggle,
  updateAltButtonStates,
  getArmed: () => armed,
  arm,
  getArmedSpell: () => armedSpell,
  aimInfo,
  setAimView: (aim) => {
    aimView = aim;
  },
  forced,
  setHover: (h) => {
    hover = h;
  },
  setHoveredUnit: (u) => {
    hoveredUnit = u;
  },
  setBoxDrag: (b) => {
    boxDrag = b;
  },
  getOutcome: () => outcome,
  hideTip,
  hasActiveRmb: () => activeRmbSkill !== null || activeRmbSpell !== null,
  scheduleHoldTipHide: () => {
    clearTimeout(tipHide);
    tipHide = window.setTimeout(() => {
      hoveredUnit = null;
      hideTip();
    }, 1500);
  },
  orderButton,
  executeOrder: execute,
  isDialogueOpen: () => Boolean(missionUi?.isDialogueOpen()),
  advanceDialogue: () => missionUi?.advanceDialogue(),
  selectStance: (n) => missionUi?.selectStance(n),
  isJournalOpen: () => Boolean(missionUi?.isJournalOpen()),
  closeJournal: () => missionUi?.closeJournal(),
  isHeroCreating: () => heroUi.creating,
  toggleAutomap: () => automap.toggle(),
  regroupSquad,
  toggleRun,
  setCameraFollow: (v) => {
    cameraFollow = v;
  },
  drinkBelt,
  groupKey,
  canToggleDebugF3: () => slots[2] < 0,
  toggleDebugF3: () => renderer.setDebug(f3.toggle(sim)),
  toggleAuto,
  castSlot,
  isPauseMenuOpen: () => Boolean(pauseMenu && pauseMenu.isOpen),
  handlePauseMenuEscape: () => pauseMenu.handleEscape(),
  closePauseMenu: () => {
    pauseMenu.close();
    userPause = false;
    $("btn-pause").classList.remove("on");
  },
  togglePauseMenu,
  togglePause,
  isTownOpen: () => townUi.open,
  closeTownUi: () => townUi.close(),
  isSaveOpen: () => saveUi.open,
  closeSaveUi: () => saveUi.close(),
  isBookOpen: () => !$("book").hidden || Boolean(classSkillsUi?.isOpen),
  closeBook: () => {
    closeBook();
    classSkillsUi?.close();
  },
  openBook,
  openSkillsMenu: () => classSkillsUi.toggle(),
  isHeroUiOpen: () => heroUi.isOpen,
  closeHeroUi: () => heroUi.close(),
  toggleHeroStats: () => heroUi.toggleStats(),
  toggleHeroInventory: () => heroUi.toggleInventory(),
  toggleObjectivesOrQuests: () => {
    toggleQuestLog();
  },
  toggleQuestLog,
  toggleMinimap,
  townPortalAction: () => townPortalAction(),
  triggerHeroSkill,
  toggleLoose,
  orderPickupLoot,
});
const { heldMoveKeys, keys } = inputController;

// --- command bar ---
const INSTANT = new Set(["swarm", "hold", "retreat", "still"]);
function orderButton(ord: string): void {
  if (outcome) return;
  if (INSTANT.has(ord)) {
    const ids = selectedIds();
    if (ids.length === 0) {
      toast(S.selectFirst);
      return;
    }
    queue({ type: "order", order: ord as OrderName, ids });
    if (ord === "hold") squadBar.setStance("hold");
    else if (ord === "swarm") squadBar.setStance("aggressive");
    blip();
    arm(null);
    return;
  }
  if (ord === "cast") {
    if (armed === "spell") arm(null);
    else armSpell(curSpell);
    return;
  }
  if (selectedIds().length === 0) {
    toast(S.selectFirst);
    return;
  }
  arm(armed === ord ? null : (ord as ArmKind));
}
const cmds = $("cmds");
for (const [ord, info] of Object.entries(S.orders)) {
  const b = document.createElement("button");
  b.dataset.ord = ord;
  b.textContent = info.name;
  const k = document.createElement("small");
  k.textContent = info.key;
  b.append(k);
  b.onclick = () => orderButton(ord);
  tipOn(b, `${info.name} [${info.key}]: ${info.tip}`);
  cmds.append(b);
}

// --- toolbar ---
function selectAll(): void {
  selected.clear();
  if (sim.hero && alive(0)) {
    selected.add(0);
    return;
  }
  for (let i = 0; i < sim.count; i++)
    if (sim.team[i] === 0 && alive(i)) selected.add(i);
}
function togglePause(): void {
  userPause = !userPause;
  pausedToast = false;
  $("btn-pause").classList.toggle("on", userPause);
  if (userPause) triggerTutorial("pause_toggled");
}
function cycleSpeed(): void {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  $("btn-speed").textContent = S.speed[speedIdx];
  $("btn-speed").classList.toggle("on", speedIdx > 0);
}
function toggleLoose(): void {
  looseMode = !looseMode;
  $("btn-loose").classList.toggle("on", looseMode);
  $("btn-loose").textContent = looseMode
    ? S.buttons["btn-loose-on"]
    : S.buttons["btn-loose"];
}
function cycleForce(): void {
  forceState = (forceState + 1) % 3;
  $("btn-force").textContent = S.force[forceState];
  $("btn-force").classList.toggle("on", forceState > 0);
}
const FX_LABELS = ["Low", "Medium", "High"] as const;
const frameMonitor = new FrameTimeMonitor(120);
const fxScreenOut: [number, number] = [0, 0];
const fxCueCtx: CueContext = { weapon: "sword" };
const renderPingScratch = { x: 0, y: 0, age: 0 };
const renderViewScratch: Parameters<Renderer["draw"]>[4] = {
  selected: new Set<number>(),
  box: null,
  ping: null,
  goal: null,
  hover: null,
  hoverUnit: -1,
  aim: null,
  paused: false,
};
const adaptiveSampleScratch = {
  now: 0,
  avgMs: 0,
  p95Ms: 0,
  active: false,
  refreshHz: 60,
};
let refreshSamples: number[] = [];
let refreshHz = 60;
let refreshLocked = false;
let fpsChip: HTMLElement | null = null;
const showFpsChip = params.has("fps");

function modeDisplayLabel(mode: GraphicsMode = graphicsMode): string {
  if (mode === "auto") return `Auto (${GRAPHICS_PRESETS[activePreset].label})`;
  return GRAPHICS_PRESETS[mode].label;
}

function persistGraphicsMode(): void {
  try {
    localStorage.setItem(GRAPHICS_MODE_STORAGE_KEY, graphicsMode);
    if (graphicsMode === "auto") {
      localStorage.removeItem(LEGACY_QUALITY_STORAGE_KEY);
      localStorage.removeItem("thornvael.graphicsQuality");
    } else {
      const legacy = graphicsMode === "low" ? 0 : graphicsMode === "medium" ? 1 : 2;
      localStorage.setItem(LEGACY_QUALITY_STORAGE_KEY, String(legacy));
      const preset = legacy === 0 ? "low" : "high";
      localStorage.setItem("thornvael.graphicsQuality", preset);
      if (document.documentElement?.dataset) document.documentElement.dataset.graphicsQuality = preset;
    }
  } catch {
    // storage may be blocked
  }
}

function applyGraphicsState(): void {
  const cfg = GRAPHICS_PRESETS[activePreset];
  renderer.setGraphics(adaptiveState.effectQuality, cfg.dprCap, adaptiveState.scale);
  const btn = document.getElementById("btn-quality");
  if (btn) btn.textContent = `${S.quality}: ${modeDisplayLabel()}`;
  try {
    if (document.documentElement?.dataset) {
      document.documentElement.dataset.graphicsPreset = activePreset;
      document.documentElement.dataset.graphicsMode = graphicsMode;
      document.documentElement.dataset.graphicsFps = live.fps > 0 ? String(Math.round(live.fps)) : "";
    }
  } catch {
    // ignore DOM restrictions
  }
  updateFpsChip();
}

function setGraphicsMode(mode: GraphicsMode, persist = true): void {
  graphicsMode = mode;
  activePreset = effectivePreset(mode, deviceProfile);
  adaptiveState = createAdaptiveState(activePreset);
  frameMonitor.reset();
  if (persist) persistGraphicsMode();
  applyGraphicsState();
}

/** One-line readout for the pause settings screen and the optional ?fps=1 chip. */
function graphicsInfoText(): string {
  const fps = live.fps > 0 ? Math.round(live.fps) : null;
  const res = renderer.effectiveResolution;
  const fpsPart = fps === null ? "measuring" : `${fps} fps`;
  const scalePart = graphicsMode === "auto" ? ` · scale ${adaptiveState.scale.toFixed(2)}` : "";
  return `${modeDisplayLabel()} · ${fpsPart} · ${res.toFixed(2)}x DPR${scalePart}`;
}

function updateFpsChip(): void {
  if (!showFpsChip || typeof document === "undefined" || !document.body) return;
  if (!fpsChip) {
    fpsChip = document.createElement("div");
    fpsChip.id = "fps-chip";
    fpsChip.style.cssText =
      "position:fixed;left:6px;bottom:6px;z-index:40;padding:2px 7px;border-radius:4px;background:rgba(8,7,10,.72);color:#e8dcc0;font:600 11px/1.35 monospace;pointer-events:none;white-space:nowrap;letter-spacing:.02em";
    document.body.append(fpsChip);
  }
  const fps = live.fps > 0 ? live.fps : 0;
  fpsChip.textContent = `${fps.toFixed(0)} fps · ${(live.frameMs || 0).toFixed(1)} ms · ${renderer.effectiveResolution.toFixed(2)}x · ${modeDisplayLabel()} · fx ${FX_LABELS[adaptiveState.effectQuality]}`;
}

// --- quick row (spells now, items in a later phase) and the spellbook sheet ---
const SCHOOL_BORDER = [
  "",
  "#e0802a",
  "#4aa8e0",
  "#c8e0f0",
  "#a88a4a",
  "#c07ae0",
];
const slotButtons: HTMLButtonElement[] = [];
function saveSlots(): void {
  try {
    localStorage.setItem("thornvael.slots", JSON.stringify(slots));
  } catch {
    // storage may be blocked
  }
}
function spellTip(sid: number): string {
  const sp = SPELLS[sid];
  const parts = [
    `${sp.name} (${S.schools[sp.school]}, ${S.targeting[sp.tk]})`,
    `${S.cost} ${sp.cost}${sp.reach ? `, ${S.range} ${sp.reach} ${S.tiles}` : ""}`,
  ];
  if (sp.max > 0)
    parts.push(
      `${sp.heal ? "Heals" : "Damage"} ${sp.min}-${sp.max}${sp.radius ? `, radius ${sp.radius}` : ""}${sp.count > 1 ? `, up to ${sp.count} targets` : ""}`,
    );
  if (sp.st >= 0) parts.push(S.statusTips[sp.st]);
  if (sp.tk === Tk.Corpse)
    parts.push(
      sid === 21
        ? "Raises a fallen friend with 40% hit points."
        : "Consumes a body and hurts enemies around it.",
    );
  if (sid === 23) parts.push("Restores 12 mana.");
  return parts.join("\n");
}
const slotTip = (v: number): string =>
  v >= ITEM_BASE ? itemText(v - ITEM_BASE) : spellTip(v);
const slotCount = (v: number): string => `x${itemCount(v - ITEM_BASE)}`;
function buildQuick(): void {
  for (let n = 0; n < 9; n++) {
    const b = slotButtons[n];
    const sid = slots[n];
    b.replaceChildren();
    const name = document.createElement("span");
    name.className = "quick-label";
    const small = document.createElement("small");
    if (sid < 0) {
      name.textContent = "+";
      small.textContent = `F${n + 1}`;
      tipOn(b, S.slotEmpty);
      b.style.borderColor = "";
    } else if (sid >= ITEM_BASE) {
      name.textContent = getItemDef(sid - ITEM_BASE)?.name ?? "";
      small.textContent = `F${n + 1} · ${slotCount(sid)}`;
      tipOn(b, itemText(sid - ITEM_BASE));
      b.style.borderColor = "#7ab4ff";
    } else {
      name.textContent = SPELLS[sid].name;
      small.textContent = `F${n + 1} \u00b7 ${SPELLS[sid].cost}`;
      tipOn(b, spellTip(sid));
      b.style.borderColor = SCHOOL_BORDER[SPELLS[sid].school];
    }
    b.append(name, small);
  }
}
function refreshQuick(): void {
  for (let n = 0; n < 9; n++) {
    const sid = slots[n];
    const b = slotButtons[n];
    if (sid >= ITEM_BASE) {
      const have = itemCount(sid - ITEM_BASE);
      const label = `F${n + 1} · ${slotCount(sid)}`;
      if (b.lastElementChild && b.lastElementChild.textContent !== label)
        b.lastElementChild.textContent = label;
      b.classList.toggle("on", false);
      b.classList.toggle("dim", have === 0);
      b.classList.toggle("low", false);
      continue;
    }
    const who = sid >= 0 ? casters(sid) : [];
    const best = who.reduce((m, i) => Math.max(m, sim.cb.mana[i]), 0);
    b.classList.toggle(
      "on",
      sid >= 0 && armed === "spell" && armedSpell === sid,
    );
    b.classList.toggle("dim", sid >= 0 && who.length === 0);
    b.classList.toggle(
      "low",
      sid >= 0 && who.length > 0 && best < SPELLS[sid].cost,
    );
  }
  const who = casters(curSpell);
  $("btn-auto").classList.toggle(
    "on",
    who.length > 0 && who.every((i) => sim.cb.auto[i] === curSpell + 1),
  );
  $("btn-auto").textContent = `${S.autoBtn}: ${SPELLS[curSpell].name}`;
}
// --- squad bar: hero + active party portraits for 1-tap selection, double-tap camera focus, stances & regroup ---
let squadStance: SquadStance = "guard";

function squadAllyIds(): number[] {
  return capMercs(partyMercIds(sim), MERC_CAP);
}

function applySquadStance(stance: SquadStance): void {
  if (outcome) return;
  squadStance = stance;
  squadBar.setStance(stance);
  const heroId = sim.hero?.id ?? -1;
  const selAllies = selectedIds().filter((id) => id !== heroId);
  const allies = selAllies.length > 0 ? selAllies : squadAllyIds();
  const targets =
    allies.length > 0 ? allies : heroId >= 0 && alive(heroId) ? [heroId] : [];
  if (targets.length === 0) return;

  if (stance === "hold") {
    queue({ type: "order", order: "hold", ids: targets });
    toast("🛡 Squad Stance: Hold Ground");
  } else if (stance === "aggressive") {
    queue({ type: "order", order: "swarm", ids: targets });
    toast("⚔ Squad Stance: Aggressive Pursuit");
  } else if (heroId >= 0 && alive(heroId) && allies.length > 0) {
    queue({ type: "order", order: "defend", ids: targets, target: heroId });
    toast("⚖ Squad Stance: Escort Hero");
  } else {
    const anchorId = heroId >= 0 && alive(heroId) ? heroId : targets[0];
    queue({
      type: "order",
      order: "guard",
      ids: targets,
      x: sim.x[anchorId] / FP,
      y: sim.y[anchorId] / FP,
    });
    toast("⚖ Squad Stance: Guard Position");
  }
  blip();
}

function regroupSquad(): void {
  if (outcome || !sim.hero || !alive(sim.hero.id)) return;
  const allies = squadAllyIds();
  if (allies.length === 0) {
    toast("🛡 Squad in formation (solo hero).");
    return;
  }
  const formation = computeRegroupFormation(sim, sim.hero.id, allies);
  for (const pos of formation) {
    queue({ type: "move", ids: [pos.id], x: pos.targetX, y: pos.targetY });
  }
  if (formation.length > 0) {
    toast("🛡 Squad regrouping into formation!");
    blip();
  }
}

const squadBar = new SquadBar(document.body, {
  initialStance: squadStance,
  onSelect: (id, additive) => select([id], additive),
  onFocus: (id) => {
    if (!alive(id)) return;
    cameraFollow = id === (sim.hero?.id ?? 0);
    renderer.centerOn(px(sim, id), py(sim, id));
  },
  // A single tap on the hero's own portrait opens the paperdoll ("equip by portrait").
  onOpenHero: (id) => {
    if (outcome || id !== (sim.hero?.id ?? -1) || !alive(id)) return;
    closeCompetingModals("hero");
    heroUi.open("pack");
    blip();
  },
  onStanceChange: (stance) => applySquadStance(stance),
  onRegroup: () => regroupSquad(),
  isAdditive: () => addMode,
});
function refreshPortraits(): void {
  const { members, totalCount } = extractSquadMembers(sim, selected, {
    maxMercs: MERC_CAP,
    getMercInfo: (id) => {
      const k = sim.cb.kind[id];
      const hint =
        k === Kind.Archer ? "archer" : k === Kind.Mage ? "mage" : "warrior";
      return mercContent(id, hint);
    },
  });
  squadBar.update(members, totalCount);
}
let dragSlot = -1;
let dragClick = false; // swallow the click that ends a drag
function dropSpell(n: number, cx: number, cy: number): void {
  const sid = slots[n];
  const unit = squadBar.unitAt(cx, cy);
  if (unit < 0 || sid < 0 || sid >= ITEM_BASE) return;
  if (SPELLS[sid].tk !== Tk.Ally) return void toast(S.touch.notAlly);
  const who = casters(sid);
  if (who.length === 0)
    return void toast(selectedIds().length === 0 ? S.selectFirst : S.noKnown);
  queue({ type: "order", order: "cast", ids: who, spell: sid, target: unit });
  blip();
}

for (let n = 0; n < 9; n++) {
  const b = document.createElement("button");
  b.onclick = () => {
    if (dragClick) {
      dragClick = false;
      return;
    }
    castSlot(n);
  };
  let start: [number, number] | null = null;
  b.addEventListener("pointerdown", (e) => {
    start = [e.clientX, e.clientY];
    dragSlot = -1;
  });
  b.addEventListener("pointermove", (e) => {
    if (
      start &&
      dragSlot < 0 &&
      Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 14 &&
      slots[n] >= 0 &&
      slots[n] < ITEM_BASE
    ) {
      dragSlot = n;
      toast(S.touch.dropHere);
      // Window-level, so a mouse drop onto a portrait (which is not this button) also lands.
      window.addEventListener(
        "pointerup",
        (u) => {
          dragClick = u.target === b || b.contains(u.target as Node);
          dropSpell(n, u.clientX, u.clientY);
          window.setTimeout(() => (dragClick = false), 0);
          start = null;
          dragSlot = -1;
        },
        { once: true },
      );
    }
  });
  b.addEventListener("pointercancel", () => {
    start = null;
    dragSlot = -1;
  });
  const sid = (): number => slots[n];
  b.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const t = window.setTimeout(() => {
      if (sid() >= 0)
        showTip(
          slotTip(sid()),
          b.getBoundingClientRect().left + 120,
          b.getBoundingClientRect().top + 60,
        );
    }, 450);
    const stop = (): void => clearTimeout(t);
    b.addEventListener("pointerup", stop, { once: true });
    b.addEventListener("pointerleave", stop, { once: true });
  });
  slotButtons.push(b);
  $("quick").append(b);
}
$("btn-spells").onclick = () => openBook(-1);
$("btn-auto").onclick = toggleAuto;
tipOn($("btn-auto"), S.autoTip);
buildQuick();

spellbookUi = new SpellbookUi({
  sim: () => sim,
  getSlots: () => slots,
  setSlot: (slotIdx, spellId) => {
    slots[slotIdx] = spellId;
    saveSlots();
    buildQuick();
  },
  getActiveRmb: () => activeRmbSpell,
  setActiveRmb: (spellId) => {
    activeRmbSpell = spellId;
    activeRmbSkill = null;
    updateActiveSkillUI();
  },
  armSpell: (spellId) => {
    armSpell(spellId);
  },
  queue,
  toast,
  onOpen: () => {
    closeCompetingModals("spellbook");
  },
});

// Q149: the HUD Skills button opens the hero's own class skill tree (not the 5-sphere grimoire).
classSkillsUi = new ClassSkillsUi({
  sim: () => sim,
  queue,
  toast,
  onOpen: () => {
    closeCompetingModals("skills");
  },
  openSpellbook: () => spellbookUi.open(),
});

const bookEl = $("book");
function openBook(slot = -1): void {
  heroUi.close();
  if (spellbookUi.isOpen && slot < 0) {
    spellbookUi.close();
    return;
  }
  spellbookUi.open({ assignSlot: slot >= 0 ? slot : undefined });
}
function closeBook(): void {
  spellbookUi.close();
  bookEl.hidden = true;
}

$("btn-spells").onclick = () => spellbookUi.toggle();
const btnSpellsHud = document.getElementById("btn-spells-hud");
if (btnSpellsHud) btnSpellsHud.onclick = () => classSkillsUi.toggle();
const menuSpells = document.getElementById("menu-spells");
if (menuSpells) {
  menuSpells.onclick = () => {
    const mm = document.getElementById("menu-modal");
    if (mm) {
      mm.hidden = true;
      userPause = false;
    }
    spellbookUi.open();
  };
}
function heroKnows(sid: number): boolean {
  return (
    sim.hero === null ||
    maskHas(
      sim.cb.known[sim.hero.id],
      sim.cb.knownHi,
      sim.hero.id * KNOWN_HI,
      sid,
    )
  );
}
$("book-close").onclick = closeBook;
$("book-help").textContent = S.bookHelp;
$("book-title").textContent = S.bookTitle;

// --- hero sheets: creation, attributes, equipment, pack ---
const heroUi = new HeroUi({
  sim: () => sim,
  queue,
  toast,
  tipOn,
  hideTip,
  setSlot: (n, v) => {
    slots[n] = v;
    saveSlots();
    buildQuick();
  },
  openBook: () => spellbookUi.open(),
  onOpen: () => {
    closeCompetingModals("hero");
  },
});
$("btn-hero").onclick = () => heroUi.toggle();
initGothicHud();
const heroPresent = combatMode && !battle && sim.cb.kind[0] === Kind.Hero;
// Optional text packs. Independent fetches: one round of them in parallel, so
// the loading screen does not sit on a serial chain of a dozen round trips.
loadingScreen?.setStatus("Gathering lore, voices & barks...", 40);
const contentText = Promise.all([
  loadItemFlavor(),
  loadFlavorLists(),
  loadMonsterCodex(),
  loadCodexLore(),
  loadDifficultyFlavor(),
  loadAchievements((m) => {
    toast(m);
    play("sfx_achievement", 5);
  }),
  loadMercLines(),
  loadBarkContent(),
  loadHeroFlavor(),
  loadTownBarks(),
  loadSpellText(),
  activeChar ? loadHeroVoices(activeChar.cls, activeChar.female) : Promise.resolve(),
]);
const thornwickArrival =
  campaignId === "town-thornwick" &&
  !!crec &&
  crec.progress.completed.includes("m01-blood-at-the-ford") &&
  !crec.progress.flags?.["town-thornwick-arrival"];
const contentMission =
  loadedMission && (!isTownNode || thornwickArrival)
    ? loadMissionContent(missionName, campaignId)
    : Promise.resolve(null);
const missionContent = await contentMission;
await contentText;
bootMark("content");
let lastBossLineAt = 0,
  bossEnraged = false;
/** Story-boss runtime wiring: which unit carries the boss, the phase it has reached, and whether its drop line fired. */
let bossRuntimeUnit = -1,
  bossRuntimePhase = -1,
  bossRuntimeSearched = false,
  bossRuntimeDropped = false,
  bossRuntimeTaunted = false,
  bossRuntimeLow = false;
/** Boss presentation state (paket 6 boss art + legacy story boss art): intro roar, phase-2 roar, theme. */
let activeBossKey: string | null = null,
  activeBossUnit = -1,
  activeBossPhase = 1;
/** CB8: voice a mission-radio line through the TEXT_VOICE_INDEX resolver (B.8 clips). */
function playRadioVoice(line: string | null): void {
  if (!line) return;
  const clip = resolveDialogueVoiceClip("Radio dispatch", line);
  if (clip) playDialogueVoice(clip);
}
let telemetryBossMusic: string | null = null;
let radioFoes0 = 0,
  radioHalf = false,
  radioLow = false;
/** WIRE1/Kokoro B.8: mid / danger / reinforce radio triggers (each once per mission). */
const radioTriggers = new MissionRadioTriggers();
/** Choice gold/recruit effects wait for the next script tick so start-of-mission triggers (purse) land first. */
let pendingChoiceEffect: ChoiceSide | null = null;
let pendingChoiceReadyTick = 0;
/** Earlier-mission consequences (m05 beacon -> m06) are applied once when the later mission starts. */
let missionStartApplied = false;
if (loadedMission && contentKey && !isTownNode) {
  achReset();
  bossEnraged = false;
  bossRuntimeUnit = -1;
  bossRuntimePhase = -1;
  bossRuntimeSearched = false;
  bossRuntimeDropped = false;
  bossRuntimeTaunted = false;
  bossRuntimeLow = false;
  activeBossKey = null;
  activeBossUnit = -1;
  activeBossPhase = 1;
  radioFoes0 = 0;
  radioHalf = false;
  radioLow = false;
  radioTriggers.reset();
}
if (loadedMission && contentKey)
  void missionRadio(contentKey, "start").then((l) => {
    if (l)
      setTimeout(() => {
        toast(`Radio: ${l}`);
        playRadioVoice(l);
      }, 2500);
  });
if (loadedMission && contentKey)
  void loadMissionHints(contentKey).then((h) => {
    if (h[0]) setTimeout(() => toast(h[0]), 6000);
    if (h[1]) setTimeout(() => toast(h[1]), 45000);
  });

/**
 * Walk the next leg of the active Navigate order. On a stitched act world the goal often
 * lies in another zone: the first leg walks to the authored zone door, the transition
 * warps the hero, and `armZoneExit` calls this again from the arrival tile.
 */
function issueNavigateLeg(announce: boolean): void {
  if (!navGoal || !sim.hero || !alive(0)) return;
  const doc = loadedMission?.doc;
  const leg = doc
    ? nextZoneNavLeg(doc, sim.x[0] / FP, sim.y[0] / FP, navGoal.x, navGoal.y)
    : null;
  const x = leg ? leg.x : navGoal.x;
  const y = leg ? leg.y : navGoal.y;
  const sel = selectedIds();
  const ids = sel.length > 0 ? sel : alive(0) ? [0] : [];
  if (ids.length > 0) {
    queue({ type: "order", order: "attack", ids, x, y });
  }
  cameraFollow = true; // stay with the hero; the minimap and ping show the goal
  ping = { x, y, t: performance.now() };
  manualQuestGoal = true;
  questGoal = { x: navGoal.x, y: navGoal.y };
  minimap.setQuestGoal(navGoal.x, navGoal.y);
  globalQuestNavigator.setTarget(navGoal.x, navGoal.y, navGoal.label);
  if (announce) {
    try {
      blip();
    } catch {}
    toast(`🧭 Marching to: ${navGoal.label}`);
  }
}

const missionUi = loadedMission
  ? new MissionUi(
      loadedMission.doc,
      {
        pause: (on) => (userPause = on || outcome !== null),
        navigateTo: (tx: number, ty: number, label: string) => {
          navGoal = { x: tx, y: ty, label };
          issueNavigateLeg(true);
        },
        takenQuests: () =>
          steppedQuests.takenQuests(npcName).map((q) => {
            const tether = escortTethers.get(q.id);
            if (!tether) return q;
            const suffix = escortTrackerSuffix({ phase: tether.currentPhase, distance: tether.distance });
            if (!suffix) return q;
            return { ...q, task: q.task ? `${q.task} · ${suffix}` : suffix };
          }),
        zoneCleared: (id: string) => announcedZones.has(id),
        flag: (name: string) => Boolean(crec?.progress.flags?.[name]),
        setFlag: (name: string) => {
          if (!crec) return;
          if (telemetry.enabled) telemetry.event("flag", { detail: name });
          crec.progress = setFlag(crec.progress, name, true);
          void saveRecord();
        },
        applyChoiceEffect: (side: ChoiceSide) => {
          pendingChoiceEffect = side;
          const delta = (1 - (sim.tick % 5) + 5) % 5 || 5;
          pendingChoiceReadyTick = sim.tick + delta;
          if (telemetry.enabled)
            telemetry.event("flag", { detail: `choice:${campaignId ?? "none"}:${side}` });
          const line =
            campaignId === "m01-blood-at-the-ford"
              ? side === "a"
                ? "Forty gold melts in the embers; a veteran spearman falls in beside you."
                : "One hundred twenty gold and Fenwick's tax writs pulled from the fire."
              : campaignId === "m02-whispers-in-the-fen"
                ? side === "a"
                  ? "Marta's last antitoxin goes into Bren's arm before the fever can climb higher."
                  : "The column force-marches on; Bren grits his teeth through the causeway."
                : campaignId === "m04-the-sunken-sanctum"
                  ? side === "a"
                    ? "Mordred's grimoire is wrapped in oilcloth for Marta."
                    : "The cursed book sinks in consecrated silver; two hundred gold in purified metal is weighed out."
                  : campaignId === "m05-lantern-passage"
                    ? side === "a"
                      ? "The northeast beacon flares; every high pass will see it."
                      : "The beacon stays dark; Corin's dispatches travel back to Thornwick by night."
                    : campaignId === "m06-greywood-supply"
                      ? side === "a"
                        ? "The stolen imperial iron is loaded whole for Hobb's forge."
                        : "The last depot burns to its footings—iron, powder, and all."
                      : campaignId === "m08-alder-bridge"
                        ? side === "a"
                          ? "Oil pours across the planks and catches; the third wave staggers into the fire, and Thornwick owes seventy-five gold in repairs."
                          : "The reserves drag the guild wagon clear; its factor counts out one hundred fifty gold while the third wave keeps its full strength."
                        : campaignId === "m10-undervault-links"
                          ? side === "a"
                            ? "The dwarven vault yields one hundred twenty gold in old tribute—and the hours spent prying it open will be paid at Ashbrook."
                            : "The vault stays sealed; the company marches early and reaches Ashbrook before the garrison is spent."
                          : campaignId === "m11-ashbrook-retreat"
                            ? side === "a"
                              ? "The wounded militia are lifted onto the wagons; fifty gold in the tithe chest, and two spearmen will march into Redmarsh."
                              : "The treasury chests go onto the wagons; three hundred fifty gold, and the wounded are left at the chapel."
                            : campaignId === "m18-granary-raid"
                              ? side === "a"
                                ? "Torches hit the tarred canvas; the granaries roar, and one hundred fifty gold in raider coin comes out of the chests."
                                : "The grain wagons roll north to the refugee camps; two grateful farmhands will take up spears at the Deep Quarry."
                              : campaignId === "m14-scattered-scouts"
                                ? side === "a"
                                  ? "The cipher-satchel comes out of the dune hollow with a sealed scout bounty: one hundred twenty gold."
                                  : "The scouts turn back under the storm; two rescued bowmen will join the vanguard at the next camp."
                                : campaignId === "m16-wardstone-rupture"
                                  ? side === "a"
                                    ? "The captive acolyte steadies the wardstone like a held breath; every wounded soldier in the company rises whole."
                                    : "The acolyte goes under the blade; Zahra re-tunes the monolith by hand, and his hoarded shards pay one hundred twenty gold."
                                  : campaignId === "m17-mire-convoy"
                                    ? side === "a"
                                      ? "Medical crates are heaved onto spare mules under fire; the whole company is patched back to full health."
                                      : "The stuck wagon burns behind the convoy; its strongbox rides out with one hundred gold."
                                    : campaignId === "m20-deep-quarry"
                                      ? side === "a"
                                        ? "Two of Gorin's strongest miners take up spears; they will join the line at the Lean Garrison."
                                        : "Every freed miner walks north under crown escort; the paymaster sends one hundred fifty gold."
                                      : campaignId === "m22-fleeing-column"
                                        ? side === "a"
                                          ? "The officer draws the garrison rotation on a ration slip and goes free; the Fork of Spears garrison will start at 90% health."
                                          : "The officer is executed on the spot; his seal and purse yield one hundred twenty gold and no warning reaches the gate."
                                        : campaignId === "m23-fork-of-spears"
                                          ? side === "a"
                                            ? "The foundry charges split the sea wall and Gorrathul's war chest: one hundred eighty gold."
                                            : "The black powder is defused and packed for the coast; the company will start the next march at +10% health and full ranks."
                                          : campaignId === "m33-high-stakes-gambit"
                                            ? side === "a"
                                              ? "Both reliquary crypts crack open under the tremors: two hundred gold in southern kings' bullion."
                                              : "The crypts are left to the tremors; the keep breaks early and the company will reach Harborwatch rested, at +10% health and full ranks."
                                            : campaignId === "m34-clashing-banners"
                                              ? side === "a"
                                                ? "The Ashen standard falls and their pay chest is seized: one hundred fifty gold."
                                                : "Three dozen surviving mercenaries take quarter; two of their archers will stand the wall at Burning Harbor."
                                              : campaignId === "m35-burning-harbor"
                                                ? side === "a"
                                                  ? "You hold the western gangplank until the last rope falls; Sera's healers bring the whole line back to full health."
                                                  : "Powder hulks are stripped before they blow: one hundred eighty gold in salvaged charges."
                                                : "";
          if (line) toast(line);
        },
      },
      missionContent,
    )
  : null;

// --- towns: tap a building to walk there and go in, tap a person to talk ---
/** One telemetry line per item of a settled trade (U-03); no per-frame noise. */
function emitShopTrade(trade: ShopTrade): void {
  if (!telemetry.enabled) return;
  const zone = sim.towns[trade.town]?.def.name ?? loadedMission?.doc.name;
  for (const line of shopTradeEvents({
    buys: trade.buys,
    sells: trade.sells,
    zone,
    x: sim.x[0] / FP,
    y: sim.y[0] / FP,
  }))
    telemetry.event(line.kind, line.fields);
}

const townUi = new TownUi({
  sim: () => sim,
  pause: (on) => (userPause = on || outcome !== null),
  changed: () => {
    buildQuick();
    heroUi.refresh(true);
    updateStats();
  },
  tipOn,
  onOpen: () => {
    if (!bookEl.hidden) closeBook();
    if (heroUi.isOpen) heroUi.close();
  },
  onShopEnter: () => {
    playShopEntry();
    if (telemetry.enabled)
      telemetry.event("shop_open", { zone: sim.towns[0]?.def.name });
  },
  onShopLeave: cancelShopEntry,
  onTrade: (trade) => emitShopTrade(trade),
  completedMissions: () => crec?.progress.completed ?? [],
  campaignAct: () => missionAct,
  hubId: () => (isTownNode ? (campaignId ?? undefined) : undefined),
  dialogueFlags: () => crec?.progress.flags ?? {},
  grantDialogueFlag: (flag) => {
    if (!crec) return;
    if (telemetry.enabled) telemetry.event("flag", { detail: flag });
    crec.progress = setFlag(crec.progress, flag, true);
    void saveRecord();
  },
});
let visit: { town: number; role: number; npc: number; until: number } | null =
  null;
const TALK_REACH = 3;
const heroNear = (x: number, y: number, r: number): boolean =>
  sim.hero !== null &&
  alive(0) &&
  Math.abs(sim.x[0] / FP - x) <= r &&
  Math.abs(sim.y[0] / FP - y) <= r;

const npcName = (id: string): string =>
  sim.towns.flatMap((t) => t.def.npcs ?? []).find((n) => n.id === id)?.name ??
  id.replace(/^(npc|field)-/, "").replace(/-/g, " ");

/** Writes the campaign record; quest progress goes with it, so it outlives the mission autosave. */
function saveRecord(): Promise<unknown> {
  if (!crec) return Promise.resolve();
  if (questsLoaded) {
    const qs = steppedQuests.save();
    crec.progress.quests = qs;
    crec.progress = mergeQuestFlags(crec.progress, qs.flags ?? {});
  }
  return writeRecord(crec);
}

/** A name label only shows when the hero stands this close (tiles); quest marks always show. */
const MARK_RADIUS_TILES = 4;
/** The tutorial line clears itself once the hero moves, or after this long, whichever is first. */
const HINT_TIMEOUT_MS = 15000;
let lastMarksTile = -1;
let hintAnchorAt: number | null = null;
let hintAnchorTile = -1;
let hintHidden = false;

let debugRoutineFlags: Record<string, unknown> | null = null;
function syncNpcRoutines(): void {
  if (debugRoutineFlags) setTownNpcRoutineContext(debugRoutineFlags, crec?.progress.quests);
  else setTownNpcRoutineContext(crec?.progress.flags, crec?.progress.quests);
}

function refreshMarks(save = true): void {
  syncNpcRoutines();
  const marks: {
    x: number;
    y: number;
    label: string;
    npc: boolean;
    quest?: "!" | "?" | null;
  }[] = [];
  for (const [ti, t] of sim.towns.entries()) {
    t.centre.forEach(
      (c, role) =>
        c &&
        marks.push({
          x: c[0],
          y: c[1] - 1.1,
          label: S.town.roles[role],
          npc: false,
        }),
    );
    const tSec = renderer.getAmbientTimeSec();
    (t.def.npcs ?? []).forEach((n, ni) => {
      const mark = n.id ? steppedQuests.npcMark(n.id) : null;
      const pos = getTownDefNpcLiveTileCenter(ti, t, ni, map, tSec, sim.dayOffset);
      marks.push({
        x: pos.x,
        y: pos.y,
        label: n.name,
        npc: true,
        quest: mark,
      });
    });
  }
  // A town has dozens of buildings and people; all their names at once bury the map. Only the
  // ones the hero is standing among keep their label, and a quest giver is never hidden.
  const hx = heroPresent ? Math.floor(sim.x[0] / FP) : null;
  const hy = heroPresent ? Math.floor(sim.y[0] / FP) : null;
  const near = (x: number, y: number): boolean =>
    hx === null ||
    hy === null ||
    (Math.abs(x - hx) <= MARK_RADIUS_TILES && Math.abs(y - hy) <= MARK_RADIUS_TILES);
  const visible = marks.filter((m) => Boolean(m.quest) || near(m.x, m.y));
  renderer.setMarks(visible);
  // A label refresh keeps the record in step only when a quest changed, never on plain walking.
  if (save && questsLoaded && !outcome) void saveRecord();
}

function appendMerchantTradeButton(town: number, npc: NpcDef): void {
  if (!sim.towns[town]?.centre[Role.Shop] || !isTownMerchantNpc(npc)) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tv-btn";
  btn.dataset.testid = "merchant-trade-btn";
  btn.textContent = "Trade";
  btn.setAttribute("aria-label", `Trade with ${npc.name}`);
  btn.onclick = () => {
    panelDismisser.dismiss();
    if (!isShopOpen(sim.tick + sim.dayOffset)) {
      toast(SHOP_CLOSED_TEXT);
      return;
    }
    closeCompetingModals();
    townUi.enter(town, Role.Shop);
  };
  $("panel-choices").append(btn);
}

/** Gold, XP and items actually paid by an advance, for the completion toast. */
function questRewardSummary(results: readonly AdvanceStepResult[]): string {
  let gold = 0;
  let xp = 0;
  const items: string[] = [];
  for (const res of results) {
    const rew = res.advanced ? res.grantedReward : null;
    if (!rew) continue;
    gold += rew.gold;
    xp += rew.xp;
    if (rew.item) items.push(jsonUnique(rew.item)?.def.name ?? rew.item);
  }
  const parts: string[] = [];
  if (gold > 0) parts.push(`+${gold} gold`);
  if (xp > 0) parts.push(`+${xp} XP`);
  for (const item of items) parts.push(item);
  return parts.join(", ");
}

/** One quest telemetry line for the explicit Accept / Complete / choice clicks. */
function emitQuestTalkEvent(
  kind: "quest_offer" | "quest_accept" | "quest_step" | "quest_complete",
  npcId: string,
  questId: string,
  title: string,
  detail: string = title,
): void {
  if (!telemetry.enabled) return;
  telemetry.event(kind, {
    npc: npcId,
    quest: questId,
    detail,
    zone: sim.towns[0]?.def.name ?? loadedMission?.doc.name,
    x: sim.x[0] / FP,
    y: sim.y[0] / FP,
  });
}

function showQuestTalk(
  npcId: string,
  name: string,
  talk: QuestTalkView,
  merchant?: { town: number; npc: NpcDef },
): void {
  const zone = sim.towns[0]?.def.name ?? loadedMission?.doc.name;
  if (telemetry.enabled) {
    if (talk.kind === "offer") {
      // An offer is only a preview now; `quest_accept` is emitted when Accept is clicked.
      telemetry.event("quest_offer", {
        npc: npcId,
        quest: talk.questId,
        detail: talk.title,
        zone,
        x: sim.x[0] / FP,
        y: sim.y[0] / FP,
      });
    } else {
      for (const line of questTalkEvents({
        npc: npcId,
        quest: talk.questId,
        title: talk.title,
        offer: false,
        options: talk.options?.length ?? 0,
        completed: steppedQuests.isCompleted(talk.questId),
        x: sim.x[0] / FP,
        y: sim.y[0] / FP,
        zone,
      }))
        telemetry.event(line.kind, line.fields);
    }
  }
  let gold = 0;
  let xp = 0;
  for (const r of talk.rewards) {
    gold += r.gold ?? 0;
    xp += r.xp ?? 0;
  }
  const items = talk.rewards.flatMap((r) =>
    r.item && jsonUnique(r.item) ? [r.item] : [],
  );
  const due = gold > 0 || xp > 0 || items.length > 0;
  // The preview only describes the reward; the adapter's advance grants it through
  // onAdvance → grantSteppedQuestRewards, so it is paid exactly once.
  const names = items.map((id) => `, ${jsonUnique(id)!.def.name}`).join("");
  const paid = due ? `\n\nReward: ${gold} gold, ${xp} XP${names}` : "";
  // CB8: giver's authored accept/complete lines (side-quests*.json) are shown
  // with the talk text and voiced; otherwise the displayed text itself resolves.
  const def = steppedQuests.getState().defs[talk.questId];
  const extraLine =
    talk.kind === "offer"
      ? def?.accept_line
      : talk.kind === "turnin" && talk.final
        ? def?.complete_line
        : undefined;
  const shownText = extraLine ? `${talk.text}\n\n${extraLine}` : talk.text;
  openPanel(name, `${talk.title}\n\n${shownText}${paid}`);
  // CB8/Kokoro: voice the briefing/summary first, then the giver's accept/complete line.
  const clips = [
    resolveDialogueVoiceClip(name, talk.text),
    extraLine ? resolveDialogueVoiceClip(name, extraLine) : null,
  ].filter((c, i, a): c is string => Boolean(c) && a.indexOf(c) === i);
  if (clips.length) playDialogueVoice(clips[0], clips.slice(1));
  const addButton = (label: string, testid: string, run: () => void): void => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tv-btn";
    btn.dataset.testid = testid;
    btn.textContent = label;
    btn.onclick = run;
    $("panel-choices").append(btn);
  };
  /** Show the next conversation view, or close the panel and toast the outcome. */
  const settle = (
    next: QuestTalkView | null,
    done: boolean,
    reward: string,
  ): void => {
    if (next) {
      showQuestTalk(npcId, name, next, merchant);
      return;
    }
    panelDismisser.dismiss();
    if (done) toast(`📜 Quest complete: ${talk.title}${reward ? ` — ${reward}` : ""}`);
    else toast(`Quest updated: ${talk.title}`);
    refreshMarks();
  };
  if (talk.kind === "offer") {
    addButton("Accept", "quest-accept", () => {
      const res = steppedQuests.acceptOffer(talk.questId, npcId);
      if (!res?.advanced) return;
      emitQuestTalkEvent("quest_accept", npcId, talk.questId, talk.title);
      const next = steppedQuests.previewTalk(npcId, npcName);
      // A quest that opens with a choice at the giver (sq65) shows those options at once.
      if (next && (next.kind === "choice" || next.kind === "turnin")) {
        showQuestTalk(npcId, name, next, merchant);
        return;
      }
      panelDismisser.dismiss();
      toast(
        `📜 Quest accepted: ${talk.title}${next?.text ? ` — ${next.text}` : ""}`,
      );
      refreshMarks();
    });
    addButton("Decline", "quest-decline", () => {
      steppedQuests.declineOffer(talk.questId, npcId);
      panelDismisser.dismiss();
    });
  } else if (talk.kind === "turnin") {
    addButton(talk.final ? "Complete" : "Continue", "quest-complete", () => {
      const results = steppedQuests.completeTalk(talk.questId, npcId);
      if (results.length === 0) return;
      const done = steppedQuests.isCompleted(talk.questId);
      emitQuestTalkEvent(
        done ? "quest_complete" : "quest_step",
        npcId,
        talk.questId,
        talk.title,
        talk.final ? "Complete" : "Continue",
      );
      settle(
        steppedQuests.previewTalk(npcId, npcName),
        done,
        questRewardSummary(results),
      );
    });
  } else if (talk.kind === "choice") {
    (talk.options ?? []).forEach((label, i) => {
      addButton(label, `quest-choice-${i}`, () => {
        const res = steppedQuests.chooseStep(talk.questId, npcId, i);
        if (!res) return;
        const done = steppedQuests.isCompleted(talk.questId);
        emitQuestTalkEvent(
          done ? "quest_complete" : "quest_step",
          npcId,
          talk.questId,
          talk.title,
          label,
        );
        settle(
          steppedQuests.previewTalk(npcId, npcName),
          done,
          questRewardSummary([res]),
        );
      });
    });
  } else if (talk.kind === "escort_reset") {
    addButton("Pick up again", "quest-rearm", () => {
      steppedQuests.rearmEscort(talk.questId);
      const next = steppedQuests.previewTalk(npcId, npcName);
      if (next) showQuestTalk(npcId, name, next, merchant);
      else panelDismisser.dismiss();
      refreshMarks();
    });
  }
  if (merchant) appendMerchantTradeButton(merchant.town, merchant.npc);
  refreshMarks();
}

/** Try to go in or talk now; true when the screen opened or the line was shown. */
function arrive(town: number, role: number, npc: number): boolean {
  const t = sim.towns[town];
  if (npc >= 0) {
    const n = t.def.npcs![npc];
    const pos = getTownDefNpcLiveTileCenter(town, t, npc, map, renderer.getAmbientTimeSec(), sim.dayOffset);
    if (!heroNear(pos.x, pos.y, TALK_REACH)) return false;
    if (telemetry.enabled) {
      telemetry.event("talk", {
        npc: n.id,
        zone: sim.towns[town]?.def.name,
        detail: n.name,
        x: n.x + 0.5,
        y: n.y + 0.5,
      });
    }
    $("toast").hidden = true;
    const quest = n.id ? steppedQuests.previewTalk(n.id, npcName) : null;
    if (quest) {
      showQuestTalk(n.id!, n.name, quest, { town, npc: n });
      return true;
    }
    const npcText = loadedMission?.doc.text[n.text] ?? "";
    openPanel(n.name, npcText);
    appendMerchantTradeButton(town, n);
    const npcClip = resolveDialogueVoiceClip(
      n.name,
      npcText,
      loadedMission?.doc.name ?? "",
      n.text,
    );
    if (npcClip) {
      setDialogueDucking(true);
      playDialogueVoice(npcClip);
    }
    return true;
  }
  const c = t.centre[role]!;
  if (!heroNear(c[0], c[1], 4.5)) return false;
  $("toast").hidden = true;
  // Night hours (claim 3): tapping the shop refuses with the closed line, no shop panel.
  if (role === Role.Shop && !isShopOpen(sim.tick + sim.dayOffset)) {
    toast(SHOP_CLOSED_TEXT);
    return true;
  }
  closeCompetingModals();
  return townUi.enter(town, role);
}

/**
 * A tap on the map: true when it hit a town building or a person (then the hero walks there).
 * `npcOnly` limits the hit test to people, so a click that also lands on a selectable ally
 * still starts the conversation with the quest giver standing there.
 */
function townTap(sx: number, sy: number, npcOnly = false): boolean {
  if (!heroPresent || sim.towns.length === 0 || outcome) return false;
  const [tx, ty] = renderer.toTile(sx, sy);
  for (const [ti, t] of sim.towns.entries()) {
    const tSec = renderer.getAmbientTimeSec();
    const npc = (t.def.npcs ?? []).findIndex((_, ni) => {
      const pos = getTownDefNpcLiveTileCenter(ti, t, ni, map, tSec, sim.dayOffset);
      return Math.abs(tx - pos.x) <= 0.8 && Math.abs(ty - (pos.y - 0.2)) <= 1;
    });
    const role =
      npc >= 0 || npcOnly
        ? -1
        : t.centre.findIndex(
            (c) =>
              c !== null &&
              tx >= c[0] - 1 &&
              tx < c[0] + 1 &&
              ty >= c[1] - 1.6 &&
              ty < c[1] + 1,
          );
    if (npc < 0 && role < 0) continue;
    if (arrive(ti, role, npc)) return true;
    if (!alive(0)) return true;
    const npcPos = npc >= 0 ? getTownDefNpcLiveTileCenter(ti, t, npc, map, tSec, sim.dayOffset) : null;
    const [gx, gy] = npcPos ? [npcPos.x, npcPos.y + 1] : [t.door[role]![0] + 0.5, t.door[role]![1] + 0.5];
    queue({ type: "move", ids: [0], x: gx, y: gy });
    visit = { town: ti, role, npc, until: sim.tick + 40 * TICKS_PER_SECOND };
    toast(
      `${S.town.walking} ${npc >= 0 ? t.def.npcs![npc].name : S.town.roles[role].toLowerCase()}`,
    );
    return true;
  }
  return false;
}

function checkVisit(): void {
  if (pendingSmashProp) {
    if (pendingSmashProp.destroyed) {
      pendingSmashProp = null;
    } else if (alive(0)) {
      if (heroNear(pendingSmashProp.x + 0.5, pendingSmashProp.y + 0.5, 2.0)) {
        queue({
          type: "smash_prop",
          x: pendingSmashProp.x,
          y: pendingSmashProp.y,
        });
        pendingSmashProp = null;
      }
    }
  }
  if (!visit || townUi.open) return;
  if (sim.tick > visit.until || !alive(0)) visit = null;
  else if (arrive(visit.town, visit.role, visit.npc)) visit = null;
}

// --- saves: slots sheet, autosave, continue on start ---
const saveUi = new SaveUi({
  capture: (): SaveState | null => {
    if (!loadedMission || !heroPresent || sim.hero === null || outcome)
      return null;
    return {
      doc: loadedMission.doc,
      seed: missionSeed,
      node: campaign ? (campaignId ?? undefined) : undefined,
      campaign: campaign && crec ? structuredClone(crec) : undefined,
      snap: sim.snapshot(),
      ai: missionAi?.snapshot() ?? [],
      aix: missionAi?.snapshotExtra(),
      steppedQuests: steppedQuests.save(),
      clearedZones: [...announcedZones],
      reputation: townUi.getReputation(),
      ui: {
        cam: [renderer.camX, renderer.camY, renderer.zoom],
        groups: Array.from({ length: GROUP_COUNT + 1 }, (_, n) => [
          ...groups.get(n),
        ]),
        slots: [...slots],
        selected: [...selected],
      },
    };
  },
  label: () =>
    `${loadedMission?.doc.name ?? S.title}, ${sim.hero ? S.hero.classNames[sim.hero.cls] : ""}, ${Math.floor(sim.tick / TICKS_PER_SECOND / 60)} min`,
  characterId: () => activeChar?.id ?? null,
  onSaved: (state: SaveState) => {
    const hero = state.snap.hero;
    if (!activeChar || !hero) return;
    const lvl = hero.level;
    if (typeof lvl === "number" && Number.isFinite(lvl) && lvl >= 1) activeChar.level = Math.floor(lvl);
    return refreshCharacterLevel(activeChar.id, hero);
  },
  toast,
  onOpen: () => {
    if (!bookEl.hidden) closeBook();
    if (heroUi.isOpen) heroUi.close();
    if (pauseMenu && pauseMenu.isOpen) pauseMenu.close();
    townUi.close();
  },
  standalone:
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true,
  ios:
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
});

const virtualStick = new VirtualStick();

// One confirmation gate for every Save & Exit path (HUD, pause menu, mobile).
const saveExitDialog = new ConfirmDialog();
const requestSaveAndExit = createSaveExitConfirmer(
  saveExitDialog,
  () => void saveAndExit(),
  {
    message: S.save.confirmExit,
    confirm: S.save.saveExit,
    cancel: S.save.cancel,
  },
);

pauseMenu = new PauseMenu({
  resume: () => {
    userPause = false;
    pausedToast = false;
    $("btn-pause").classList.remove("on");
    pauseMenu.close();
  },
  isPaused: () => userPause,
  saveAndExit: () => {
    requestSaveAndExit(() => pauseMenu.close());
  },
  openSaves: () => {
    pauseMenu.close();
    void saveUi.show();
  },
  exitToMain: () => {
    pauseMenu.close();
    if (campaign && isTownNode) void toMap();
    else location.assign("./");
  },
  setQuality: (q: number) => setGraphicsMode(q <= 0 ? "low" : q === 1 ? "medium" : "high"),
  getQuality: () => adaptiveState.effectQuality,
  getGraphicsMode: () => graphicsMode,
  setGraphicsMode: (mode: GraphicsMode) => setGraphicsMode(mode),
  getGraphicsInfo: () => graphicsInfoText(),
  setWeather: (on: boolean) => {
    renderer.setWeatherEnabled(on);
    writePreference("weather", on);
  },
  isWeatherOn: () => renderer.isWeatherEnabled(),
  setAutoRecenter: (on: boolean) => {
    autoRecenter = on;
    try {
      localStorage.setItem("thornvael.autoRecenter", String(on));
    } catch {}
  },
  getAutoRecenter: () => autoRecenter,
  heroKnownSpells: () => (sid: number) =>
    sim.hero
      ? heroKnowsSpell(sim.hero, sid)
      : maskHas(sim.cb.known[0], sim.cb.knownHi, 0, sid),
  openSpellbook: () => {
    pauseMenu.close();
    openBook(-1);
  },
  openInventory: () => {
    pauseMenu.close();
    heroUi.open("pack");
  },
  openStats: () => {
    pauseMenu.close();
    heroUi.open("hero");
  },
  openQuests: () => {
    pauseMenu.close();
    if (missionUi) missionUi.briefing(() => {}, "review");
    else toggleQuestLog();
  },
  // Phone sheet: the bar keeps only Gold/Foes, Quests, Save & Exit and ☰, so the
  // actions that used to live there are reachable from this same pause sheet.
  extraItems: () => {
    if (!document.body.classList.contains("hud-compact")) return [];
    const close = (): void => {
      userPause = false;
      pausedToast = false;
      $("btn-pause").classList.remove("on");
      pauseMenu.close();
    };
    const items: Array<{
      icon: string;
      title: string;
      subtitle: string;
      action: () => void;
    }> = [];
    const missions = document.getElementById("btn-missions");
    if (missions && !missions.hidden) {
      items.push({
        icon: "🗺",
        title: missions.textContent?.trim() || "Missions",
        subtitle: "Campaign map, waypoints & mission select",
        action: () => {
          close();
          missions.click();
        },
      });
    }
    const controls = document.getElementById("btn-controls");
    if (controls) {
      items.push({
        icon: "🖱",
        title: "Controls: WASD / Mouse",
        subtitle: "Switch movement & cursor mode",
        action: () => {
          close();
          controls.click();
        },
      });
    }
    const install = document.getElementById("btn-install") as HTMLButtonElement | null;
    if (install && !install.hidden) {
      items.push({
        icon: "⬇",
        title: "Install App",
        subtitle: "Add Thornvael to your home screen",
        action: () => {
          close();
          install.click();
        },
      });
    }
    const credits = document.getElementById("btn-credits");
    if (credits) {
      items.push({
        icon: "📜",
        title: "Credits",
        subtitle: "The company behind Thornvael",
        action: () => {
          close();
          credits.click();
        },
      });
    }
    return items;
  },
  toggleMusic: () => {
    unlock();
    musicOn = !musicOn;
    writePreference("music", musicOn);
    setMusic(musicOn, musicMode);
    $("btn-music").textContent = musicOn ? S.musicOn : S.musicOff;
    toggle("btn-music", musicOn);
  },
  isMusicOn: () => musicOn,
  toggleSfx: () => {
    unlock();
    sfxOn = !sfxOn;
    writePreference("sound", sfxOn);
    setSfx(sfxOn);
    toggle("btn-sound", !sfxOn);
  },
  isSfxOn: () => sfxOn,
  openSkillAssignment: () => skillAssignmentModal?.open(),
  isVirtualStickOn: () => virtualStick.isEnabled(),
  setVirtualStick: (on: boolean) => virtualStick.setEnabled(on),
});

let skillAssignmentModal!: SkillAssignmentModal;
let d2rActionBarUi!: D2RActionBarUi;

function castSpellById(sid: number): void {
  if (outcome || hidden) return;
  const who = casters(sid);
  if (who.length === 0) {
    toast(selectedIds().length === 0 ? S.selectFirst : S.noKnown);
    return;
  }
  const sp = SPELLS[sid];
  if (sp.tk === Tk.Self) {
    queue({ type: "order", order: "cast", ids: who, spell: sid });
    blip();
  } else if (sp.tk === Tk.Ally) {
    let targetAlly = who[0];
    let lowestHpRatio = 1.0;
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0 && alive(i)) {
        const ratio = sim.cb.hp[i] / sim.cb.hpMax[i];
        if (ratio < lowestHpRatio) {
          lowestHpRatio = ratio;
          targetAlly = i;
        }
      }
    }
    queue({
      type: "order",
      order: "cast",
      ids: who,
      spell: sid,
      target: targetAlly,
    });
    blip();
  } else {
    const leadCaster = who[0];
    const cx = px(sim, leadCaster);
    const cy = py(sim, leadCaster);
    let nearestEnemy = -1;
    let minDistSq = Infinity;
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] !== 0 && alive(i) && !sim.hidden[i]) {
        const ex = px(sim, i);
        const ey = py(sim, i);
        const dsq = (ex - cx) * (ex - cx) + (ey - cy) * (ey - cy);
        if (dsq < minDistSq && dsq <= 16 * 16) {
          minDistSq = dsq;
          nearestEnemy = i;
        }
      }
    }
    if (nearestEnemy >= 0) {
      const tx = px(sim, nearestEnemy);
      const ty = py(sim, nearestEnemy);
      queue({
        type: "order",
        order: "cast",
        ids: who,
        spell: sid,
        target: sp.tk === Tk.Ground ? undefined : nearestEnemy,
        x: tx,
        y: ty,
      });
      blip();
    } else if (sp.tk === Tk.Ground) {
      const angle = (sim.dir[leadCaster] * Math.PI) / 8;
      const tx = Math.max(0.5, Math.min(map.w - 1.5, cx + Math.cos(angle) * 4));
      const ty = Math.max(0.5, Math.min(map.h - 1.5, cy + Math.sin(angle) * 4));
      queue({
        type: "order",
        order: "cast",
        ids: who,
        spell: sid,
        x: tx,
        y: ty,
      });
      blip();
    } else {
      toast(S.noTarget);
    }
  }
}

const gamepadController = new GamepadController({
  toast: (m) => toast(m),
  onCameraPan: (dx, dy) => {
    if (hidden || userPause) return;
    cameraFollow = false;
    cameraController.camX = renderer.camX;
    cameraController.camY = renderer.camY;
    cameraController.pan(dx * 12, dy * 12);
    renderer.camX = cameraController.camX;
    renderer.camY = cameraController.camY;
  },
  onExecuteSlot: (slotIdx, binding) => {
    if (outcome || hidden) return;
    if (binding.type === "action") {
      switch (binding.action) {
        case "attack": {
          const ids =
            selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
          if (ids.length === 0) return;
          const leadId = ids.includes(0) ? 0 : ids[0];
          const lx = px(sim, leadId);
          const ly = py(sim, leadId);

          // Check if there is dropped loot within 4.0 tiles from hero (Controller A / Cross / Slot 0 loot pickup)
          const nearbyLootCode = nearestLoot(
            sim,
            Math.round(lx * FP),
            Math.round(ly * FP),
            4.0 * FP,
          );
          if (nearbyLootCode >= 0) {
            orderPickupLoot(nearbyLootCode);
            playPickupRustle();
            break;
          }

          let nearestEnemy = -1;
          let minDistSq = Infinity;
          for (let i = 0; i < sim.count; i++) {
            if (sim.team[i] !== 0 && alive(i) && !sim.hidden[i]) {
              const ex = px(sim, i);
              const ey = py(sim, i);
              const dsq = (ex - lx) * (ex - lx) + (ey - ly) * (ey - ly);
              if (dsq < minDistSq && dsq <= 16 * 16) {
                minDistSq = dsq;
                nearestEnemy = i;
              }
            }
          }
          if (nearestEnemy >= 0) {
            queue({
              type: "order",
              order: "attack",
              ids,
              target: nearestEnemy,
            });
            const spos = renderer.unitScreen(nearestEnemy);
            if (spos) notePing(spos[0], spos[1]);
          } else {
            const [sx, sy] = gamepadController.getMovementVector();
            let moveDx = sx;
            let moveDy = sy;
            if (moveDx === 0 && moveDy === 0) {
              const angle = (sim.dir[leadId] * Math.PI) / 8;
              moveDx = Math.cos(angle);
              moveDy = Math.sin(angle);
            }
            const tx = Math.max(0.5, Math.min(map.w - 1.5, lx + moveDx * 3));
            const ty = Math.max(0.5, Math.min(map.h - 1.5, ly + moveDy * 3));
            queue({ type: "move", ids, x: tx, y: ty });
          }
          break;
        }
        case "move": {
          const ids =
            selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
          if (ids.length === 0) return;
          const leadId = ids.includes(0) ? 0 : ids[0];
          const lx = px(sim, leadId);
          const ly = py(sim, leadId);
          const [sx, sy] = gamepadController.getMovementVector();
          let moveDx = sx;
          let moveDy = sy;
          if (moveDx === 0 && moveDy === 0) {
            const angle = (sim.dir[leadId] * Math.PI) / 8;
            moveDx = Math.cos(angle);
            moveDy = Math.sin(angle);
          }
          const tx = Math.max(0.5, Math.min(map.w - 1.5, lx + moveDx * 3));
          const ty = Math.max(0.5, Math.min(map.h - 1.5, ly + moveDy * 3));
          queue({ type: "move", ids, x: tx, y: ty });
          break;
        }
        case "hold": {
          const ids =
            selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
          if (ids.length > 0) {
            queue({ type: "order", order: "hold", ids });
            blip();
          }
          break;
        }
        case "town_portal":
          castTownPortal();
          break;
        case "loot": {
          const ids =
            selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
          if (ids.length > 0) {
            const leadId = ids.includes(0) ? 0 : ids[0];
            const lx = px(sim, leadId);
            const ly = py(sim, leadId);
            const nearbyLootCode = nearestLoot(
              sim,
              Math.round(lx * FP),
              Math.round(ly * FP),
              4.0 * FP,
            );
            if (nearbyLootCode >= 0) {
              orderPickupLoot(nearbyLootCode);
              playPickupRustle();
              break;
            }
          }
          lootOverlay.toggleLootMode(mods.alt, toast);
          break;
        }
      }
    } else if (binding.type === "skill") {
      const skills = getHeroSkills();
      const idx = skills.indexOf(binding.skillId as HeroSkillId);
      if (idx >= 0) {
        triggerHeroSkill(idx);
      }
    } else if (binding.type === "spell") {
      castSpellById(binding.spellId);
    }
  },
  onDrinkPotion: (slot) => drinkBelt(slot),
  onToggleLootHighlight: () => {
    const ids = selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
    if (ids.length > 0) {
      const leadId = ids.includes(0) ? 0 : ids[0];
      const lx = px(sim, leadId);
      const ly = py(sim, leadId);
      const nearbyLootCode = nearestLoot(
        sim,
        Math.round(lx * FP),
        Math.round(ly * FP),
        4.0 * FP,
      );
      if (nearbyLootCode >= 0) {
        orderPickupLoot(nearbyLootCode);
        playPickupRustle();
        return;
      }
    }
    lootOverlay.toggleLootMode(mods.alt, toast);
  },
  onToggleInventory: () => heroUi.toggleInventory(),
  onToggleQuestJournal: () => {
    if (missionUi) missionUi.toggleObjectives();
    else toggleQuestLog();
  },
  onTogglePauseMenu: () => togglePauseMenu(),
  onOpenSkillAssignment: () => skillAssignmentModal?.open(),
  onSelectHero: () => {
    selected.clear();
    if (alive(0)) {
      selected.add(0);
      cameraFollow = true;
      renderer.centerOn(px(sim, 0), py(sim, 0));
      play("select_hero", 5);
      const line = heroBark("select");
      if (line) toast(`"${line}"`);
    }
  },
  onL2StateChange: (held) => {
    d2rActionBarUi?.setSecondary(held);
  },
  getKnownSpells: () => {
    const mask = sim.hero?.known ?? (sim.cb.known[0] || 0);
    const res: number[] = [];
    for (let i = 0; i < SPELLS.length; i++) {
      if ((mask >>> i) & 1) res.push(i);
    }
    return res.length > 0 ? res : [0, 1, 4, 7, 8, 9, 11, 15, 17, 19];
  },
  getHeroSkills: () => {
    const skillIds = getHeroSkills();
    return skillIds.map((id) => ({
      id,
      name: SKILL_ICONS[id]?.name || id,
      icon: SKILL_ICONS[id]?.icon || "⚔",
    }));
  },
});

skillAssignmentModal = new SkillAssignmentModal(gamepadController, {
  toast: (m) => toast(m),
  getKnownSpells: () => {
    const mask = sim.hero?.known ?? (sim.cb.known[0] || 0);
    const res: number[] = [];
    for (let i = 0; i < SPELLS.length; i++) {
      if ((mask >>> i) & 1) res.push(i);
    }
    return res.length > 0 ? res : [0, 1, 4, 7, 8, 9, 11, 15, 17, 19];
  },
  getHeroSkills: () => {
    const skillIds = getHeroSkills();
    return skillIds.map((id) => ({
      id,
      name: SKILL_ICONS[id]?.name || id,
      icon: SKILL_ICONS[id]?.icon || "⚔",
    }));
  },
  onExecuteSlot: () => {},
  onDrinkPotion: () => {},
  onToggleLootHighlight: () => {},
  onToggleInventory: () => {},
  onToggleQuestJournal: () => {},
  onTogglePauseMenu: () => {},
});

d2rActionBarUi = new D2RActionBarUi(gamepadController, (slotIdx) => {
  skillAssignmentModal.open(slotIdx);
});
let lastAutosave = 0;
let autosaveSuppressed = false;
function autosave(): void {
  if (
    autosaveSuppressed ||
    townUi.open ||
    heroUi.creating ||
    sim.tick === lastAutosave
  )
    return;
  lastAutosave = sim.tick;
  if (telemetry.enabled) telemetry.event("save", { detail: "autosave" });
  void saveUi.autosave().then((ok) => {
    if (ok) triggerTutorial("tutorial_complete");
  });
}
setInterval(() => {
  if (!hidden && !userPause && !saveUi.open && sim.tick - lastAutosave >= 15 * TICKS_PER_SECOND)
    autosave();
}, 3000);
function preloadKnownSpellAudio(): Promise<void> {
  const hero = sim.hero;
  if (!hero) return Promise.resolve();
  const cues: string[] = [];
  for (let s = 0; s < SPELL_CAST_SFX.length; s++) {
    if (heroKnowsSpell(hero, s) && SPELL_CAST_SFX[s])
      cues.push(SPELL_CAST_SFX[s]);
  }
  return cues.length > 0 ? preloadAudioCues(cues) : Promise.resolve();
}

window.addEventListener("pagehide", () => {
  autosave();
  unloadOnDemandAudio();
});
window.addEventListener("beforeunload", () => {
  unloadOnDemandAudio();
});

let fxTickConsumed = -1;
let fxIdxConsumed = 0;

/** Toast text and refresh for the hero events of this frame (bags picked up, gear worn, spells learned, refusals, skills). */
function heroEvents(startIdx: number): void {
  if (!heroPresent) return;
  let touched = false;
  for (let idx = startIdx; idx < sim.cb.fx.length; idx++) {
    const e = sim.cb.fx[idx];
    if (e.type === 3) {
      // Gold picked up from a sack (or vacuumed in) — `v` is the amount.
      dropLog.pushGold(e.v);
    } else if (e.type === 14) {
      const d = getItemDef(e.v);
      if (!d) continue;
      const verbs = [
        S.hero.picked,
        S.hero.equipped,
        S.hero.used,
        S.hero.learned,
        S.hero.dropped,
        S.hero.unequipped,
      ];
      if (e.el === 0) {
        // RB-04 takes over the pickup line; the centre toast would repeat it.
        dropLog.pushItem(d.name, itemRarity(d), itemUseAt(d));
        if (!dropLog.enabled) toast(`${verbs[e.el]}: ${d.name}`);
      } else {
        toast(
          `${verbs[e.el]}: ${e.el === 3 && d.spell >= 0 ? SPELLS[d.spell].name : d.name}`,
        );
      }
      if (telemetry.enabled && (e.el === 0 || e.el === 1)) {
        telemetry.event(e.el === 0 ? "loot" : "equip", {
          value: e.v,
          detail: `${d.name} · ${d.rarity}`,
          zone: loadedMission?.doc.name,
          x: sim.x[0] / FP,
          y: sim.y[0] / FP,
        });
      }
      if (e.el === 0 && d.rarity !== "normal" && d.rarity !== "magic") {
        const rb = heroBark("loot_rare", 8000);
        if (rb) setTimeout(() => toast(`"${rb}"`), 1200);
      }
      if (e.el === 0 && tips.once("firstLoot"))
        setTimeout(() => toast(S.firstTips.firstLoot), 2200);
      else if (e.el === 3) {
        preloadKnownSpellAudio();
        if (tips.once("firstSpell"))
          setTimeout(() => toast(S.firstTips.firstSpell), 2200);
      }
      touched = true;
    } else if (e.type === 15) {
      if (e.v === 4 || e.v === 5) {
        try {
          playInventoryFull();
        } catch {}
      }
      toast(WHY_TEXT[e.v]);
    } else if (e.type === Tfx.Paid) {
      toast(`${S.town.paid} ${e.v}`);
      touched = true;
    } else if (e.type === Tfx.Failed) {
      toast(S.town.failed);
    } else if (e.type === Tfx.Rested) {
      toast(TAVERN_REST_TOAST);
      updateStats();
    } else if (e.type === Tfx.Hired) {
      toast(S.town.hiredToast);
      if (e.el === 0) achHired();
      if (e.el === 0) {
        const hl = mercHireLine(missionAct, e.v);
        if (hl) setTimeout(() => toast(hl), 1200);
        const mb = mercBark("hired", missionAct, e.v);
        if (mb) setTimeout(() => toast(`"${mb}"`), 3000);
      }
    } else if (e.type === 6) {
      if (
        e.el >= 2 &&
        e.el <= SKILL_MAX &&
        e.v >= 0 &&
        e.v < SKILL_NAMES.length
      ) {
        toast(`${S.hero.skillUp}: ${SKILL_NAMES[e.v]} ${e.el}`);
        touched = true;
      }
    } else if (e.type === 13) {
      const t = e.v;
      const fam = sim.cb.family[t] ?? "";
      const su = e.el === 1 ? getSuperUniqueForUnit(sim, t) : undefined;
      const trophyId = su?.id || fam;
      if (trophyId) {
        discoverBossTrophy(trophyId, "normal", {
          heroName: sim.hero?.name,
          heroLevel: sim.hero?.level,
          droppedBy: su?.name || fam,
        });
      }
    } else if (e.type === 16) {
      try {
        play("hit", 5);
      } catch {}
      if (e.v === PropKind.Barrel) {
        if (e.el > 0) {
          toast(`💰 Smashed Barrel: Found ${e.el} gold!`);
          try {
            play("pickup_gold", 5);
          } catch {}
        } else if (Math.abs(e.el) - 1 === itemId("Iron Dagger")) {
          toast("🗡️ Smashed Barrel: Found equipment!");
        } else {
          toast("🏺 Smashed Barrel: Uncovered a Draught potion!");
        }
      } else if (e.v === PropKind.Urn) {
        if (e.el > 0) {
          toast(`💰 Shattered Ancient Urn: Found ${e.el} gold!`);
          try {
            play("pickup_gold", 5);
          } catch {}
        } else {
          toast("✨ Shattered Ancient Urn: Uncovered a Sacred Draught!");
        }
      } else if (e.v === PropKind.Sarcophagus) {
        toast(
          `⚰️ Opened Sarcophagus: Cleansed tomb and looted ${e.el} Gold & Relics!`,
        );
        try {
          play("pickup_gold", 5);
        } catch {}
      }
    } else if (e.type === 17) {
      const kind = ADVENTURE_OBJECT_KINDS[e.v];
      if (kind === "watermill" || kind === "windmill") {
        toast(`💰 Plundered mill stores: +${e.el} gold!`);
      } else if (kind === "magic_well" || kind === "fountain_of_youth") {
        toast("✨ The sacred well restored vitality and bestowed a Blessing!");
      } else if (kind === "creature_bank") {
        toast(`🏆 Monster den cleansed: looted +${e.el} gold and trophies!`);
      }
      try {
        play("pickup_gold", 5);
      } catch {}
    }
  }
  if (touched) {
    buildQuick();
    heroUi.refresh();
  }
}

// --- control groups ---
const groupButtons: HTMLButtonElement[] = [];
function refreshGroupButtons(): void {
  for (let n = 1; n <= GROUP_COUNT; n++) {
    const b = groupButtons[n - 1];
    const size = groups.get(n).filter(alive).length;
    b.replaceChildren(String(n));
    if (size > 0) {
      const small = document.createElement("small");
      small.textContent = String(size);
      b.append(small);
    }
    b.classList.toggle("has", size > 0);
  }
}
function centerOnGroup(ids: readonly number[]): void {
  if (ids.length === 0) return;
  let sx = 0;
  let sy = 0;
  for (const id of ids) {
    sx += sim.x[id];
    sy += sim.y[id];
  }
  cameraFollow = ids.includes(0);
  renderer.centerOn(sx / ids.length / FP, sy / ids.length / FP);
}
/** One entry for keys and buttons: save, add to, or recall a group. */
function groupKey(n: number, how: "set" | "add" | "recall"): void {
  if (how === "recall") {
    const ids = groups.get(n).filter(alive);
    if (ids.length === 0) return;
    if (groups.press(n, performance.now()) === "center") centerOnGroup(ids);
    else if (addMode) for (const id of ids) selected.add(id);
    else {
      selected.clear();
      for (const id of ids) selected.add(id);
    }
    return;
  }
  if (selected.size === 0) {
    toast(S.groupEmpty);
    return;
  }
  if (how === "set") groups.set(n, selected);
  else groups.add(n, selected);
  refreshGroupButtons();
  toast(how === "set" ? S.groupSet : S.groupAdded);
  triggerTutorial("group_assigned");
}
for (let n = 1; n <= GROUP_COUNT; n++) {
  const b = document.createElement("button");
  b.setAttribute("aria-label", `Group ${n}`);
  // On a phone: Set + number saves, Add + number adds to the group, a number alone recalls it.
  b.onclick = () => groupKey(n, setMode ? (addMode ? "add" : "set") : "recall");
  groupButtons.push(b);
  $("groups").append(b);
}
refreshGroupButtons();
function toggle(id: string, on: boolean): void {
  const node = document.getElementById(id);
  if (!node) return;
  node.classList.toggle("on", on);
  node.setAttribute("aria-pressed", String(on));
}
function syncBoxAddUi(): void {
  toggle("btn-box", boxMode);
  toggle("btn-hud-box", boxMode);
  toggle("btn-add", addMode);
  toggle("btn-hud-add", addMode);
}
syncBoxAddUi();
$("btn-box").onclick = () => {
  boxMode = !boxMode;
  syncBoxAddUi();
};
$("btn-add").onclick = () => {
  addMode = !addMode;
  syncBoxAddUi();
};
const hudBoxBtn = document.getElementById("btn-hud-box");
if (hudBoxBtn)
  hudBoxBtn.onclick = () => {
    boxMode = !boxMode;
    syncBoxAddUi();
  };
const hudAddBtn = document.getElementById("btn-hud-add");
if (hudAddBtn)
  hudAddBtn.onclick = () => {
    addMode = !addMode;
    syncBoxAddUi();
  };
$("btn-set").onclick = () => toggle("btn-set", (setMode = !setMode));
$("btn-all").onclick = selectAll;
$("btn-pause").onclick = () => {
  if (pauseMenu && pauseMenu.isOpen) {
    pauseMenu.close();
    userPause = false;
    $("btn-pause").classList.remove("on");
  } else if (userPause) {
    togglePause();
  } else {
    userPause = true;
    $("btn-pause").classList.add("on");
    pauseMenu.open();
  }
};
$("btn-speed").onclick = cycleSpeed;
$("btn-speed").textContent = S.speed[0];
$("btn-loose").onclick = toggleLoose;
$("btn-force").onclick = cycleForce;
$("btn-quality").onclick = () => setGraphicsMode(nextGraphicsMode(graphicsMode));
for (const id of [
  "btn-loose",
  "btn-force",
  "btn-quality",
  "btn-box",
  "btn-add",
  "btn-set",
  "btn-all",
  "btn-pause",
  "btn-speed",
]) {
  const tip = S.tips[id as keyof typeof S.tips];
  if (tip) tipOn($(id), tip);
}

// --- minimap: tap or drag to move the camera ---
const miniCanvas = $("minimap") as HTMLCanvasElement;
const minimap = new Minimap(miniCanvas, map);
const automap = new AutomapOverlay();
let miniDown = false;
const miniJump = (e: PointerEvent): void => {
  const [tx, ty] = minimap.tileAt(e.clientX, e.clientY);
  cameraFollow = false;
  renderer.centerOn(tx, ty);
};
miniCanvas.addEventListener("pointerdown", (e) => {
  unlock();
  miniDown = true;
  try {
    miniCanvas.setPointerCapture(e.pointerId);
  } catch {
    // synthetic pointer ids (tests) cannot be captured
  }
  miniJump(e);
});
miniCanvas.addEventListener("pointermove", (e) => miniDown && miniJump(e));
miniCanvas.addEventListener("pointerup", () => (miniDown = false));
miniCanvas.addEventListener("pointercancel", () => (miniDown = false));
miniCanvas.addEventListener("dblclick", (e) => {
  e.preventDefault();
  e.stopPropagation();
  toggleMinimap();
});
const btnMinimapToggle = document.getElementById("btn-minimap-toggle");
if (btnMinimapToggle) {
  tipOn(btnMinimapToggle, "Enlarge Minimap [M]");
  btnMinimapToggle.onclick = (e) => {
    e.stopPropagation();
    toggleMinimap();
  };
}
let sfxOn = preferences.sound;
setSfx(sfxOn);
setAmbience(sfxOn);
$("btn-sound").onclick = () => {
  unlock();
  sfxOn = !sfxOn;
  writePreference("sound", sfxOn);
  setSfx(sfxOn);
  setAmbience(sfxOn);
  $("btn-sound").textContent = sfxOn ? S.sfxOn : S.sfxOff;
  toggle("btn-sound", !sfxOn);
  if (sfxOn) blip();
};
let musicOn = preferences.music;
let musicMode: MusicMode = isTownNode ? "town" : "explore";
// Q31: skirmish arenas get their biome tracks (setSkirmishMusic was exported but never called);
// the adaptive explore/battle switching below must not override the skirmish track.
const isSkirmishMission = loadedMission ? SKIRMISH_MAP_NAMES.has(loadedMission.doc.name) : false;
const skirmishBiomeKey =
  loadedMission?.doc.regions?.find((r) => r.biome)?.biome ?? currentBiomeKey;
const musicDir = new MusicDirector();
// Restore intent, but start audio only inside a real player gesture (mobile autoplay).
const startPreferredMusic = (): void => {
  unlock();
  if (musicOn) {
    if (isSkirmishMission) setSkirmishMusic(skirmishBiomeKey);
    else setMusic(true, musicMode);
  }
  setTimeout(() => {
    if (isAudioRunning() && (!musicOn || isMusicPlaying())) {
      window.removeEventListener("pointerdown", startPreferredMusic, true);
      window.removeEventListener("click", startPreferredMusic, true);
      window.removeEventListener("keydown", startPreferredMusic, true);
    }
  }, 200);
};
window.addEventListener("pointerdown", startPreferredMusic, {
  capture: true,
  passive: true,
});
window.addEventListener("click", startPreferredMusic, {
  capture: true,
  passive: true,
});
window.addEventListener("keydown", startPreferredMusic, {
  capture: true,
  passive: true,
});
$("btn-music").onclick = () => {
  unlock();
  musicOn = !musicOn;
  writePreference("music", musicOn);
  if (musicOn && isSkirmishMission) setSkirmishMusic(skirmishBiomeKey);
  else setMusic(musicOn, musicMode);
  $("btn-music").textContent = musicOn ? S.musicOn : S.musicOff;
  toggle("btn-music", musicOn);
};

/** Sound effects for this frame's combat events, panned and faded by where they happen on screen. */
function playFx(): void {
  if (fxTickConsumed !== sim.tick || fxIdxConsumed > sim.cb.fx.length) {
    fxTickConsumed = sim.tick;
    fxIdxConsumed = 0;
  }
  const startIdx = fxIdxConsumed;
  if (startIdx >= sim.cb.fx.length) return;
  fxIdxConsumed = sim.cb.fx.length;
  heroEvents(startIdx);
  const w = renderer.viewW;
  const h = renderer.viewH;
  for (let idx = startIdx; idx < fxIdxConsumed; idx++) {
    const e = sim.cb.fx[idx];
    if (e.type === 7 && e.el === 5) {
      renderer.centerOn(e.x / FP, e.y / FP);
      showDeathReviveModal(
        sim.hero?.lastKiller || "Unknown Foe",
        sim.hero?.deaths ?? 1,
      );
    }
    let ctx: CueContext | undefined;
    if (e.type === 0 && e.el === 0) {
      let weapon = "sword";
      if (heroPresent && sim.hero) {
        const wepId = sim.hero.eq[Slot.Weapon];
        if (wepId >= 0) {
          const d = getItemDef(wepId);
          if (d) weapon = classifyWeapon(d.name);
        }
      }
      fxCueCtx.weapon = weapon;
      ctx = fxCueCtx;
    }
    const c = cueFor(e, ctx);
    if (!c) continue;
    if (!sim.visible[Math.floor(e.y / FP) * map.w + Math.floor(e.x / FP)])
      continue;
    renderer.pointScreenInto(e.x, e.y, fxScreenOut);
    play(c.name, c.priority, { x: fxScreenOut[0], y: fxScreenOut[1], w, h });
  }
}
let lastStep = 0;
let stepFlip = false;
/** A few soft footsteps from walking units in view, a handful per second so a crowd does not turn into noise. */
function playSteps(now: number): void {
  if (now - lastStep < 380) return;
  lastStep = now;
  stepFlip = !stepFlip;
  const w = renderer.viewW;
  const h = renderer.viewH;
  let n = 0;
  for (let k = 0; k < sim.count && n < 3; k++) {
    const i = (k * 7 + sim.tick) % sim.count;
    if (!sim.moving[i] || !alive(i)) continue;
    const p = renderer.unitScreen(i);
    if (!p) continue;
    const tx = Math.floor(sim.x[i] / FP);
    const ty = Math.floor(sim.y[i] / FP);
    const terrain = map.terrain[ty * map.w + tx] ?? 0;
    const isBridge =
      terrain === 2 &&
      (map.blocked[ty * map.w + tx] ?? 0) === 0 &&
      (tx + ty) % 2 === 1;
    let surface: "water" | "stone" | "grass" | "mud" | "wood" = "grass";
    if (isBridge) {
      surface = "wood";
    } else if (terrain === 2) {
      surface = "water";
    } else if (terrain === 3) {
      surface = "stone";
    } else if (terrain === 4 || terrain === 1) {
      surface = "mud";
    } else {
      surface = "grass";
    }
    playSurfaceFootstep(surface, { x: p[0], y: p[1], w, h });
    n++;
  }
}
let lastMusicCheck = 0;
function updateMusic(now: number): void {
  if (now - lastMusicCheck < 500) return;
  lastMusicCheck = now;
  let seen = false;
  if (combatMode) {
    for (let i = 0; i < sim.count && !seen; i++) {
      if (
        sim.team[i] !== 0 &&
        alive(i) &&
        sim.visible[
          Math.floor(sim.y[i] / FP) * map.w + Math.floor(sim.x[i] / FP)
        ]
      )
        seen = true;
    }
  }
  if (outcome) {
    if (outcome === "win" && !victoryBarked) {
      victoryBarked = true;
      recordAchWin();
      {
        const [up, size] = army();
        for (const q of sqFinish(true, up === size)) {
          const extra = sideQuestBonusGold(sim.cb.gold[0] ?? 0, q.bonus);
          sim.cb.gold[0] += extra;
          toast(`Side quest done: ${q.title} (+${extra} gold)`);
        }
      }
      if (missionName)
        void missionRadio(contentKey, "win").then((l) => {
          if (l) {
            toast(`Radio: ${l}`);
            playRadioVoice(l);
          }
          void missionRadio(contentKey, "victory_flavour").then((v) => {
            if (v)
              setTimeout(() => {
                toast(`Radio: ${v}`);
                playRadioVoice(v);
              }, 3500);
          });
        });
      const vb = heroBark("victory", 0);
      if (vb) toast(`"${vb}"`);
      if (missionName)
        void bossLine(
          missionName,
          "hero_after",
          ["warrior", "mage", "archer", "necromancer"][activeChar?.cls ?? 0] ??
            "warrior",
        ).then((ba) => {
          if (ba) setTimeout(() => toast(`"${ba}"`), 6500);
        });
    }
    setSpecialMusic(
      outcome === "win" ? "music_victory" : "music_defeat",
      false,
    );
    return;
  }
  let bossKey: string | null = null;
  let bossUnit = -1;
  let bossPhase2 = false;
  if (seen && !isTownNode) {
    for (let i = 0; i < sim.count && !bossKey; i++) {
      if (
        sim.team[i] === 0 ||
        !alive(i) ||
        !sim.visible[
          Math.floor(sim.y[i] / FP) * map.w + Math.floor(sim.x[i] / FP)
        ]
      )
        continue;
      const art = renderer.unitArt(i) as
        | { kind?: string; unit?: string; boss?: string }
        | null;
      if (!art) continue;
      if (art.kind === "paket6-boss") bossKey = art.boss ?? art.unit ?? null;
      else if (art.unit && isBossArt(art.unit)) bossKey = art.unit;
      if (bossKey) {
        bossUnit = i;
        const hp = sim.cb.hp[i] ?? 0;
        const hpMax = Math.max(1, sim.cb.hpMax[i] ?? 1);
        bossPhase2 = hp > 0 && hp * 2 <= hpMax;
      }
    }
  }
  // Boss presentation: intro roar + boss theme on first sight, roar + phase switch at 50% HP.
  if (bossKey && bossKey !== activeBossKey) {
    activeBossKey = bossKey;
    activeBossUnit = bossUnit;
    activeBossPhase = bossPhase2 ? 2 : 1;
    playBossRoar(bossKey, 2200);
    if (bossUnit >= 0) renderer.triggerBossRoar(bossUnit, sim.tick, 24);
  } else if (bossKey && bossUnit !== activeBossUnit) {
    activeBossUnit = bossUnit;
    if (bossPhase2 && activeBossPhase < 2) {
      activeBossPhase = 2;
      playBossRoar(bossKey, 1800);
      renderer.triggerBossRoar(bossUnit, sim.tick, 24);
    } else if (!bossPhase2) {
      activeBossPhase = 1;
    }
  } else if (bossKey && activeBossPhase === 1 && bossPhase2) {
    activeBossPhase = 2;
    if (activeBossUnit >= 0) renderer.triggerBossRoar(activeBossUnit, sim.tick, 24);
    playBossRoar(bossKey, 1800);
  }
  if (!bossKey) {
    activeBossKey = null;
    activeBossUnit = -1;
    activeBossPhase = 1;
  }
  const boss = bossKey ? getBossMusic(bossKey, activeBossPhase === 2 ? 2 : 1) : null;
  setSpecialMusic(boss);
  if (telemetry.enabled && boss !== telemetryBossMusic) {
    telemetry.event(boss ? "boss_start" : "boss_end", {
      detail: boss ?? telemetryBossMusic ?? undefined,
      zone: loadedMission?.doc.name,
    });
    telemetryBossMusic = boss;
  }
  if (boss) return;
  let mode: MusicMode;
  if (townUi.open || isTownNode) {
    mode = "town";
  } else {
    mode = musicDir.update(seen, now);
  }
  if (mode !== musicMode) {
    musicMode = mode;
    if (musicOn && !isSkirmishMission) setMusic(true, mode);
  }
}
document.addEventListener("visibilitychange", () => {
  hidden = document.hidden;
  if (hidden) {
    autosave();
    suspendAudio();
    frameMonitor.reset();
  } else {
    resumeAudio();
    acc = 0;
    lastNow = performance.now();
    frameMonitor.reset();
  }
  // Q152: never carry stale slow/fast timers across a hidden tab or app switch.
  adaptiveState = { ...adaptiveState, slowSince: null, fastSince: null };
});

// --- loop ---
let lastNow = performance.now();
let frames = 0;
let worst = 0;
let sumMs = 0;
let simMs = 0;
let simSteps = 0;
let fpsText = "";
let lastReport = lastNow;
let lastMini = 0;
const dbg = $("debug");
dbg.hidden = !debug;
const f3 = new DebugPanel(document.body); // F3: tiles, paths, hit log
let live = {
  fps: 0,
  frameMs: 16,
  drawMs: 0,
  stepMs: 0,
  worstMs: 0,
  refreshHz: 60,
  resolutionScale: 1,
  preset: activePreset as GraphicsPreset,
  mode: graphicsMode as GraphicsMode,
};
if (diag)
  void import("./diag").then((m) => m.startDiag(document.body, () => live));

/**
 * Story-boss wiring from bosses.json. The authored hp_pct phases drive the fight
 * through systems the sim already has: Haste/Shield statuses change cadence and
 * resilience, the area-ring fx telegraphs each surge, strike() lands its opening
 * blow, and the final threshold closes with the authored loot_flavor drop line.
 */
function updateBossRuntime(): void {
  const boss: BossContent | undefined = missionContent?.boss;
  if (!boss || isTownNode || !loadedMission) return;
  if (bossRuntimeUnit < 0 && !bossRuntimeSearched) {
    bossRuntimeSearched = true;
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0) continue;
      if (
        sim.cb.family[i] === boss.id ||
        getSuperUniqueForUnit(sim, i)?.id === boss.id
      ) {
        bossRuntimeUnit = i;
        break;
      }
    }
  }
  const unit = bossRuntimeUnit;
  if (unit < 0 || unit >= sim.count) return;
  const hp = sim.cb.hp[unit] ?? 0;
  const heroId = sim.hero?.id ?? 0;
  const heroAlive =
    heroPresent && heroId >= 0 && heroId < sim.count && alive(heroId);
  const bossDist = heroAlive
    ? Math.hypot(
        (sim.x[unit] - sim.x[heroId]) / FP,
        (sim.y[unit] - sim.y[heroId]) / FP,
      )
    : Infinity;
  const nearBoss = heroAlive && hp > 0 && bossDist <= 14;
  if (!bossRuntimeTaunted && nearBoss) {
    bossRuntimeTaunted = true;
    const taunt =
      boss.tauntByClass?.[
        ["warrior", "mage", "archer", "necromancer"][
          activeChar?.cls ?? sim.hero?.cls ?? 0
        ] ?? "warrior"
      ];
    const tauntClip = taunt ? resolveDialogueVoiceClip(boss.id, taunt) : null;
    if (taunt) toast(`"${taunt}"`);
    // CB8/Kokoro B.8: the mission's boss_spawn radio line precedes the taunt when authored.
    const playTaunt = (): void => {
      if (tauntClip) playDialogueVoice(tauntClip);
    };
    if (contentKey) {
      void missionRadio(contentKey, "boss_spawn").then((l) => {
        if (!l) return playTaunt();
        toast(`Radio: ${l}`);
        const spawnClip = resolveDialogueVoiceClip("Radio dispatch", l);
        if (spawnClip) playDialogueVoice(spawnClip, tauntClip ? [tauntClip] : []);
        else playTaunt();
      });
    } else playTaunt();
  }
  if (hp <= 0) {
    if (!bossRuntimeDropped) {
      bossRuntimeDropped = true;
      const line = bossDropLine(boss);
      if (line) {
        toast(`☠ ${boss.title ?? boss.id}`);
        dropLog.pushQuest(line);
      }
      if (boss.deathLine) {
        const clip = resolveDialogueVoiceClip(boss.id, boss.deathLine);
        if (clip) playDialogueVoice(clip);
      }
    }
    return;
  }
  const maxHp = Math.max(1, sim.cb.hpMax[unit] ?? 1);
  const hpPct = (hp * 100) / maxHp;
  // CB8/Kokoro B.8: one boss_low radio line the first time the boss drops into its last third.
  if (!bossRuntimeLow && hpPct <= 33 && bossDist <= 18) {
    bossRuntimeLow = true;
    if (contentKey)
      void missionRadio(contentKey, "boss_low").then((l) => {
        if (!l) return;
        toast(`Radio: ${l}`);
        playRadioVoice(l);
      });
  }
  const phaseIdx = bossPhaseAtHp(boss.phases, hpPct);
  if (phaseIdx <= bossRuntimePhase) return;
  for (let p = Math.max(0, bossRuntimePhase + 1); p <= phaseIdx; p++) {
    const phase = boss.phases[p];
    if (!phase) continue;
    if (bossDist <= 18) {
      if (phase.line) toast(`"${phase.line}"`);
      const phaseVoice = boss.dialoguePhaseLines?.[p];
      if (phaseVoice) {
        const clip = resolveDialogueVoiceClip(boss.id, phaseVoice);
        if (clip) playDialogueVoice(clip);
      }
      // The authored special attack for this surge: shout before it, confirm on hit.
      const callout = bossCalloutAt(boss.special_callouts, p);
      if (callout) {
        setTimeout(() => toast(`"${callout.telegraph_line}"`), 1200);
      } else {
        const barks = phase.taunt_barks ?? [];
        if (barks.length > 0) {
          const bark = barks[p % barks.length];
          setTimeout(() => toast(`"${bark}"`), 1500);
        }
      }
    }
    // Speed and resilience: the sim's own Haste and Shield statuses, deeper each phase.
    addStatus(sim, unit, St.Haste, 600, p + 1);
    addStatus(sim, unit, St.Shield, 600, 20 * (p + 1));
    const bx = sim.x[unit];
    const by = sim.y[unit];
    sim.cb.emit(5, bx, by, 20, Elem.Fire);
    sim.cb.emit(6, bx, by, p + 1, Elem.Astral);
    if (heroId >= 0 && heroId < sim.count && alive(heroId)) {
      const dx = sim.x[heroId] - bx;
      const dy = sim.y[heroId] - by;
      if (dx * dx + dy * dy <= (6 * FP) ** 2) {
        strike(sim, heroId, 6 + p * 4, 10 + p * 6, Elem.Fire, 14, unit);
        const callout = bossCalloutAt(boss.special_callouts, p);
        if (callout) setTimeout(() => toast(`"${callout.hit_line}"`), 2400);
      }
    }
  }
  bossRuntimePhase = phaseIdx;
}

let prevSelectedSize = 0;
function updateStats(): void {
  for (const id of [...selected]) if (!alive(id)) selected.delete(id);
  if (sim.hero && alive(0) && selected.size === 0) {
    selected.add(0);
  }
  if (prevSelectedSize > 0 && selected.size >= 1) triggerTutorial("selection_count");
  prevSelectedSize = selected.size;
  refreshGroupButtons();
  if (combatMode) {
    const heroMana =
      sim.cb.kind[0] === Kind.Hero
        ? `  ${S.hp} ${sim.cb.hp[0]}/${sim.cb.hpMax[0]}  ${S.mana} ${sim.cb.mana[0]}/${sim.cb.manaMax[0]}`
        : "";
    const aliveFoes = sim.cb.alive[1] ?? 0;
    if (aliveFoes > 0) triggerTutorial("first_contact");
    if (sim.cb.hp[0] > 0 && sim.cb.hp[0] * 2 < (sim.cb.hpMax[0] ?? 1)) triggerTutorial("low_hp");
    if (aliveFoes < lastFoes && !isTownNode) {
      achKills(lastFoes - aliveFoes);
      triggerTutorial("enemy_killed");
    }
    if (!isTownNode || (loadedMission?.doc.zones?.length ?? 0) > 1) questKills();
    if (!isTownNode) achTrack(sim.count, sim.team, sim.cb.hp, sim.cb.family);
    if (!isTownNode)
      sqTrack(
        sim.count,
        sim.team,
        sim.cb.hp,
        sim.cb.family,
        sim.cb.gold[0] ?? 0,
      );
    if (pendingChoiceEffect && sim.tick >= pendingChoiceReadyTick) {
      const side = pendingChoiceEffect;
      pendingChoiceEffect = null;
      const res = applyChoiceEffect(sim, campaignId, side);
      if (res.recruited) heroUi.refresh(true);
    }
    if (!missionStartApplied && sim.tick >= 1 && campaignId && crec) {
      missionStartApplied = true;
      const res = applyMissionStartEffects(sim, campaignId, crec.progress.flags);
      if (res.recruited > 0) heroUi.refresh(true);
      if (res.recruited > 0 && campaignId === "m06-greywood-supply")
        toast(`${res.recruited} highland archers come down from the passes—the beacon did its work.`);
      else if (res.gold > 0 && campaignId === "m06-greywood-supply")
        toast(`Tarn's couriers rode in blind; their pay chest is yours (+${res.gold} gold).`);
      else if (res.weakened && campaignId === "m11-ashbrook-retreat")
        toast("Ashbrook's garrison is worn thin from the wait—its defenders start at 70% health.");
      else if (res.bolstered && campaignId === "m11-ashbrook-retreat")
        toast("Early arrival steels the gate: Ashbrook's defenders start at full ranks (+15% health).");
      else if (res.recruited > 0 && campaignId === "m12-redmarsh-border")
        toast(`${res.recruited} Ashbrook spearmen saved from the wagons join the column at Redmarsh.`);
      else if (res.drained && campaignId === "m12-redmarsh-border")
        toast("The column reaches Redmarsh already wounded (-15% starting health).");
      else if (res.recruited > 0 && campaignId === "m20-deep-quarry")
        toast(`${res.recruited} refugee farmhands sent by the saved grain join the company with spears.`);
      else if (res.recruited > 0 && campaignId === "m15-outpost-palisade")
        toast(`${res.recruited} rescued scouts join the palisade watch as archers.`);
      else if (res.recruited > 0 && campaignId === "m21-lean-garrison")
        toast(`${res.recruited} drafted Deep Quarry miners join the line with spears.`);
      else if (res.weakened && campaignId === "m23-fork-of-spears")
        toast("The stolen rotation leaves the Fork of Spears garrison at 90% health.");
      else if (res.bolstered && campaignId === "m24-pledge-at-oakhaven")
        toast("The salvaged powder braces the coastal march: the company starts at +10% health and full ranks.");
      else if (res.bolstered && campaignId === "m34-clashing-banners")
        toast("Breaking the keep early gave the company time to rest: it starts at +10% health and full ranks.");
      else if (res.recruited > 0 && campaignId === "m35-burning-harbor")
        toast(`${res.recruited} quartered mercenary archers take the wall at Burning Harbor.`);
    }
    if (sim.hero) {
      const currentCounts = new Map<string, number>();
      for (const slot of sim.hero.inv) {
        if (slot.item < 0 || slot.n <= 0) continue;
        const itemDef = getItemDef(slot.item);
        const itemName = itemDef?.trueName ?? itemDef?.name;
        if (itemName)
          currentCounts.set(
            itemName,
            (currentCounts.get(itemName) ?? 0) + slot.n,
          );
      }
      if (!steppedInvInit) {
        steppedInvInit = true;
        for (const [k, v] of currentCounts) steppedInvCounts.set(k, v);
      } else {
        for (const [itemName, count] of currentCounts) {
          const prev = steppedInvCounts.get(itemName) ?? 0;
          if (count > prev) steppedQuests.onCollectItem(itemName, count - prev);
        }
        steppedInvCounts.clear();
        for (const [k, v] of currentCounts) steppedInvCounts.set(k, v);
      }
    }
    if (!isTownNode && missionName) {
      radioFoes0 = Math.max(radioFoes0, aliveFoes);
      if (!radioHalf && radioFoes0 >= 6 && aliveFoes <= radioFoes0 / 2) {
        radioHalf = true;
        void missionRadio(contentKey, "half_cleared").then((l) => {
          if (l) {
            toast(`Radio: ${l}`);
            playRadioVoice(l);
          }
        });
        if (missionContent?.optional_choice?.when === "mid") missionUi?.offerOptionalChoice();
      }
      const hh = sim.cb.hpMax[0] > 0 ? sim.cb.hp[0] / sim.cb.hpMax[0] : 1;
      if (!radioLow && alive(0) && hh < 0.3) {
        radioLow = true;
        void missionRadio(contentKey, "low_hp").then((l) => {
          if (l) {
            toast(`Radio: ${l}`);
            playRadioVoice(l);
          }
        });
      }
      // WIRE1/Kokoro B.8: mid (mission midpoint), danger (a pack closes on the
      // hero) and reinforce (staged/outpost enemy group arrives) from live state.
      const obj = objectiveProgress(loadedMission?.doc.text ?? {}, sim.script?.st.sub);
      const heroId = sim.hero?.id ?? 0;
      const heroAlive =
        sim.hero !== undefined && heroId >= 0 && heroId < sim.count && sim.cb.hp[heroId] > 0;
      const heroHpPct = sim.cb.hp[0] > 0 ? hh : 0;
      let foesActive = 0;
      let nearbyFoes = 0;
      const dangerR2 = (DANGER_RADIUS_TILES * FP) ** 2;
      for (let i = 0; i < sim.count; i++) {
        if (sim.team[i] !== 1 || sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
        foesActive++;
        if (heroAlive) {
          const dx = sim.x[i] - sim.x[heroId];
          const dy = sim.y[i] - sim.y[heroId];
          if (dx * dx + dy * dy <= dangerR2) nearbyFoes++;
        }
      }
      for (const kind of radioTriggers.update({
        foesAlive: aliveFoes,
        foesActive,
        objectivesDone: obj.done,
        objectivesTotal: obj.total,
        heroHpPct,
        nearbyFoes,
      })) {
        void missionRadio(contentKey, kind).then((l) => {
          if (!l) return;
          toast(`Radio: ${l}`);
          playRadioVoice(l);
        });
      }
    }
    lastFoes = aliveFoes;
    achGold(sim.cb.gold[0] ?? 0);
    achLevel(sim.hero?.level ?? 0);
    const [up, size] = army();
    $("stats").textContent =
      `${S.army} ${up}/${size}  ${S.gold} ${sim.cb.gold[0]}${heroMana}`;
    refreshQuick();
    refreshPortraits();
    heroUi.refresh();
    updateGothicHud();
    updateBossRuntime();
    if (missionUi) missionUi.update(sim);
    if (missionUi && sim.script) {
      if (!outcome && !missionUi.busy && sim.script.st.status !== 0)
        finish(
          sim.script.st.status === 1 ? "win" : "lose",
          missionUi.resultText(sim),
        );
    } else if (!outcome) {
      if (sim.cb.hp[0] <= 0 && sim.cb.kind[0] === Kind.Hero) finish("lose");
      else if (sim.cb.alive[1] === 0 && !battle) finish("win");
      else if (battle && (sim.cb.alive[0] === 0 || sim.cb.alive[1] === 0))
        finish(sim.cb.alive[1] === 0 ? "win" : "lose");
    }
  }
}

function victoryCtx(): VictoryScreenContext {
  return {
    sim,
    campaign,
    campaignId,
    resolvedNodeId: (() => {
      const zoneId = currentZoneId();
      const zoneNode = campaign && zoneId ? nodeForZone(campaign, zoneId) : null;
      return zoneNode && crec?.progress.unlocked.includes(zoneNode.id)
        ? zoneNode.id
        : campaignId;
    })(),
    crec,
    army,
    onClearOutcomeForFreeRoam: () => {
      userPause = false;
      outcome = null;
      heroDownAtTick = -1;
      pendingLose = null;
      victoryBarked = false;
    },
    onFinalize: (win, narrative, dest) => endNode(win, narrative, dest),
    toast,
  };
}

function showVictoryScreen(winText?: string): void {
  void import("./victory-screen").then((m) =>
    m.showVictoryScreen(victoryCtx(), winText),
  );
}

function showDefeatScreen(defeatText?: string): void {
  void import("./victory-screen").then((m) =>
    m.showDefeatScreen(victoryCtx(), defeatText),
  );
}

/** Keep what the persistent hero earned: level, skills, gear, spells and the quick row. */
function persistChar(
  finished: boolean,
  clearedDifficulty?: number,
): Promise<boolean> {
  if (!activeChar || !sim.hero) return Promise.resolve(false);
  const co = extractCarryover(
    sim,
    crec?.progress ?? ({} as Parameters<typeof extractCarryover>[1]),
    0,
    slots,
  );
  return saveCharacter(activeChar.id, {
    hero: co.hero,
    items: co.items,
    slots: co.slots,
    gold: crec ? co.gold : undefined,
    finished,
    clearedDifficulty,
  });
}

function finish(kind: "win" | "lose", text?: string): void {
  // Slice A: when the hero dies, let the 4-dir death animation play and hold its last
  // frame (~1.2 s = 24 ticks) before the defeat screen pauses the world.
  if (kind === "lose" && sim.hero && sim.cb.hp[sim.hero.id] <= 0) {
    if (heroDownAtTick < 0) heroDownAtTick = sim.tick;
    if (sim.tick - heroDownAtTick < 24) {
      pendingLose = { at: heroDownAtTick + 24, text };
      return;
    }
  }
  finishNow(kind, text);
}

function finishNow(kind: "win" | "lose", text?: string): void {
  pendingLose = null;
  heroDownAtTick = -1;
  if (telemetry.enabled) {
    if (kind === "lose") {
      telemetry.event("hero_down", {
        zone: loadedMission?.doc.name,
        x: sim.hero ? sim.x[sim.hero.id] / FP : undefined,
        y: sim.hero ? sim.y[sim.hero.id] / FP : undefined,
        detail: text,
      });
    } else {
      telemetry.event("act_transition", {
        zone: campaignId ?? undefined,
        value: campaign && campaignId ? actOf(nodeOf(campaign, campaignId)) : 1,
        detail: `win:${missionName ?? "skirmish"}`,
      });
    }
  }
  if (!crec) void persistChar(true);
  outcome = kind;
  arm(null);
  userPause = true;
  if (kind === "win") {
    showVictoryScreen(text);
  } else {
    const fx = defeatFlavor();
    if (missionName) {
      void bossLine(contentKey, "hero_down").then((bd) => {
        if (bd) setTimeout(() => toast(`"${bd}"`), 1500);
      });
      const md = mercBark("hero_down", missionAct, Date.now() & 255);
      if (md) setTimeout(() => toast(`"${md}"`), 3200);
    }
    if (missionName)
      void missionRadio(contentKey, "lose").then((l) => {
        if (l) {
          toast(`Radio: ${l}`);
          playRadioVoice(l);
        }
      });
    showDefeatScreen(fx ? [text, fx].filter(Boolean).join("\n\n") : text);
  }
}

let modalFrameDirty = true;
let lastPauseSig = "";
function getPauseRenderSig(): string {
  const firstSel = selected.values().next().value ?? -1;
  const aimKey = aimView
    ? `${aimView.x | 0},${aimView.y | 0},${aimView.ok ? 1 : 0},${aimView.target}`
    : "";
  const hoverKey = hover ? `${hover.id},${hover.ok ? 1 : 0}` : "";
  return `${sim.tick}|${sim.cb.mana[0]}|${sim.cb.hp[0]}|${sim.cb.cd[0]}|${renderer.camX | 0},${renderer.camY | 0},${renderer.zoom},${renderer.viewW}x${renderer.viewH},${renderer.quality}|${armed ?? ""},${curSpell},${aimKey}|${hoverKey},${hoveredUnit ?? -1}|${selected.size},${firstSel}|${pending.length}|${ping ? 1 : 0}|${boxDrag ? 1 : 0}`;
}
function isSimPaused(): boolean {
  return simulationPaused({
    hidden,
    userPause,
    savesOpen: saveUi.open || isAnyModalOpen(),
  });
}

function isAnyModalOpen(): boolean {
  const pmOpen = pauseMenu
    ? typeof (pauseMenu as unknown as { isOpen?: (() => boolean) | boolean })
        .isOpen === "function"
      ? (pauseMenu as unknown as { isOpen: () => boolean }).isOpen()
      : Boolean(pauseMenu.isOpen)
    : false;
  // The hero sheets (Character Stats / Inventory & Equipment) are non-pausing overlays, like
  // D2's character screen: time, combat and movement keep running while they are open.
  return Boolean(
    townUi.open ||
    saveUi.open ||
    !$("book").hidden ||
    outcome !== null ||
    Boolean(missionUi?.isDialogueOpen()) ||
    Boolean(missionUi?.isJournalOpen()) ||
    deathModalOpen ||
    pmOpen,
  );
}

function showDeathReviveModal(killerName: string, deaths: number): void {
  if (typeof document === "undefined" || !document.body) return;
  let modal = document.getElementById("death-revive-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "death-revive-modal";
    modal.className = "death-revive-overlay";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("data-testid", "death-revive-modal");
    modal.tabIndex = -1;
    modal.innerHTML = `
      <div class="death-revive-card">
        <h2 class="death-revive-title">You Have Fallen</h2>
        <p class="death-revive-killer"></p>
        <p class="death-revive-count"></p>
        <p class="death-revive-note">Your gold and equipment remain intact.</p>
        <button type="button" class="death-revive-btn" data-testid="death-revive-btn">Revive in Town</button>
      </div>
    `;
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) ev.stopPropagation();
    });
    const btn = modal.querySelector<HTMLButtonElement>(".death-revive-btn");
    btn?.addEventListener("click", () => {
      if (modal) modal.hidden = true;
      deathModalOpen = false;
      toast("Revived safely in town (gold and gear kept).");
    });
    document.body.appendChild(modal);
  }
  const killerEl = modal.querySelector(".death-revive-killer");
  if (killerEl) killerEl.textContent = `Slain by: ${killerName}`;
  const countEl = modal.querySelector(".death-revive-count");
  if (countEl) countEl.textContent = `Total Deaths: ${deaths}`;
  modal.hidden = false;
  deathModalOpen = true;
  modal.querySelector<HTMLButtonElement>(".death-revive-btn")?.focus();
}

/** A `prompt` title for the playtest snapshot, cheap enough to read every 100 ms. */
function playtestPromptTitle(): string | undefined {
  if (missionUi?.isDialogueOpen()) {
    const name = document.querySelector<HTMLElement>(
      ".gothic-dialogue-frame .gothic-name, .gothic-dialogue-frame h3",
    )?.textContent;
    return name?.trim() || "dialogue";
  }
  if (!$("panel").hidden) return $("panel-title").textContent ?? "panel";
  if (townUi.open) return "town";
  if (heroUi.isOpen) return "hero";
  if (saveUi.open) return "saves";
  return undefined;
}

/** Class-tree view for the driver: what can be ranked right now. */
function playtestClassSkills(hero: HeroState): {
  availablePoints: number;
  options: Array<{
    id: string;
    name?: string;
    rank: number;
    maxRank: number;
    canRank: boolean;
    tier?: number;
  }>;
} {
  const cls = (["warrior", "mage", "archer", "necromancer"] as const)[hero.cls] ?? "warrior";
  const tree = getSkillTreeForClass(cls as SkillClass);
  const base = createSkillTreeState(
    cls as SkillClass,
    hero.level ?? 1,
    hero.classSkills ?? {},
  );
  const state = {
    ...base,
    availablePoints: hero.skillPoints ?? base.availablePoints,
  };
  return {
    availablePoints: state.availablePoints,
    options: tree.map((node) => ({
      id: node.id,
      name: node.name,
      rank: state.ranks[node.id] ?? 0,
      maxRank: node.maxRank,
      canRank: canAllocateSkill(state, node.id).ok,
      tier: node.tier,
    })),
  };
}

/** Read-only view of the game for the scripted player. */
function readPlaytestSnapshot(): PlaytestSnapshot {
  const hero = sim.hero;
  const belt = hero ? getBeltPotions() : null;
  const enemies: Array<{
    x: number;
    y: number;
    hp: number;
    family: string;
    rank?: "normal" | "champion" | "elite" | "superUnique" | "boss";
    tier?: number;
  }> = [];
  if (hero) {
    for (let i = 0; i < sim.count; i++) {
      if (
        i === hero.id ||
        sim.team[i] === 0 ||
        sim.cb.hp[i] <= 0 ||
        sim.hidden[i]
      )
        continue;
      const su = getSuperUniqueForUnit(sim, i);
      const mods = sim.cb.bossMods[i] ?? [];
      const rank = su
        ? ("superUnique" as const)
        : mods.includes("boss")
          ? ("boss" as const)
          : mods.length >= 2
            ? ("elite" as const)
            : mods.length === 1
              ? ("champion" as const)
              : ("normal" as const);
      enemies.push({
        x: sim.x[i] / FP,
        y: sim.y[i] / FP,
        hp: sim.cb.hp[i],
        family: sim.cb.family[i] || "",
        rank,
        tier: sim.cb.tier[i],
      });
    }
  }
  const zoneId = currentZoneId();
  const zoneName =
    loadedMission?.doc.zones?.find((z) => z.id === zoneId)?.name ??
    loadedMission?.doc.name ??
    null;
  let scene = "world";
  if (outcome) scene = outcome;
  else if (missionUi?.isDialogueOpen()) scene = "dialogue";
  else if (missionUi?.isJournalOpen()) scene = "journal";
  else if (townUi.open) scene = "town";
  else if (heroUi.isOpen) scene = "hero";
  else if (saveUi.open) scene = "saves";
  return buildSnapshot({
    hero: hero
      ? {
          x: sim.x[hero.id] / FP,
          y: sim.y[hero.id] / FP,
          hp: sim.cb.hp[hero.id],
          maxHp: sim.cb.hpMax[hero.id],
          mana: Math.round(sim.cb.mana[hero.id] ?? 0),
          level: hero.level ?? 1,
          xp: Math.round(hero.xp ?? 0),
          gold: Math.round(sim.cb.gold[0] ?? 0),
          potions: belt?.heal.count ?? 0,
          manaMax: Math.round(sim.cb.manaMax[hero.id] ?? 0),
          manaPotions: belt?.mana.count ?? 0,
          cls: hero.cls,
          statPoints: hero.statPoints ?? 0,
          skillPoints: hero.skillPoints ?? 0,
          equipped: hero.eq.flatMap((id, slot) =>
            id >= 0
              ? [
                  {
                    slot,
                    id,
                    name: getItemDef(id)?.name ?? `item ${id}`,
                    score: Math.round(itemScore(getItemDef(id)) * 10) / 10,
                  },
                ]
              : [],
          ),
          classSkills: playtestClassSkills(hero),
          skills: getHeroSkills().map((id, index) => ({
            index,
            id,
            name: SKILL_ICONS[id].name,
            ready:
              (hero.skillCd?.[id] ?? 0) <= 0 &&
              (sim.cb.mana[hero.id] ?? 0) >= SKILL_META[id].cost,
            range: SKILL_META[id].range,
            cost: SKILL_META[id].cost,
            kind: SKILL_META[id].kind,
          })),
          knownSpells: SPELLS.flatMap((sp, id) =>
            heroKnowsSpell(hero, id)
              ? [
                  {
                    id,
                    name: sp.name,
                    cost: sp.cost,
                    reach: sp.reach,
                    tk: sp.tk,
                    heal: sp.heal,
                    rank: spellRankOf(hero, id),
                    maxRank: MAX_SPELL_RANK,
                    canRank:
                      (hero.skillPoints ?? 0) > 0 &&
                      spellRankOf(hero, id) < MAX_SPELL_RANK &&
                      (hero.level ?? 1) >= spellRankLevelNeed(hero, id) &&
                      spellPrereqMet(hero, id),
                  },
                ]
              : [],
          ),
        }
      : null,
    zone: zoneId && zoneName ? { id: zoneId, name: zoneName } : null,
    exitState: { armed: exitArmed, origin: exitArmAt ? { ...exitArmAt } : null },
    scene,
    enemies,
    prompt: {
      open: isAnyModalOpen() || heroUi.isOpen,
      ...(playtestPromptTitle() ? { title: playtestPromptTitle() } : {}),
    },
    ...(playtestTownIndex() >= 0 ? playtestTownOffers(hero) : {}),
    // A `take` elite can die well away from its anchor and leave the prize there; a 7-tile
    // scan hid that bag from the bot, which then stood at the corpse point until the run's
    // ten-minute guard (run 4: Ford Warden dead, River Seal never picked up).
    ...(hero ? { loot: playtestNearbyLoot(32) } : {}),
    ...(playtestObjectives().length ? { objectives: playtestObjectives() } : {}),
  });
}

/**
 * Mercenary board, pack and (when the shop panel is open) the shelf, as the scripted
 * player reads them. Town-only, so a wilderness snapshot stays exactly as before.
 */
function playtestTownOffers(hero: HeroState | null): Partial<RawSnapshot> {
  const town = playtestTownIndex();
  if (town < 0) return {};
  // Offers and the shelf are readable anywhere in the town's region, so the
  // driver can decide what to sell before walking to the counter (D5/D6). The
  // buy/sell orders themselves still require the shop panel to be open.
  const shopOpen = town >= 0;
  return {
    activeMerc: partyMercIds(sim).length >= MERC_CAP,
    mercs: (sim.towns[town]?.def.mercs ?? []).map((m, index) => ({
      index,
      price: mercPrice(sim, m.price),
      name: DEFS[sim.cb.kind[m.unit]]?.name ?? "Mercenary",
      hired: sim.hidden[m.unit] === 0 && sim.cb.hp[m.unit] > 0,
      bonds: bondsForMercIndex(index),
    })),
    inventory: (hero?.inv ?? []).map((stack, slot) => ({
      slot,
      id: stack.item,
      name: getItemDef(stack.item)?.name ?? `item ${stack.item}`,
      price: sellPrice(stack.item),
      // Keep the first two stacks (the belt's heal/mana draughts); the brain may override.
      keep: slot < 2 || getItemDef(stack.item)?.kind === Ik.Potion,
    })),
    ...(shopOpen
      ? {
          shop: (sim.town.stock[town] ?? []).flatMap((id, slot) => {
            if (id < 0) return [];
            const def = getItemDef(id);
            const name = def?.name ?? "";
            const gearSlot = def?.slot;
            const kind = /Mana/i.test(name)
              ? ("mana" as const)
              : /Healing|Potion/i.test(name)
                ? ("heal" as const)
                : ("gear" as const);
            const gear =
              kind === "gear" && gearSlot !== undefined && gearSlot >= 0;
            return [
              {
                slot,
                id,
                name,
                price: priceOf(id),
                kind,
                ...(gear
                  ? {
                      eqSlot: gearSlot,
                      score: Math.round(itemScore(def) * 10) / 10,
                    }
                  : {}),
              },
            ];
          }),
        }
      : {}),
  };
}

/**
 * Dropped item bags within `radius` tiles of the hero, nearest first. The
 * driver walks to one and calls `pickupLoot`; without it a kill's bag is never
 * seen, so `loot` telemetry never fires (run 6: 0 loot in 57 kills, D6).
 */
function playtestNearbyLoot(radius = 7): Array<{ x: number; y: number; dist: number }> {
  const hero = sim.hero;
  if (!hero) return [];
  const hx = sim.x[hero.id];
  const hy = sim.y[hero.id];
  const max = Math.round(radius * FP);
  const out: Array<{ x: number; y: number; dist: number }> = [];
  for (let b = 0; b < sim.cb.bI.length; b++) {
    if (!sim.cb.bI[b]) continue;
    const dist = Math.hypot(sim.cb.bX[b] - hx, sim.cb.bY[b] - hy);
    if (dist > max) continue;
    out.push({
      x: sim.cb.bX[b] / FP,
      y: sim.cb.bY[b] / FP,
      dist: Math.round((dist / FP) * 10) / 10,
    });
  }
  out.sort((a, b) => a.dist - b.dist);
  return out;
}

/**
 * Authored zone objectives for the scripted player: what each zone actually asks for, where the
 * fetch item lies (or where the marked unit stands) and whether the hero already carries the item.
 */
function playtestObjectives(): Array<{
  zone: string;
  kind: "fetch" | "take" | "su" | "boss";
  label: string;
  item?: number;
  itemHeld?: boolean;
  x?: number;
  y?: number;
  unit?: number;
  unitX?: number;
  unitY?: number;
  unitAlive?: boolean;
  unitHp?: number;
  unitHidden?: boolean;
  su?: string;
}> {
  const doc = loadedMission?.doc;
  if (!doc) return [];
  const out: ReturnType<typeof playtestObjectives> = [];
  for (const zone of doc.zones ?? []) {
    const o = zone.objective;
    if (!o) continue;
    const id = objectiveItemId(o);
    const entry: (typeof out)[number] = { zone: zone.id, kind: o.kind, label: o.label };
    if (id >= 0) {
      entry.item = id;
      entry.itemHeld = heroCarriesQuestItem(id);
    }
    if (o.kind === "fetch") {
      entry.x = o.x ?? zone.x + zone.w / 2;
      entry.y = o.y ?? zone.y + zone.h / 2;
    }
    if (o.unit !== undefined) {
      entry.unit = o.unit;
      const alive = o.unit < sim.count && sim.cb.hp[o.unit] > 0;
      entry.unitAlive = alive;
      entry.unitHp = o.unit < sim.count ? Math.round(sim.cb.hp[o.unit]) : 0;
      entry.unitHidden = o.unit >= sim.count || sim.hidden[o.unit] === 1;
      const unit = doc.units[o.unit];
      entry.unitX = alive ? sim.x[o.unit] / FP : unit?.x;
      entry.unitY = alive ? sim.y[o.unit] / FP : unit?.y;
    }
    if (o.su) entry.su = o.su;
    out.push(entry);
  }
  return out;
}

/**
 * Diagnostic scan for the scripted player: every live unit of a hostile team
 * within `radius`, hidden (dormant) ones included. Read-only, never used by the
 * game itself.
 */
function readPlaytestProbe(radius = 30): PlaytestProbeUnit[] {
  const hero = sim.hero;
  const out: PlaytestProbeUnit[] = [];
  if (!hero) return out;
  const hx = sim.x[hero.id] / FP;
  const hy = sim.y[hero.id] / FP;
  for (let i = 0; i < sim.count; i++) {
    if (i === hero.id || sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
    const x = sim.x[i] / FP;
    const y = sim.y[i] / FP;
    const dist = Math.hypot(x - hx, y - hy);
    if (dist > radius) continue;
    out.push({
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      hp: Math.round(sim.cb.hp[i]),
      hidden: sim.hidden[i] === 1,
      group: loadedMission?.doc?.units?.[i]?.group ?? 0,
      dist: Math.round(dist * 10) / 10,
    });
  }
  out.sort((a, b) => a.dist - b.dist);
  return out;
}

/**
 * Zone garrison as the game knows it, independent of the hero's proximity: the
 * zone's own rectangle in a stitched act world (so respawned units count too),
 * else the zone's authored group. Keeps `living` honest at a zone edge (D8).
 *
 * Uses `zoneGarrison` itself, so the playtest counts exactly what the clear
 * condition counts (own group, authored units, not scattered ambience).
 */
function readPlaytestZonePopulation(
  zoneId: string | undefined,
  group: number,
): PlaytestZonePopulation {
  const doc = loadedMission?.doc;
  const zone = zoneId ? doc?.zones?.find((z) => z.id === zoneId) : undefined;
  const foeList = worldFoes();
  const garrison = zone
    ? zoneGarrison(zone, foeList)
    : foeList.filter((f) => f.team === 1 && group > 0 && f.group === group);
  let living = 0;
  let hidden = 0;
  for (const f of garrison) {
    if (f.hidden) hidden += 1;
    else if (f.alive) living += 1;
  }
  return { living, hidden, total: garrison.length };
}

/** The `interact` bit: confirm what is open, else talk/enter the nearest town thing. */
function playtestInteract(): void {
  if (missionUi?.isDialogueOpen()) {
    missionUi.advanceDialogue();
    return;
  }
  const choices =
    $("panel-choices").querySelectorAll<HTMLButtonElement>("button");
  if (choices.length > 0) {
    choices[0].click();
    return;
  }
  if (!$("panel").hidden) {
    ($("panel-close") as HTMLButtonElement).click();
    return;
  }
  if (townUi.open) {
    townUi.close();
    return;
  }
  if (!heroPresent || !alive(0) || sim.towns.length === 0) return;
  const hx = Math.floor(sim.x[0] / FP);
  const hy = Math.floor(sim.y[0] / FP);
  for (const [ti, t] of sim.towns.entries()) {
    const npc = (t.def.npcs ?? []).findIndex(
      (n) =>
        Math.abs(hx - n.x) <= TALK_REACH && Math.abs(hy - n.y) <= TALK_REACH,
    );
    if (npc >= 0 && arrive(ti, -1, npc)) return;
    const role = t.centre.findIndex(
      (c) =>
        c !== null && Math.abs(hx - c[0]) <= 4.5 && Math.abs(hy - c[1]) <= 4.5,
    );
    if (role >= 0 && arrive(ti, role, -1)) return;
  }
}

let botInteractLatch = false;

// --- scripted-player actions: the same orders a click or keypress would queue ---

/** Nearest live foe within `range` tiles, or the hero's own tile when there is none. */
function playtestNearestFoe(range: number): {
  x: number;
  y: number;
  target?: number;
} {
  const h = sim.hero;
  if (!h) return { x: 0, y: 0 };
  let best = -1;
  let bestD = range > 0 ? range * FP : 0;
  for (let i = 0; i < sim.count; i++) {
    if (i === h.id || sim.team[i] === 0 || sim.cb.hp[i] <= 0 || sim.hidden[i])
      continue;
    const d = Math.hypot(sim.x[i] - sim.x[h.id], sim.y[i] - sim.y[h.id]);
    if (best < 0 || d <= bestD) {
      bestD = d;
      best = i;
    }
  }
  if (best < 0) return { x: sim.x[h.id] / FP, y: sim.y[h.id] / FP };
  return { x: sim.x[best] / FP, y: sim.y[best] / FP, target: best };
}

function playtestUseSkill(index: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  const skills = getHeroSkills();
  if (!Number.isInteger(index) || index < 0 || index >= skills.length)
    return { ok: false, reason: "slot" };
  const skill = skills[index];
  const meta = SKILL_META[skill];
  if ((h.skillCd?.[skill] ?? 0) > 0) return { ok: false, reason: "cooldown" };
  if ((sim.cb.mana[h.id] ?? 0) < meta.cost) return { ok: false, reason: "mana" };
  const aim = playtestNearestFoe(meta.range);
  queue({
    type: "hero",
    op: "skill",
    skill,
    x: aim.x,
    y: aim.y,
    target: aim.target,
  });
  activeRmbSkill = skill;
  activeRmbSpell = null;
  updateActiveSkillUI();
  return {
    ok: true,
    id: index,
    name: SKILL_ICONS[skill].name,
    cost: meta.cost,
  };
}

function playtestCastSpell(sid: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (!Number.isInteger(sid) || sid < 0 || sid >= SPELLS.length)
    return { ok: false, reason: "spell" };
  const sp = SPELLS[sid];
  if (!heroKnowsSpell(h, sid)) return { ok: false, reason: "unknown" };
  if ((sim.cb.mana[h.id] ?? 0) < sp.cost)
    return { ok: false, reason: "mana" };
  // castSpellById aims exactly as the Cast button: self, lowest-HP ally, or nearest foe.
  castSpellById(sid);
  return { ok: true, id: sid, name: sp.name, cost: sp.cost };
}

/**
 * The town the hero is in: the open building's town, else the town whose
 * spatial region (a `group: 0` zone in a stitched act world, or the town's
 * market/hub region in a standalone map) contains the hero. Standing in the
 * square counts, so offers/inventory are readable before a panel is opened
 * (run 6, D5/D6). `-1` outside every town.
 */
function playtestTownIndex(): number {
  const inside = sim.town.inside ?? -1;
  if (inside >= 0) return Math.floor(inside / ROLE_COUNT);
  const hero = sim.hero;
  if (!hero || sim.towns.length === 0 || !loadedMission) return -1;
  const tx = Math.floor(sim.x[hero.id] / FP);
  const ty = Math.floor(sim.y[hero.id] / FP);
  const zones = loadedMission.doc.zones ?? [];
  if (zones.length > 0) {
    const zone = zones.find(
      (z) => tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h,
    );
    if (!zone || zone.group !== 0) return -1;
    const named = sim.towns.findIndex((t) =>
      playtestTownNameMatches(t.def.name, zone.name),
    );
    return named >= 0 ? named : sim.towns.length === 1 ? 0 : -1;
  }
  const regions = loadedMission.doc.regions ?? [];
  const reg = regions.length > 0 ? regionAtTile(regions, tx, ty) : undefined;
  if (!reg) return -1;
  const named = sim.towns.findIndex((t) =>
    playtestTownNameMatches(t.def.name, reg.name),
  );
  if (reg.zone === "town" || reg.zone?.startsWith("town/"))
    return named >= 0 ? named : sim.towns.length === 1 ? 0 : -1;
  // Standalone mission maps carry no zones: only a manifestly town-like region
  // ("Thornwick Market (City Hub)") may claim the town's name.
  if (named >= 0 && /market|hub|town|city|square/i.test(reg.name)) return named;
  return -1;
}

/** `Thornwick` matches `Thornwick`, `Thornwick Market (City Hub)` and `town/town-thornwick`. */
function playtestTownNameMatches(townName: string, place: string): boolean {
  const a = townName.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const b = place.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return a.length > 0 && (b.includes(a) || a.includes(b));
}

function playtestHireMerc(index: number): ActionOutcome {
  const town = playtestTownIndex();
  if (town < 0) return { ok: false, reason: "no-town" };
  // Inside a building only the tavern takes a hire order; the shop/school would
  // silently drop it. Standing in the town square is allowed (run 6, D5).
  const inside = sim.town.inside ?? -1;
  if (inside >= 0 && inside !== town * ROLE_COUNT + Role.Tavern)
    return { ok: false, reason: "no-tavern" };
  const offer = sim.towns[town]?.def.mercs?.[index];
  if (!offer) return { ok: false, reason: "offer" };
  const fee = mercPrice(sim, offer.price);
  if ((sim.cb.gold[0] ?? 0) < fee) return { ok: false, reason: "gold" };
  if (sim.hidden[offer.unit] === 0 && sim.cb.hp[offer.unit] > 0)
    return { ok: false, reason: "hired" };
  townCommand(sim, { type: "town", op: "hire", town, v: index });
  // The sim refuses a second mercenary or a missing purse without a throw, so read the result.
  if (sim.hidden[offer.unit] !== 0 || sim.cb.hp[offer.unit] <= 0)
    return { ok: false, reason: "refused" };
  return {
    ok: true,
    id: index,
    name: DEFS[sim.cb.kind[offer.unit]]?.name,
    cost: fee,
  };
}

function playtestBuyItems(slots: number[]): ActionOutcome {
  const town = playtestTownIndex();
  if (town < 0 || sim.town.inside !== town * ROLE_COUNT + Role.Shop)
    return { ok: false, reason: "no-shop" };
  const clean = (Array.isArray(slots) ? slots : []).filter(
    (k) => Number.isInteger(k) && (sim.town.stock[town]?.[k] ?? -1) >= 0,
  );
  if (clean.length === 0) return { ok: false, reason: "empty" };
  const before = sim.cb.gold[0] ?? 0;
  townCommand(sim, { type: "town", op: "deal", town, list: clean, list2: [] });
  const cost = Math.max(0, before - (sim.cb.gold[0] ?? 0));
  if (cost <= 0) return { ok: false, reason: "refused" };
  const bought = clean
    .map((k) => sim.town.stock[town]?.[k] ?? -1)
    .filter((id) => id >= 0)
    .map((id) => ({ id, price: priceOf(id) }));
  emitShopTrade({ town, buys: bought, sells: [], goldDelta: -cost });
  return { ok: true, cost, id: sim.town.stock[town]?.[clean[0]] };
}

function playtestSellItems(slots: number[]): ActionOutcome {
  const town = playtestTownIndex();
  const h = sim.hero;
  if (town < 0 || !h || sim.town.inside !== town * ROLE_COUNT + Role.Shop)
    return { ok: false, reason: "no-shop" };
  // `list2` takes item ids; the bot speaks pack slots.
  const ids = (Array.isArray(slots) ? slots : [])
    .map((slot) => h.inv[slot]?.item)
    .filter((id): id is number => Number.isInteger(id));
  if (ids.length === 0) return { ok: false, reason: "empty" };
  const before = sim.cb.gold[0] ?? 0;
  townCommand(sim, { type: "town", op: "deal", town, list: [], list2: ids });
  const got = Math.max(0, (sim.cb.gold[0] ?? 0) - before);
  if (got <= 0) return { ok: false, reason: "refused" };
  emitShopTrade({ town, buys: [], sells: ids.map((id) => ({ id, price: sellPrice(id) })), goldDelta: got });
  return { ok: true, cost: got, name: `${ids.length} item(s)` };
}

function playtestPickupLoot(radius = 7): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  const code = nearestLoot(sim, sim.x[h.id], sim.y[h.id], radius * FP);
  if (code < 0) return { ok: false, reason: "empty" };
  orderPickupLoot(code);
  return { ok: true, id: code };
}

/** Spend one unspent attribute point (0 Body, 1 Agility, 2 Mind, 3 Spirit). */
function playtestSpendStat(attr: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (!Number.isInteger(attr) || attr < 0 || attr >= 4)
    return { ok: false, reason: "attr" };
  if ((h.statPoints ?? 0) <= 0) return { ok: false, reason: "points" };
  queue({ type: "hero", op: "stat", attr });
  return { ok: true, id: attr, name: ATTR_LABELS[attr] };
}
const ATTR_LABELS = ["Body", "Agility", "Mind", "Spirit"] as const;

/** Spend one class-skill point on a tree node, if the tree allows it. */
function playtestRankClassSkill(skillId: string): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (typeof skillId !== "string" || !getSkillNode(skillId))
    return { ok: false, reason: "skill" };
  if ((h.skillPoints ?? 0) <= 0) return { ok: false, reason: "points" };
  const tree = playtestClassSkills(h);
  const option = tree.options.find((o) => o.id === skillId);
  if (!option) return { ok: false, reason: "class" };
  if (!option.canRank) return { ok: false, reason: "locked" };
  queue({ type: "hero", op: "class_skill", skillId });
  return { ok: true, name: getSkillNode(skillId)?.name };
}

/** Spend one skill point raising a known spell's rank. */
function playtestRankSpell(id: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  if (!Number.isInteger(id) || id < 0 || id >= SPELLS.length)
    return { ok: false, reason: "spell" };
  if (!heroKnowsSpell(h, id)) return { ok: false, reason: "unknown" };
  if ((h.skillPoints ?? 0) <= 0) return { ok: false, reason: "points" };
  if (spellRankOf(h, id) >= MAX_SPELL_RANK) return { ok: false, reason: "max" };
  if ((h.level ?? 1) < spellRankLevelNeed(h, id)) return { ok: false, reason: "level" };
  if (!spellPrereqMet(h, id)) return { ok: false, reason: "prereq" };
  queue({ type: "hero", op: "rank", spell: id });
  return { ok: true, id, name: SPELLS[id].name };
}

/** Equip the pack copy of `itemId` — the order the Hero screen sends. */
function playtestEquipItem(itemId: number): ActionOutcome {
  const h = sim.hero;
  if (!h || !alive(h.id)) return { ok: false, reason: "dead" };
  const def = getItemDef(itemId);
  if (!def || def.kind !== Ik.Gear) return { ok: false, reason: "item" };
  if (!h.inv.some((stack) => stack.item === itemId))
    return { ok: false, reason: "not-carried" };
  queue({ type: "hero", op: "equip", item: itemId });
  return { ok: true, id: itemId, name: def.name };
}

/** Shared by the real-time loop and bounded paused-only browser diagnostics. */
function advanceStep(): void {
  prevX.set(sim.x);
  prevY.set(sim.y);
  const commands = ai ? ai.commands(sim) : bot ? bot.commands(sim) : [];
  commands.push(...pending.splice(0));

  // WASD Hero Movement (fixed-tick simulation loop)
  if (
    inputController.getControlMode() === "wasd" &&
    sim.count > 0 &&
    alive(0)
  ) {
    const isTyping =
      document.activeElement &&
      (document.activeElement.matches("input, textarea, select") ||
        (document.activeElement as HTMLElement).isContentEditable);
    const inModal = isAnyModalOpen();
    if (!isTyping && !inModal) {
      const heldD =
        heldMoveKeys.has("KeyD") ||
        heldMoveKeys.has("d") ||
        heldMoveKeys.has("ArrowRight") ||
        heldMoveKeys.has("arrowright") ||
        botInput.right;
      const heldA =
        heldMoveKeys.has("KeyA") ||
        heldMoveKeys.has("a") ||
        heldMoveKeys.has("ArrowLeft") ||
        heldMoveKeys.has("arrowleft") ||
        botInput.left;
      const heldS =
        heldMoveKeys.has("KeyS") ||
        heldMoveKeys.has("s") ||
        heldMoveKeys.has("ArrowDown") ||
        heldMoveKeys.has("arrowdown") ||
        botInput.down;
      const heldW =
        heldMoveKeys.has("KeyW") ||
        heldMoveKeys.has("w") ||
        heldMoveKeys.has("ArrowUp") ||
        heldMoveKeys.has("arrowup") ||
        botInput.up;
      const dx = (heldD ? 1 : 0) - (heldA ? 1 : 0);
      const dy = (heldS ? 1 : 0) - (heldW ? 1 : 0);
      if (dx !== 0 || dy !== 0) {
        cameraFollow = true;
        const targetX = Math.max(
          0.5,
          Math.min(map.w - 1.5, px(sim, 0) + dx * 2.5),
        );
        const targetY = Math.max(
          0.5,
          Math.min(map.h - 1.5, py(sim, 0) + dy * 2.5),
        );
        commands.push({ type: "move", ids: [0], x: targetX, y: targetY });
      }
    }
  }

  // Scripted playtest player: attack the nearest foe in reach, and edge-trigger interact.
  if (botInput.attack && heroPresent && alive(0) && sim.hero) {
    const lead = sim.hero.id;
    if (sim.cb.cd[lead] === 0) {
      let best = -1;
      let bestD = 8 * 8;
      for (let i = 0; i < sim.count; i++) {
        if (sim.team[i] === 0 || sim.cb.hp[i] <= 0 || sim.hidden[i]) continue;
        const dx = (sim.x[i] - sim.x[lead]) / FP;
        const dy = (sim.y[i] - sim.y[lead]) / FP;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best >= 0)
        commands.push({
          type: "order",
          order: "attack",
          ids: [lead],
          target: best,
        });
    }
  }
  if (botInput.interact) {
    if (!botInteractLatch) {
      botInteractLatch = true;
      playtestInteract();
    }
  } else {
    botInteractLatch = false;
  }

  // Gamepad Analog Movement (fixed-tick simulation loop)
  const [gpDx, gpDy] = gamepadController.getMovementVector();
  if ((gpDx !== 0 || gpDy !== 0) && sim.count > 0) {
    const isTyping =
      document.activeElement &&
      (document.activeElement.matches("input, textarea, select") ||
        (document.activeElement as HTMLElement).isContentEditable);
    const inModal = isAnyModalOpen();
    if (!isTyping && !inModal) {
      const ids =
        selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
      if (ids.length > 0) {
        const leadId = ids.includes(0) ? 0 : ids[0];
        if (alive(leadId)) {
          cameraFollow = true;
          const targetX = Math.max(
            0.5,
            Math.min(map.w - 1.5, px(sim, leadId) + gpDx * 2.5),
          );
          const targetY = Math.max(
            0.5,
            Math.min(map.h - 1.5, py(sim, leadId) + gpDy * 2.5),
          );
          commands.push({ type: "move", ids, x: targetX, y: targetY });
        }
      }
    }
  }

  // Virtual Analog Stick Movement (mobile / touch controls)
  const [vsDx, vsDy] = virtualStick.getMovementVector();
  if ((vsDx !== 0 || vsDy !== 0) && sim.count > 0) {
    const isTyping =
      document.activeElement &&
      (document.activeElement.matches("input, textarea, select") ||
        (document.activeElement as HTMLElement).isContentEditable);
    const inModal = isAnyModalOpen();
    if (!isTyping && !inModal) {
      const ids =
        selectedIds().length > 0 ? selectedIds() : alive(0) ? [0] : [];
      if (ids.length > 0) {
        const leadId = ids.includes(0) ? 0 : ids[0];
        if (alive(leadId)) {
          cameraFollow = true;
          const targetX = Math.max(
            0.5,
            Math.min(map.w - 1.5, px(sim, leadId) + vsDx * 2.5),
          );
          const targetY = Math.max(
            0.5,
            Math.min(map.h - 1.5, py(sim, leadId) + vsDy * 2.5),
          );
          commands.push({ type: "move", ids, x: targetX, y: targetY });
        }
      }
    }
  }

  // Classic ARPG Mouse-Hold Steering, Target Locking & Stand-Ground Attack
  const heroLeadId = sim.hero ? sim.hero.id : alive(0) ? 0 : -1;
  if (
    inputController.getControlMode() === "wasd" &&
    heroLeadId >= 0 &&
    alive(heroLeadId) &&
    d2Controller.isHolding
  ) {
    const isTyping =
      document.activeElement &&
      (document.activeElement.matches("input, textarea, select") ||
        (document.activeElement as HTMLElement).isContentEditable);
    const inModal = isAnyModalOpen();
    if (!isTyping && !inModal && !outcome) {
      const d2Action = d2Controller.step(sim, heroLeadId);
      if (d2Action.type === "hold_ground") {
        commands.push({ type: "face", id: heroLeadId, stop: true });
      } else if (d2Action.type === "stand_attack") {
        if (d2Action.button === 0) {
          if (sim.cb.cd[heroLeadId] === 0) {
            const enemyInReach = findEnemyNearFacing(
              sim,
              heroLeadId,
              d2Action.facing,
            );
            if (enemyInReach >= 0) {
              commands.push({
                type: "face",
                id: heroLeadId,
                dir: d2Action.facing,
                stop: true,
              });
              commands.push({
                type: "order",
                order: "attack",
                ids: [heroLeadId],
                target: enemyInReach,
              });
            } else {
              commands.push({
                type: "face",
                id: heroLeadId,
                dir: d2Action.facing,
                stop: true,
                swing: true,
              });
            }
          } else {
            commands.push({
              type: "face",
              id: heroLeadId,
              dir: d2Action.facing,
              stop: true,
            });
          }
        } else if (d2Action.button === 2) {
          commands.push({
            type: "face",
            id: heroLeadId,
            dir: d2Action.facing,
            stop: true,
          });
          if (activeRmbSkill !== null) {
            queue({
              type: "hero",
              op: "skill",
              skill: activeRmbSkill,
              x: d2Action.x,
              y: d2Action.y,
            });
          } else if (
            activeRmbSpell !== null &&
            casters(activeRmbSpell).length > 0
          ) {
            const [lpx, lpy] = inputController.getLastPointerPos();
            castAt(activeRmbSpell, lpx, lpy, PICK);
          }
        } else {
          commands.push({
            type: "face",
            id: heroLeadId,
            dir: d2Action.facing,
            stop: true,
          });
        }
      } else if (d2Action.type === "attack_target") {
        commands.push({
          type: "face",
          id: heroLeadId,
          dir: d2Action.facing,
          stop: true,
        });
        if (sim.cb.cd[heroLeadId] === 0) {
          commands.push({
            type: "order",
            order: "attack",
            ids: [heroLeadId],
            target: d2Action.targetId,
          });
        }
      } else if (d2Action.type === "chase_target") {
        cameraFollow = true;
        commands.push({
          type: "order",
          order: "attack",
          ids: [heroLeadId],
          target: d2Action.targetId,
          x: d2Action.targetX,
          y: d2Action.targetY,
        });
      } else if (d2Action.type === "interact") {
        commands.push({ type: "face", id: heroLeadId, stop: true });
        if (d2Action.interactable.type === "item") {
          const lootId =
            d2Action.interactable.id ??
            nearestLoot(
              sim,
              Math.round(d2Action.interactable.x * FP),
              Math.round(d2Action.interactable.y * FP),
              2.0 * FP,
            );
          if (lootId >= 0) {
            orderPickupLoot(lootId);
            playPickupRustle();
            const itemName = (d2Action.interactable as { name?: string }).name;
            if (itemName) {
              steppedQuests.onCollectItem(itemName, 1);
              refreshMarks();
            }
            triggerTutorial("loot_collected");
          }
        } else if (
          d2Action.interactable.type === "chest" &&
          d2Action.interactable.obj
        ) {
          const adv = d2Action.interactable.obj;
          if (!adv.visited && !queuedAdvObjects.has(adv)) {
            queuedAdvObjects.add(adv);
            commands.push({ type: "interact_object", x: adv.x, y: adv.y });
          }
        } else if (d2Action.interactable.type === "shrine") {
          toast("✨ Ancient shrine activated!");
          play("pickup_gold", 5);
        }
      } else if (d2Action.type === "move_to_interact") {
        cameraFollow = true;
        commands.push({
          type: "move",
          ids: [heroLeadId],
          x: d2Action.x,
          y: d2Action.y,
          loose: true,
        });
      } else if (d2Action.type === "steer") {
        if (d2Action.inDeadzone) {
          commands.push({
            type: "face",
            id: heroLeadId,
            dir: d2Action.facing,
            stop: true,
          });
        } else {
          cameraFollow = true;
          commands.push({
            type: "move",
            ids: [heroLeadId],
            x: d2Action.nextX,
            y: d2Action.nextY,
            loose: true,
          });
          commands.push({ type: "face", id: heroLeadId, dir: d2Action.facing });
        }
      }
    }
  }

  const started = performance.now();
  sim.step(commands);
  simMs += performance.now() - started;
  simSteps++;
  renderer.observe(sim); // presentation timing is deliberately outside the sim budget
  if (sim.hero && sim.tick % 25 === 0) {
    for (const stack of sim.hero.inv) discoverItem(stack.item, sim);
    for (const id of sim.hero.eq) if (id >= 0) discoverItem(id, sim);

    if (alive(sim.hero.id) && !outcome) {
      const autoPotPct = preferences.autoPotionThresholdPct ?? 0;
      if (autoPotPct > 0 && !isSimPaused()) {
        const hpMax = Math.max(1, sim.cb.hpMax[sim.hero.id]);
        const hpPct = (sim.cb.hp[sim.hero.id] / hpMax) * 100;
        if (hpPct > 0 && hpPct <= autoPotPct) {
          const belt = getBeltPotions();
          if (belt.heal.count > 0 && hudController.canDrinkBelt(1)) {
            drinkBelt(1);
            toast(`🧪 Auto-Potion (${Math.round(hpPct)}% HP)`);
          } else if (belt.greater.count > 0 && hudController.canDrinkBelt(3)) {
            drinkBelt(3);
            toast(`🧪 Auto-Potion (${Math.round(hpPct)}% HP)`);
          }
        }
      }
      if (preferences.autoCastMode === "smart") {
        const ac = evaluateAutoCast(sim, sim.hero.id, preferences);
        if (ac && heroKnowsSpell(sim.hero, ac.spellId)) {
          queue({
            type: "order",
            order: "cast",
            ids: [sim.hero.id],
            spell: ac.spellId,
            target: ac.targetId,
            x: ac.targetX,
            y: ac.targetY,
          });
        }
      }
      if (preferences.autoLootSweep) {
        const sweep = performLootSweep(sim, sim.hero.id, 4);
        if (sweep.canLoot && sweep.targets.length > 0) {
          const lid = nearestLoot(
            sim,
            sim.x[sim.hero.id],
            sim.y[sim.hero.id],
            4 * FP,
          );
          if (lid >= 0) orderPickupLoot(lid);
        }
      }
      if (
        preferences.autoNavigateObjectives &&
        sim.town.quests.length > 0 &&
        !d2Controller.isHolding &&
        heldMoveKeys.size === 0
      ) {
        const q = sim.town.quests[0];
        if (q && q.pts.length >= 2) {
          const squadIds: number[] = [];
          for (let i = 0; i < sim.count; i++) {
            if (
              i !== sim.hero.id &&
              sim.team[i] === 0 &&
              !sim.hidden[i] &&
              alive(i)
            )
              squadIds.push(i);
          }
          const nav = stepAutoNavigate(
            sim,
            sim.hero.id,
            squadIds,
            q.pts[0],
            q.pts[1],
          );
          if (nav.haltedByEnemy && nav.enemyId !== undefined) {
            if (
              sim.cb.ord[sim.hero.id] !== Ord.Attack ||
              sim.cb.tgt[sim.hero.id] !== nav.enemyId
            ) {
              queue({
                type: "order",
                order: "attack",
                ids: [sim.hero.id, ...squadIds],
                target: nav.enemyId,
              });
            }
          } else if (
            !nav.haltedByEnemy &&
            !nav.arrived &&
            nav.nextX !== undefined &&
            nav.nextY !== undefined
          ) {
            queue({
              type: "move",
              ids: [sim.hero.id, ...squadIds],
              x: nav.nextX,
              y: nav.nextY,
            });
          }
        }
      }
    }
  }

  // Interactive Adventure Objects, Waypoints, and Zone Exits
  if (sim.hero && loadedMission?.doc) {
    if (loadedMission.doc.adventureObjects) {
      const h = sim.hero.id;
      const hx = Math.floor(sim.x[h] / FP);
      const hy = Math.floor(sim.y[h] / FP);
      for (const obj of loadedMission.doc.adventureObjects) {
        if (
          !obj.visited &&
          !queuedAdvObjects.has(obj) &&
          Math.hypot(hx - obj.x, hy - obj.y) <= 2.0
        ) {
          queuedAdvObjects.add(obj);
          queue({ type: "interact_object", x: obj.x, y: obj.y });
        }
      }
    }
    const allWaypoints =
      loadedMission.doc.waypoints ??
      (isTownNode
        ? [{ id: campaignId ?? "town_wp", name: "Town Waypoint", x: 10, y: 10 }]
        : []);
    if (allWaypoints.length > 0) {
      const wp = checkWaypointTouch(sim, allWaypoints, activeWaypoints);
      if (wp) {
        const isConnectedWorld = Boolean(
          loadedMission.doc.zones && loadedMission.doc.zones.length > 1,
        );
        toast(
          isConnectedWorld
            ? `🗿 Waypoint discovered: ${wp.name}! Click [Waypoints] to fast-travel.`
            : `🗿 Ancient Waypoint activated: ${wp.name}!`,
        );
        play("select_hero", 5);
        if (crec) {
          const wps = crec.progress.waypoints
            ? [...crec.progress.waypoints]
            : [];
          if (campaignId && !wps.includes(campaignId)) wps.push(campaignId);
          if (!wps.includes(wp.id)) wps.push(wp.id);
          crec.progress.waypoints = wps;
          void saveRecord();
        }
        if (!isConnectedWorld) triggerWaypointTravel();
      }
    }
    const allExits = activeWorldExits(loadedMission.doc, campaign, campaignId);
    if (allExits.length > 0) {
      const heroId = sim.hero.id;
      if (!exitArmed && exitArmAt) {
        const dx = sim.x[heroId] / FP - exitArmAt.x;
        const dy = sim.y[heroId] / FP - exitArmAt.y;
        if (Math.hypot(dx, dy) > 3) exitArmed = true;
      }
      if (!exitArmed) return;
      const exit = checkZoneExitTouch(sim, allExits);
      if (exit) {
        void transitionToZone(exit);
      }
    }
  }
}

let lastHeartbeat = 0;
let lastRegionCheck = 0;
const announceZone = zoneAnnouncer(
  loadedMission?.doc.zones ?? [],
  loadedMission?.doc.text ?? {},
);
let lastZoneCheck = 0;
let telemetryInTown = false;
let lastPlaytestAt = 0;
let lastPlaytestGold = 0;
let lastPlaytestXp = 0;
let lastPlaytestLevel = 0;
let lastCutsceneMsgs = 0;
let isoWorld: IsoMainRenderer | null = null;
let isoBound = false;
let isoDocBound: unknown = null;
/** CAM-1: the Act 1 world (all 17 zones) is drawn with the isometric camera in the main game. */
function syncIsoWorld(): void {
  const doc = loadedMission?.doc;
  const isAct1 = Boolean(doc?.zones?.some((z) => z.id === "m01-outskirts"));
  if (isAct1 && doc) {
    if (!isoWorld) isoWorld = new IsoMainRenderer();
    if (isoDocBound !== doc) {
      isoDocBound = doc;
      isoWorld.setDoc(doc);
    }
    isoWorld.activate(doc);
    if (!isoBound) {
      renderer.setViewAdapter(isoWorld.adapter);
      isoBound = true;
    }
  } else {
    if (isoWorld) isoWorld.deactivate();
    if (isoBound) {
      renderer.setViewAdapter(undefined);
      isoBound = false;
    }
    isoDocBound = null;
  }
}
function drawIsoWorld(alpha: number): void {
  const doc = loadedMission?.doc;
  if (!isoWorld || !isoWorld.isActive || !doc) return;
  isoWorld.draw({
    sim,
    map,
    doc,
    prevX,
    prevY,
    alpha,
    camX: renderer.camX,
    camY: renderer.camY,
    zoom: renderer.zoom,
    viewW: renderer.viewW,
    viewH: renderer.viewH,
    zoneId: currentZoneId(),
    goal: questGoal,
  });
}
function currentZoneId(): string | undefined {
  const zones = loadedMission?.doc.zones;
  if (!zones?.length || !sim.hero) return undefined;
  const x = Math.floor(sim.x[sim.hero.id] / FP);
  const y = Math.floor(sim.y[sim.hero.id] / FP);
  return zones.find(
    (z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h,
  )?.id;
}
let zoneBannerTimer = 0;
/** Quest barks already played this run, so re-entering m03 does not repeat them. */
const shownCityQuestBarks = new Set<string>();
function showZoneBanner({ name, lore }: ZoneArrival): void {
  if (telemetry.enabled && heroPresent && sim.hero) {
    const known = loadedMission?.doc.zones?.find((z) => z.name === name);
    telemetry.event("zone_enter", {
      zone: known?.id ?? name,
      x: sim.x[sim.hero.id] / FP,
      y: sim.y[sim.hero.id] / FP,
      detail: name,
    });
  }
  let box = document.getElementById("zone-banner");
  if (!box) {
    box = document.createElement("div");
    box.id = "zone-banner";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  const title = document.createElement("h2");
  title.textContent = name;
  const line = document.createElement("p");
  line.textContent = lore ?? "";
  line.hidden = !lore;
  box.replaceChildren(title, line);
  box.style.top = "";
  box.style.left = "";
  box.style.transform = "";
  box.hidden = false;
  const squadEl = document.querySelector<HTMLElement>(".squad-bar");
  if (squadEl && !squadEl.hidden) {
    const sr = squadEl.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const overlaps =
      sr.width > 0 &&
      sr.height > 0 &&
      br.left < sr.right + 12 &&
      br.right > sr.left - 12 &&
      br.top < sr.bottom + 8 &&
      br.bottom > sr.top - 8;
    if (overlaps) {
      const maxTop = Math.max(48, window.innerHeight - br.height - 130);
      box.style.top = `${Math.min(maxTop, Math.round(sr.bottom + 10))}px`;
    }
  }
  clearTimeout(zoneBannerTimer);
  zoneBannerTimer = window.setTimeout(
    () => (box.hidden = true),
    lore ? 8000 : 3000,
  );
}

/**
 * Zone-bound content packs (`random-events`, `map-locations`, `lore-books`,
 * `enemy-barks`) loaded once at boot. Until the fetch settles the index is
 * empty, so gameplay never waits on the network.
 */
let zoneContent: ZoneContent = buildZoneContent({});
void loadZoneContent(import.meta.env.BASE_URL)
  .then((content) => {
    zoneContent = content;
  })
  .catch(() => {});
/** One-shot guards so re-entering a zone does not repeat its content. */
const shownZoneLocations = new Set<string>();
const shownZoneEvents = new Set<string>();
const shownLoreBooks = new Set<string>();
const shownEliteAggro = new Set<number>();
const shownEliteHurt = new Set<number>();
/** A zone event that arrived while the opening briefing still holds the player at spawn. */
let deferredZoneEvent: string | null = null;

/** Banner lines for a zone: shipped barks + one undiscovered map location. */
function zoneArrivalLines(zoneId: string): string[] {
  const lines = [...zoneBarks(zoneId)];
  for (const location of zoneContent.locations.get(zoneId) ?? []) {
    if (shownZoneLocations.has(location.id)) continue;
    shownZoneLocations.add(location.id);
    const line = location.discovered_line ?? location.blurb;
    if (line) lines.push(line);
  }
  for (const book of zoneContent.books.get(zoneId) ?? []) {
    if (shownLoreBooks.has(book.id)) continue;
    shownLoreBooks.add(book.id);
    lines.push(`You find a water-stained book: “${book.title}”.`);
  }
  return lines;
}

/** Apply a random-event effect through the existing economy primitives. */
function applyZoneEventEffect(effect: {
  gold?: number;
  xp?: number;
  hp?: number;
  item?: string;
}): void {
  const hero = sim.hero;
  if (!hero) return;
  if (effect.gold) sim.cb.gold[0] = Math.max(0, sim.cb.gold[0] + effect.gold);
  if (effect.xp && effect.xp > 0) addHeroXp(sim, effect.xp);
  if (effect.hp) {
    const max = sim.cb.hpMax[hero.id];
    sim.cb.hp[hero.id] = Math.max(1, Math.min(max, sim.cb.hp[hero.id] + effect.hp));
  }
  if (effect.item) {
    const id = itemId(effect.item);
    if (id >= 0) addItem(hero, id);
  }
}

/** Show a zone's bound random event once per hero-campaign (RDY8: never again on Continue). */
function showZoneEvent(zoneId: string): void {
  if (shownZoneEvents.has(zoneId)) return;
  const event: ZoneEvent | undefined = zoneContent.events.get(zoneId);
  if (!event) return;
  // Persisted shown flag: resuming an autosave no longer pops "A Moment on the Road" again.
  if (crec && isZoneEventShown(crec.progress.flags, event.id, "shown")) {
    shownZoneEvents.add(zoneId);
    return;
  }
  shownZoneEvents.add(zoneId);
  if (crec) {
    crec.progress = setFlag(crec.progress, zoneEventFlag(event.id, "shown"), true);
    void saveRecord();
  }
  const zoneName = loadedMission?.doc.zones?.find((z) => z.id === event.zone)?.name ?? null;
  const title = zoneEventTitle(event.id, zoneName);
  openPanel(title, event.text, false, zoneId);
  for (const choice of event.choices ?? []) {
    const btn = document.createElement("button");
    btn.className = "tv-btn";
    btn.textContent = choice.label;
    btn.onclick = () => {
      // Idempotent claim: the same event (same envelope / resumed campaign) can never pay twice.
      if (crec) {
        if (!crec.progress.flags) crec.progress = setFlag(crec.progress, zoneEventFlag(event.id, "shown"), true);
        applyZoneEventChoiceOnce(crec.progress.flags!, event.id, choice.effect, (eff) => {
          applyZoneEventEffect(eff);
          crec!.progress = setFlag(crec!.progress, zoneEventFlag(event.id, "claimed"), true);
          void saveRecord();
        });
      } else if (choice.effect) applyZoneEventEffect(choice.effect);
      openPanel(title, choice.outcome, false, zoneId);
      if (telemetry.enabled) {
        telemetry.event("zone_event", { zone: zoneId, detail: event.id });
      }
    };
    $("panel-choices").append(btn);
  }
}

/** Mid-fight barks for named elites, keyed by the unit's family id. */
function eliteBarks(): void {
  if (!heroPresent || !alive(0)) return;
  const hx = sim.x[0] / FP;
  const hy = sim.y[0] / FP;
  for (let i = 0; i < sim.count; i++) {
    if (sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
    const family = sim.cb.family[i];
    const bark = family ? zoneContent.barks.get(family) : undefined;
    if (!bark) continue;
    const near = Math.hypot(sim.x[i] / FP - hx, sim.y[i] / FP - hy) <= 9;
    if (near && !shownEliteAggro.has(i) && bark.aggro?.length) {
      shownEliteAggro.add(i);
      toast(bark.aggro[Math.floor(Math.random() * bark.aggro.length)]);
    }
    if (
      near &&
      sim.cb.hp[i] < sim.cb.hpMax[i] * 0.5 &&
      !shownEliteHurt.has(i) &&
      bark.hurt?.length
    ) {
      shownEliteHurt.add(i);
      toast(bark.hurt[Math.floor(Math.random() * bark.hurt.length)]);
    }
  }
}
void Promise.all([
  fetch(`${import.meta.env.BASE_URL}data/content/npc-dialogues.json`)
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []),
  fetch(`${import.meta.env.BASE_URL}data/content/town-barks.json`)
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []),
])
  .then(([nodes, barks]) => {
    if (Array.isArray(nodes)) {
      townUi.setDialogueData(
        nodes,
        Array.isArray(barks) ? barks : [],
        resumed?.save.state.reputation ?? 0,
      );
    }
  })
  .catch(() => {});
const extraContentCache = new Map<ExtraContentKey, unknown>();
for (const key of [
  "npc-reactions",
  "merc-hire-dialogues",
  "ui-strings",
  "cutscene-scripts",
] as ExtraContentKey[]) {
  void loadExtraContent(key, import.meta.env.BASE_URL)
    .then((data) => {
      if (data !== null) extraContentCache.set(key, data);
    })
    .catch(() => {});
}
const steppedDeadUnits = new Set<number>();
const steppedInvCounts = new Map<string, number>();
let steppedInvInit = false;
let steppedSeeded = false;

/**
 * Quest collect steps are deterministic: once the kill step in front of one is
 * done the item is owed and is handed over here, never rolled from loot tables.
 */
function settleQuestCollects(): void {
  const resolution = steppedQuests.resolvePendingCollects();
  if (resolution.results.length === 0) return;
  if (sim.hero) {
    for (const grant of resolution.grants) {
      const id = itemId(grant.ref);
      if (id < 0) continue;
      for (let i = 0; i < grant.count; i++) addItem(sim.hero, id);
    }
  }
  grantSteppedQuestRewards(sim, resolution.results, toast);
  refreshMarks();
}

/** Counts each foe death once; units already dead on the first look (a loaded save) don't count. */
function questKills(): void {
  // A `take` elite's quest item is spawned the tick it dies; a `fetch` item already lies in its zone.
  stepZoneObjectives();
  let changed = false;
  const stepResults = [];
  const families = new Map<string, boolean>(); // family -> any still alive
  for (let i = 0; i < sim.count; i++) {
    if (sim.team[i] !== 1) continue;
    const family = sim.cb.family[i];
    if (family)
      families.set(family, families.get(family) === true || sim.cb.hp[i] > 0);
    if (sim.cb.hp[i] > 0) steppedDeadUnits.delete(i);
    else if (!steppedDeadUnits.has(i)) {
      steppedDeadUnits.add(i);
      const fam = sim.cb.family[i];
      if (telemetry.enabled) {
        telemetry.event("kill", {
          family: fam || undefined,
          // Generic packs carry no family id, so record the kind too: without it a
          // report cannot tell gnolls from hounds and every quest kill reads "unknown".
          unitKind: sim.cb.kind[i],
          rank: getMonsterRank(sim, i),
          value: sim.cb.tier[i],
          x: sim.x[i] / FP,
          y: sim.y[i] / FP,
        });
      }
      if (steppedSeeded && fam) {
        const res = steppedQuests.onFoeKilled(fam);
        if (res.length > 0) {
          stepResults.push(...res);
          changed = true;
        }
      }
    }
  }
  steppedSeeded = true;
  for (const [family, anyAlive] of families) {
    if (!anyAlive) {
      const res = steppedQuests.onFamilyCleared(family);
      if (res.length > 0) {
        stepResults.push(...res);
        changed = true;
      }
    }
  }
  if (stepResults.length > 0) grantSteppedQuestRewards(sim, stepResults, toast);
  settleQuestCollects();
  if (telemetry.enabled) {
    for (const res of stepResults) {
      telemetry.event(res.completedQuest ? "quest_complete" : "quest_step", {
        quest: res.questId,
        detail: res.stepId ?? undefined,
        value: res.grantedReward?.gold ?? 0,
      });
    }
  }
  if (changed) refreshMarks();
  syncClearedZones();
}
/**
 * The stitched world's units as zone clearance sees them: spawn tile, team, whether the unit is
 * still standing and whether it is phased out (dormant, not part of the live garrison yet).
 */
function worldFoes(): ZoneFoe[] {
  const doc = loadedMission?.doc;
  if (!doc) return [];
  return doc.units.map((u, i) => ({
    x: u.x,
    y: u.y,
    team: u.team,
    group: u.group,
    alive: i < sim.count && sim.cb.hp[i] > 0,
    // A unit the sim never created (and a dormant one) is not part of the live garrison.
    hidden: i >= sim.count || sim.hidden[i] === 1,
    scattered: u.scattered === true,
  }));
}

/** Resolve an objective's quest item to a catalog id (authored rows may carry the name). */
function objectiveItemId(objective: ZoneObjective): number {
  if (typeof objective.item === "number") return objective.item;
  if (typeof objective.item === "string") return itemId(objective.item);
  return -1;
}

function heroCarriesQuestItem(id: number): boolean {
  const hero = sim.hero;
  return Boolean(
    hero &&
      id >= 0 &&
      (hero.inv.some((s) => s.item === id) || hero.eq.includes(id)),
  );
}

/** Whether a bag on the ground already holds this item (spawn exactly once). */
function bagHoldsItem(id: number): boolean {
  if (id < 0) return false;
  for (let b = 0; b < sim.cb.bI.length; b++) if (sim.cb.bI[b] === id + 1) return true;
  return false;
}

/**
 * Authored setup once the sim exists: a `fetch` item lies in its zone, and a `su` zone's marked unit
 * becomes the real named Super-Unique encounter (same function the dynamic respawn uses).
 */
function authorZoneObjectives(): void {
  const doc = loadedMission?.doc;
  if (!doc) return;
  for (const zone of doc.zones ?? []) {
    const o = zone.objective;
    if (!o) continue;
    if (o.kind === "su" && o.su && o.unit !== undefined) {
      if (o.unit < sim.count && sim.cb.hp[o.unit] > 0) {
        spawnSuperUniqueInPack(sim, [o.unit], o.su);
      }
    }
    if (o.kind === "fetch") {
      const id = objectiveItemId(o);
      if (id < 0) continue;
      if (!heroCarriesQuestItem(id) && !bagHoldsItem(id)) {
        spawnBagAt(
          sim,
          id,
          o.x ?? zone.x + zone.w / 2,
          o.y ?? zone.y + zone.h / 2,
        );
      }
    }
  }
}

/** Last living spot of each `take` elite, so its quest item falls where it actually died. */
const takeUnitLastPos = new Map<string, { x: number; y: number }>();

/** Drop a `take` elite's quest item where it fell, once. Runs every quest tick. */
function stepZoneObjectives(): void {
  const doc = loadedMission?.doc;
  const hero = sim.hero;
  if (!doc || !hero) return;
  for (const zone of doc.zones ?? []) {
    const o = zone.objective;
    if (!o || o.kind !== "take" || o.unit === undefined) continue;
    const id = objectiveItemId(o);
    const unit = doc.units[o.unit];
    if (id < 0 || !unit) continue;
    const alive = o.unit < sim.count && sim.cb.hp[o.unit] > 0;
    if (alive) {
      takeUnitLastPos.set(zone.id, { x: sim.x[o.unit] / FP, y: sim.y[o.unit] / FP });
      continue;
    }
    if (heroCarriesQuestItem(id) || bagHoldsItem(id)) {
      takeUnitLastPos.delete(zone.id);
      continue;
    }
    // The elite can die well away from its authored anchor; the prize falls at its last living
    // spot, falling back to the authored anchor only when the death predates this session (save).
    const fell = takeUnitLastPos.get(zone.id) ?? { x: unit.x, y: unit.y };
    takeUnitLastPos.delete(zone.id);
    spawnBagAt(sim, id, fell.x, fell.y);
    if (telemetry.enabled) {
      telemetry.event("objective_drop", {
        zone: zone.id,
        detail: `${unit.family ?? "elite"} dropped the objective item`,
      });
    }
  }
}

/** Live objective facts for the clear rule: which item is carried, which marked unit still stands. */
function zoneObjectiveStates(): Map<string, ZoneObjectiveState> {
  const out = new Map<string, ZoneObjectiveState>();
  const doc = loadedMission?.doc;
  if (!doc) return out;
  for (const zone of doc.zones ?? []) {
    const o = zone.objective;
    if (!o) continue;
    const id = objectiveItemId(o);
    out.set(zone.id, {
      kind: o.kind,
      itemHeld: id >= 0 ? heroCarriesQuestItem(id) : undefined,
      unitAlive:
        o.unit !== undefined
          ? o.unit < sim.count && sim.cb.hp[o.unit] > 0
          : undefined,
    });
  }
  return out;
}

/** Campaign nodes whose connected-world zone has no living foe left. */function clearedWorldNodes(zonesWithFoes: readonly string[]): string[] {
  const doc = loadedMission?.doc;
  if (!campaign || !doc?.zones?.length) return [];
  return clearedNodeIds(campaign, doc.zones, zonesWithFoes);
}

let zoneSeeded = false;
const announcedZones = new Set<string>();

/**
 * Zone exits stay asleep until the hero steps off the tile they arrived on. A door
 * arrival is the reciprocal door of the next zone, so an armed exit there would send
 * the hero straight back (bounce loop).
 */
let exitArmed = true;
let exitArmAt: { x: number; y: number } | null = null;

/**
 * T-046 first-quest bounty. The opening zone used to make every one of its 52 foes mandatory
 * (49 of them scattered wanderers worth 960 XP and ~392 sack gold on Normal). The quest now asks
 * only for the authored objective (Briar Matron + Ford Ledger, 120 XP), so the clear pays the rest
 * once: +990 XP and +400 gold. Optional wanderers still drop their own XP/loot when fought.
 */
/** Records every zone cleared since the last look, so the hub shows real progress instead of only m01. */
function syncClearedZones(): void {
  const doc = loadedMission?.doc;
  if (!doc?.zones?.length || outcome) return;
  const cleared = clearedZoneIds(doc.zones, worldFoes(), zoneObjectiveStates());
  // A loaded save starts with its already-cleared zones; only announce what falls during this run.
  if (!zoneSeeded) {
    zoneSeeded = true;
    const savedZones = resumed?.save.state.clearedZones;
    if (Array.isArray(savedZones)) {
      for (const id of savedZones) if (typeof id === "string") announcedZones.add(id);
    }
    for (const id of cleared) announcedZones.add(id);
  }
  for (const id of cleared) {
    if (announcedZones.has(id)) continue;
    announcedZones.add(id);
    const zone = doc.zones.find((z) => z.id === id);
    const name = zone?.name ?? id;
    toast(`Zone cleared: ${name}`);
    const bounty = zoneClearBounty(id);
    if (bounty) {
      sim.cb.gold[0] = (sim.cb.gold[0] ?? 0) + bounty.gold;
      addHeroXp(sim, bounty.xp);
      toast(`Bounty for ${name}: +${bounty.xp} XP, +${bounty.gold} gold`);
    }
    if (telemetry.enabled) {
      telemetry.event("zone_clear", { zone: id, detail: name });
    }
  }
  if (!campaign || !crec) return;
  const nodes = clearedWorldNodes(cleared);
  if (nodes.length === 0) return;
  const res = completeClearedZones(campaign, crec.progress, nodes);
  if (!res.changed) return;
  crec.progress = res.progress;
  if (crec.carry) crec.carry.progress = res.progress;
  const node = nodeOf(campaign, res.progress.node);
  const { done, total } = actProgress(campaign, res.progress, actOf(node));
  toast(`Zone secured: ${node.title} (${done}/${total})`);
  if (telemetry.enabled) {
    telemetry.event("zone_clear", {
      zone: node.id,
      value: done,
      detail: `${node.title} (${done}/${total})`,
    });
  }
  void saveRecord();
}

const seenTutorials = new Set<string>(
  JSON.parse(
    localStorage.getItem("thornvael:tutorialSeen") || "[]",
  ) as string[],
);
function triggerTutorial(triggerType: string): void {
  if (localStorage.getItem("thornvael:tutorialDisabled") === "1") return;
  const step = tutorialData.steps.find(
    (s) => s.trigger?.type === triggerType && !seenTutorials.has(s.id),
  );
  if (!step) return;
  seenTutorials.add(step.id);
  try {
    localStorage.setItem(
      "thornvael:tutorialSeen",
      JSON.stringify([...seenTutorials]),
    );
  } catch {}
  toast(`${step.popup.heading}: ${step.popup.body}`);
}
let questsLoaded = false;
let steppedQuests = new SteppedQuestAdapter(
  [],
  resumed?.save.state.steppedQuests,
);
/** One drop-log row for an advanced quest step: title — the journal line of the step just closed. */
function questLogLine(questId: string, stepId?: string | null): string | null {
  const def = steppedQuests.getState().defs[questId];
  const title = def?.title;
  const closed = stepId ? def?.steps.find((s) => s.id === stepId) : undefined;
  const journal = steppedQuests.getJournal(questId);
  const last = journal.length > 0 ? journal[journal.length - 1] : "";
  const text = [title, closed?.journal ?? last].filter(Boolean).join(" — ");
  return text || null;
}
function onQuestAdvance(res: readonly AdvanceStepResult[]): void {
  grantSteppedQuestRewards(sim, res, toast);
  for (const result of res) {
    if (!result.advanced || !result.questId) continue;
    const line = questLogLine(result.questId, result.stepId);
    if (line) dropLog.pushQuest(line);
  }
  refreshMarks();
}
steppedQuests.setOnAdvance(onQuestAdvance);
void Promise.all(
  [
    "side-quests.json",
    "side-quests-2.json",
    "side-quests-3.json",
    "side-quests-4.json",
  ].map((file) =>
    fetch(`${import.meta.env.BASE_URL}data/content/${file}`)
      .then((r) => (r.ok ? (r.json() as Promise<SteppedQuestDef[]>) : []))
      .catch(() => [] as SteppedQuestDef[]),
  ),
)
  .then((chunks) => {
    const defs = chunks
      .flat()
      .filter((d) => d && typeof d.id === "string" && Array.isArray(d.steps));
    if (defs.length > 0) {
      steppedQuests = new SteppedQuestAdapter(
        defs,
        resumed?.save.state.steppedQuests ??
          crec?.progress.quests ??
          steppedQuests.save(),
        // Read the campaign record on every offer: zones completed after load must
        // open their quests without a page reload.
        {
          isUnlocked: (d) =>
            !d.unlocks_after ||
            (crec?.progress.completed ?? []).includes(d.unlocks_after),
        },
      );
      questsLoaded = true;
      steppedQuests.setOnAdvance(onQuestAdvance);
      townUi.setSteppedQuests(steppedQuests);
      refreshMarks();
    }
  })
  .catch(() => {});
function checkEscortSafety(): void {
  if (!heroPresent || !alive(0)) return;
  const pendingEscorts = steppedQuests.getPendingEscortTargets();
  if (pendingEscorts.length === 0) return;
  if (!inEscortSafeRegion()) {
    // The escorted NPC is out in the field with the hero; arriving will count.
    steppedQuests.onLeaveSafeZone();
    return;
  }
  for (const ref of pendingEscorts) {
    steppedQuests.onEscortSafe(ref);
  }
}

/** True in towns, safe regions and waypoint camps: the escort tether pauses there. */
function inEscortSafeRegion(): boolean {
  const hx = Math.floor(sim.x[0] / FP);
  const hy = Math.floor(sim.y[0] / FP);
  const regs = loadedMission?.doc.regions ?? [];
  return isEscortSafePlace({
    insideTown: sim.town.inside >= 0,
    isTownNode,
    hasRegions: regs.length > 0,
    region: regs.length > 0 ? regionAtTile(regs, hx, hy) : null,
    nearWaypoint: Boolean(loadedMission?.doc.waypoints?.some((w) => Math.hypot(hx - w.x, hy - w.y) <= 3.5)),
  });
}

// --- escorted one's leash (C-09): the NPC trails the hero and can be left behind ---
const escortTethers = new Map<string, EscortTether>();
let escortTetherAt = 0;

function updateEscortTether(now: number): void {
  if (!heroPresent || !alive(0)) return;
  const pending = steppedQuests.getPendingEscorts();
  if (pending.length === 0) {
    if (escortTethers.size > 0) escortTethers.clear();
    return;
  }
  const live = new Set(pending.map((p) => p.questId));
  for (const qid of [...escortTethers.keys()]) if (!live.has(qid)) escortTethers.delete(qid);

  const dt = escortTetherAt > 0 ? now - escortTetherAt : 0;
  escortTetherAt = now;
  const hero = { x: sim.x[0] / FP, y: sim.y[0] / FP };
  // Towns, safe regions, dialogue and open sheets pause the leash: the NPC is at your side.
  const paused = isAnyModalOpen() || userPause || inEscortSafeRegion();
  for (const p of pending) {
    let tether = escortTethers.get(p.questId);
    if (!tether) {
      tether = new EscortTether();
      tether.place(hero);
      escortTethers.set(p.questId, tether);
    }
    const res = tether.update(dt, hero, paused);
    if (res.behindStarted) toast("The escorted one falls behind");
    if (!res.failed) continue;
    if (steppedQuests.resetEscortStep(p.questId)) {
      toast(`${npcName(p.target)} falls behind and turns back to ${npcName(p.giver)}`);
      if (telemetry.enabled)
        telemetry.event("escort_failed", {
          quest: p.questId,
          zone: loadedMission?.doc.name,
          detail: p.target,
          x: hero.x,
          y: hero.y,
        });
      refreshMarks();
    }
    escortTethers.delete(p.questId);
  }
}
/**
 * Keeps the on-screen text quiet: name labels are rebuilt only when the hero steps onto a new
 * tile (so only the neighbours are labelled), and the tutorial line clears itself on the first
 * step or after HINT_TIMEOUT_MS.
 */
function updateLabelsAndHint(now: number): void {
  if (!heroPresent) return;
  const tx = Math.floor(sim.x[0] / FP);
  const ty = Math.floor(sim.y[0] / FP);
  const tile = ty * 10000 + tx;
  if (tile !== lastMarksTile) {
    lastMarksTile = tile;
    refreshMarks(false);
  }
  if (hintHidden) return;
  if (hintAnchorAt === null) {
    hintAnchorAt = now;
    hintAnchorTile = tile;
  }
  if (tile !== hintAnchorTile || now - hintAnchorAt >= HINT_TIMEOUT_MS) {
    hintHidden = true;
    const hint = $("hint");
    hint.textContent = "";
    hint.style.display = "none";
  }
}

let prevTownInsideTut = false;
function frame(): void {
  syncNpcRoutines();
  const now = performance.now();
  updateLabelsAndHint(now);
  const insideTut = sim.town.inside >= 0;
  if (insideTut && !prevTownInsideTut) triggerTutorial("town_entered");
  prevTownInsideTut = insideTut;
  if (telemetry.enabled) {
    emitHeroDamage(heroDamage.flush(now));
    const inside = sim.town.inside >= 0;
    if (inside !== telemetryInTown) {
      telemetryInTown = inside;
      telemetry.event(inside ? "town_enter" : "town_leave", {
        zone: sim.towns[0]?.def.name ?? "town",
        value: inside ? sim.town.inside : undefined,
        x: sim.hero ? sim.x[sim.hero.id] / FP : undefined,
        y: sim.hero ? sim.y[sim.hero.id] / FP : undefined,
      });
    }
    if (now - lastPlaytestAt >= 1000) {
      lastPlaytestAt = now;
      const hero = sim.hero;
      if (hero && heroPresent && alive(0)) {
        telemetry.position(
          sim.x[hero.id] / FP,
          sim.y[hero.id] / FP,
          currentZoneId(),
        );
        const gold = sim.cb.gold[0] ?? 0;
        if (gold !== lastPlaytestGold) {
          telemetry.event("gold", {
            value: gold - lastPlaytestGold,
            detail: `balance=${gold}`,
          });
          lastPlaytestGold = gold;
        }
        const level = hero.level ?? 1;
        const xp = hero.xp ?? 0;
        if (level !== lastPlaytestLevel) {
          telemetry.event("level_up", { value: level, detail: `xp=${xp}` });
          lastPlaytestLevel = level;
        } else if (xp !== lastPlaytestXp) {
          telemetry.event("xp", { value: xp - lastPlaytestXp });
        }
        lastPlaytestXp = xp;
      }
      const msgs = sim.script?.st.msgs.length ?? 0;
      if (msgs > lastCutsceneMsgs) {
        telemetry.event("cutscene", {
          value: msgs,
          zone: loadedMission?.doc.name,
          detail: `line=${msgs}`,
        });
      }
      lastCutsceneMsgs = msgs;
    }
  }
  if (
    loadedMission?.doc.regions?.length &&
    heroPresent &&
    now - lastRegionCheck > 500
  ) {
    lastRegionCheck = now;
    const regs = loadedMission.doc.regions;
    const reg = regionAtTile(
      regs,
      Math.floor(sim.x[0] / FP),
      Math.floor(sim.y[0] / FP),
    );
    if (reg) {
      // Region index picks the act's explore track; the director crossfades it in.
      setRegionMusicIndex(regs.indexOf(reg));
    }
    checkEscortSafety();
  } else if (isTownNode && heroPresent && now - lastRegionCheck > 500) {
    lastRegionCheck = now;
    checkEscortSafety();
  }
  updateEscortTether(now);
  if (
    heroPresent &&
    alive(0) &&
    now - lastZoneCheck > 500 &&
    !missionUi?.isDialogueOpen() &&
    !townUi.open
  ) {
    lastZoneCheck = now;
    const arrival = announceZone(
      Math.floor(sim.x[0] / FP),
      Math.floor(sim.y[0] / FP),
    );
    if (arrival) {
      const zoneId = currentZoneId() ?? "";
      // A zone-event card belongs to the zone it was opened in; walking out
      // closes it instead of leaving a modal over the next fight.
      panelDismisser.closeIfZoneChanged(zoneId);
      // City-quest flags (sq59–sq61) surface as text-only m03 barks on the
      // existing zone banner; each one plays once per run.
      const questFlags = {
        ...(crec?.progress.flags ?? {}),
        ...(questsLoaded ? steppedQuests.getState().flags : {}),
      };
      const barks = cityQuestBarks(questFlags, zoneId).filter(
        (bark) => !shownCityQuestBarks.has(bark.flag),
      );
      for (const bark of barks) shownCityQuestBarks.add(bark.flag);
      showZoneBanner({
        name: arrival.name,
        lore:
          [
            arrival.lore,
            ...barks.map((bark) => bark.line),
            ...zoneArrivalLines(zoneId),
          ]
            .filter(Boolean)
            .join("\n\n") || null,
      });
      // T-045: the opening briefing hands the player control at spawn; hold the
      // zone's one-shot event until they actually move, so the first thing they
      // see is the world, not another panel.
      if (missionUi?.isStartGrace(sim)) deferredZoneEvent = zoneId;
      else showZoneEvent(zoneId);
    }
    if (deferredZoneEvent && !missionUi?.isStartGrace(sim)) {
      // Only if the hero is still in that zone; walking out drops the held event.
      if (currentZoneId() === deferredZoneEvent) showZoneEvent(deferredZoneEvent);
      deferredZoneEvent = null;
    }
    eliteBarks();
    // The record's `node` is what Save & Exit, the hub and a result screen read. On the continuous
    // world it must follow the zone the hero stands in, not stay on the node the page launched with.
    if (campaign && crec && !outcome) {
      const zoneId = currentZoneId();
      const zoneNode = zoneId ? nodeForZone(campaign, zoneId) : null;
      if (
        zoneNode &&
        crec.progress.unlocked.includes(zoneNode.id) &&
        crec.progress.node !== zoneNode.id
      ) {
        crec.progress.node = zoneNode.id;
        if (crec.carry) crec.carry.progress = crec.progress;
        void saveRecord();
      }
    }
    if (
      !manualQuestGoal &&
      loadedMission?.doc.zones &&
      loadedMission.doc.zones.length > 1
    ) {
      const hunt = zoneHunt(
        loadedMission.doc,
        (i) => i < sim.count && sim.cb.hp[i] > 0,
        (i) => [sim.x[i] / FP, sim.y[i] / FP],
        (id) => announcedZones.has(id),
      );
      if (hunt && hunt.targetX !== undefined && hunt.targetY !== undefined) {
        questGoal = { x: hunt.targetX, y: hunt.targetY };
        minimap.setQuestGoal(hunt.targetX, hunt.targetY);
        globalQuestNavigator.setTarget(
          hunt.targetX,
          hunt.targetY,
          hunt.text,
          now,
        );
      } else {
        questGoal = null;
        minimap.setQuestGoal(null, null);
        globalQuestNavigator.clearTarget();
      }
    }
  }
  const dt = Math.min(250, now - lastNow);
  lastNow = now;
  if (
    heroPresent &&
    alive(0) &&
    sim.cb.hp[0] > 0 &&
    sim.cb.hp[0] < Math.floor(sim.cb.hpMax[0] * 0.25)
  ) {
    if (now - lastHeartbeat >= 1200) {
      lastHeartbeat = now;
      try {
        playLowHpHeartbeat();
      } catch {}
    }
  }
  if (!isSimPaused()) {
    if (!renderer.feel.isFrozen(now)) {
      acc += dt * SPEEDS[speedIdx];
    }
    let n = 0;
    while (acc >= STEP_MS && n < 5) {
      advanceStep();
      acc -= STEP_MS;
      n++;
    }
    if (n === 5) acc = 0;
  } else if (hidden) pending.length = 0; // a user pause keeps orders queued for the resume
  // Deferred defeat: hero death-4dir has played and held its last frame for 24 ticks.
  if (pendingLose && !outcome && sim.tick >= pendingLose.at) {
    const pl = pendingLose;
    finishNow("lose", pl.text);
  }

  // Poll gamepad inputs (sticks and edge-triggered buttons)
  if (!hidden) {
    gamepadController.poll();
  }

  // Edge pan: gently shift camera when mouse is within 15px of screen border in desktop mode
  const ptr = inputController.getPointerAt();
  if (ptr && !hidden && !userPause && !isAnyModalOpen()) {
    cameraController.viewW = renderer.viewW;
    cameraController.viewH = renderer.viewH;
    cameraController.camX = renderer.camX;
    cameraController.camY = renderer.camY;
    if (cameraController.edgePan(ptr[0], ptr[1])) {
      cameraFollow = false;
      renderer.camX = cameraController.camX;
      renderer.camY = cameraController.camY;
      renderer.clamp();
    }
  }

  // In classic mouse mode, arrow keys pan the camera
  if (inputController.getControlMode() === "mouse") {
    cameraController.camX = renderer.camX;
    cameraController.camY = renderer.camY;
    if (cameraController.keyPan(keys)) {
      cameraFollow = false;
      renderer.camX = cameraController.camX;
      renderer.camY = cameraController.camY;
      renderer.clamp();
    }
  }

  // Camera Auto-Follow: smoothly center on the hero's position
  if ((cameraFollow || autoRecenter) && sim.count > 0 && alive(0)) {
    cameraController.camX = renderer.camX;
    cameraController.camY = renderer.camY;
    cameraController.zoom = renderer.zoom;
    cameraController.viewW = renderer.viewW;
    cameraController.viewH = renderer.viewH;
    cameraController.cameraFollow = cameraFollow;
    cameraController.autoRecenter = autoRecenter;
    cameraController.followHero(px(sim, 0), py(sim, 0));
    renderer.camX = cameraController.camX;
    renderer.camY = cameraController.camY;
    renderer.clamp();
  }
  if (
    questGoal &&
    sim.hero !== null &&
    alive(0) &&
    Math.hypot(sim.x[0] / FP - questGoal.x, sim.y[0] / FP - questGoal.y) < 2.5
  ) {
    if (manualQuestGoal) toast("🧭 You have arrived");
    manualQuestGoal = false;
    navGoal = null;
    questGoal = null;
    minimap.setQuestGoal(null, null);
    globalQuestNavigator.clearTarget();
  }
  {
    const panelOpen = !document.getElementById("panel")?.hidden;
    const questModalOpen = !document.getElementById("quest-modal")?.hidden;
    const spellModalOpen = !document.getElementById("spellbook-modal")?.hidden;
    const createOpen = !document.getElementById("create")?.hidden;
    const sheetOrMenuOpen =
      isAnyModalOpen() ||
      heroUi.isOpen ||
      Boolean(classSkillsUi?.isOpen) ||
      Boolean(spellbookUi?.isOpen) ||
      panelOpen ||
      questModalOpen ||
      spellModalOpen ||
      createOpen ||
      document.body.classList.contains("hud-menu-open") ||
      Boolean(
        document.querySelector(
          ".sheet:not([hidden]), .gothic-dialog:not([hidden]), .q149-skills-modal:not([hidden]), .pause-menu:not([hidden]), .death-revive-overlay:not([hidden])",
        ),
      );
    if (
      !tipEl.hidden &&
      activeTipTarget &&
      (!activeTipTarget.isConnected ||
        activeTipTarget.closest("[hidden]") !== null ||
        (sheetOrMenuOpen && activeTipTarget.closest("#gothic-hud") !== null))
    ) {
      hideTip();
    }
    let compassEl = document.getElementById("quest-compass");
    const target = globalQuestNavigator.getTarget();
    const arrow =
      target && heroPresent && alive(0) && !sheetOrMenuOpen && !hidden
        ? globalQuestNavigator.computeScreenEdgeArrow(
            renderer.camX,
            renderer.camY,
            renderer.viewW,
            renderer.viewH,
            renderer.zoom,
            32,
            64,
          )
        : null;
    if (arrow && arrow.isOutside && target) {
      if (!compassEl) {
        const btn = document.createElement("button");
        btn.id = "quest-compass";
        btn.type = "button";
        btn.title = "Click to march toward active objective";
        btn.innerHTML =
          '<span class="qc-arrow">➤</span><span class="qc-label"></span>';
        btn.onclick = () => {
          const t = globalQuestNavigator.getTarget();
          if (!t) return;
          navGoal = { x: t.x, y: t.y, label: t.label };
          issueNavigateLeg(true);
        };
        document.body.append(btn);
        compassEl = btn;
      }
      const distTiles = Math.max(
        1,
        Math.round(arrow.distancePx / (32 * renderer.zoom)),
      );
      const arrowSpan = compassEl.querySelector(
        ".qc-arrow",
      ) as HTMLElement | null;
      if (arrowSpan) arrowSpan.style.transform = `rotate(${arrow.angle}rad)`;
      const labelSpan = compassEl.querySelector(
        ".qc-label",
      ) as HTMLElement | null;
      const shortName = target.label
        .replace(/^(?:Clear|Secure)\s+[^:]+:\s*/i, "")
        .replace(/^Leave town and hunt the foes in\s+/i, "")
        .replace(/\s*\(\d+\s*left\)$/i, "");
      if (labelSpan) labelSpan.textContent = `${distTiles}m`;
      compassEl.title = `Click to march toward: ${shortName} (${distTiles}m)`;
      compassEl.setAttribute("aria-label", `${shortName}, ${distTiles} meters`);
      const objEl = document.getElementById("objectives");
      const objRect = objEl && !objEl.hidden ? objEl.getBoundingClientRect() : null;
      const compactHud = document.body.classList.contains("hud-compact");
      if (objRect && objRect.width > 0) {
        if (compactHud) {
          compassEl.style.left = "auto";
          compassEl.style.right = `${Math.max(8, Math.round(renderer.viewW - objRect.right))}px`;
          compassEl.style.top = `${Math.round(objRect.bottom + 4)}px`;
        } else {
          const nextLeft = objRect.right + 8;
          if (nextLeft + 76 < renderer.viewW - 56) {
            compassEl.style.left = `${Math.round(nextLeft)}px`;
            compassEl.style.right = "auto";
            compassEl.style.top = `${Math.round(objRect.top + Math.max(0, (objRect.height - 22) / 2))}px`;
          } else {
            compassEl.style.left = `${Math.round(objRect.left)}px`;
            compassEl.style.right = "auto";
            compassEl.style.top = `${Math.round(objRect.bottom + 4)}px`;
          }
        }
      } else {
        compassEl.style.left = "calc(10px + env(safe-area-inset-left))";
        compassEl.style.right = "auto";
        compassEl.style.top = "calc(var(--hud-top, 56px) + env(safe-area-inset-top))";
      }
      compassEl.hidden = false;
    } else if (compassEl) {
      compassEl.hidden = true;
    }
  }
  const age = ping ? (now - ping.t) / 600 : 2;
  if (age >= 1) ping = null;
  const t0 = performance.now();
  playFx();
  if (!isSimPaused()) playSteps(now);
  updateMusic(now);
  const pauseSig = userPause ? getPauseRenderSig() : "";
  const pauseUnchanged =
    userPause &&
    !ping &&
    !boxDrag &&
    !renderer.previewArt() &&
    !modalFrameDirty &&
    pauseSig === lastPauseSig;
  const freezeWorldDraw =
    hidden ||
    pauseUnchanged ||
    (userPause && isAnyModalOpen() && !modalFrameDirty);
  if (!freezeWorldDraw) {
    if (ping) {
      renderPingScratch.x = ping.x;
      renderPingScratch.y = ping.y;
      renderPingScratch.age = age;
    }
    renderViewScratch.selected = selected;
    renderViewScratch.box = boxDrag;
    renderViewScratch.ping = ping ? renderPingScratch : null;
    renderViewScratch.goal = questGoal;
    renderViewScratch.hover = hover;
    renderViewScratch.hoverUnit = hoveredUnit;
    renderViewScratch.aim = armed === "spell" ? aimView : null;
    renderViewScratch.paused = isSimPaused();
    syncIsoWorld();
    const drawAlpha = isSimPaused() ? 1 : acc / STEP_MS;
    renderer.draw(sim, prevX, prevY, drawAlpha, renderViewScratch);
    drawIsoWorld(drawAlpha);
    lastPauseSig = pauseSig;
    modalFrameDirty = false;
    automap.draw(sim, map, renderer);
  }
  updateLootOverlay(now);
  dropLog.update(now);
  if (now - lastMini >= 125) {
    lastMini = now;
    // Look addendum 4: the full-screen D2 automap sketch was always on and its house/wall
    // symbols read as empty placeholder squares over the town art. It is now drawn only
    // while the tactical map is toggled open (M / [+/-] button); the world stays clean.
    if (miniCanvas.classList.contains("large")) minimap.draw(sim, renderer.viewTiles(), selected);
    $("clock").textContent = clockText(sim.tick + sim.dayOffset);
    updateStats();
    checkVisit();
  }
  const cost = performance.now() - t0;
  frames++;
  sumMs += cost;
  worst = Math.max(worst, dt);
  // Q152: adaptive quality watches a rolling frame-time window. When the
  // average/tail stays under ~80% of the display refresh it spends resolution
  // scale first, then effect detail; a sustained smooth stretch climbs back
  // (see adaptive-quality.ts). Hidden tabs and manual pause freeze the timers.
  const frameActive = !isSimPaused();
  const frameStats = frameActive ? frameMonitor.push(dt) : frameMonitor.stats();
  if (!frameActive) frameMonitor.reset();
  if (frameActive && !refreshLocked) {
    refreshSamples.push(dt);
    if (refreshSamples.length >= 45) {
      refreshHz = estimateRefreshHz(refreshSamples);
      refreshLocked = true;
      refreshSamples = [];
    }
  }
  if (graphicsMode === "auto") {
    const prevFx = adaptiveState.effectQuality;
    const prevScale = adaptiveState.scale;
    adaptiveSampleScratch.now = now;
    adaptiveSampleScratch.avgMs = frameStats.count > 0 ? frameStats.avgMs : dt;
    adaptiveSampleScratch.p95Ms = frameStats.count > 0 ? frameStats.p95Ms : dt;
    adaptiveSampleScratch.active = frameActive;
    adaptiveSampleScratch.refreshHz = refreshLocked ? refreshHz : 60;
    const stepped = stepAdaptiveQuality(
      adaptiveState,
      adaptiveSampleScratch,
      activePreset === "high" || activePreset === "ultra"
        ? { mode: graphicsMode, minScale: 0.85, minEffectQuality: 1 }
        : { mode: graphicsMode },
    );
    adaptiveState = stepped.state;
    if (
      adaptiveState.effectQuality !== prevFx ||
      adaptiveState.scale !== prevScale
    ) {
      applyGraphicsState();
      if (stepped.change) {
        const verb =
          stepped.change.kind === "down"
            ? S.qualityLowered
            : S.qualityRaised;
        toast(`${verb} ${modeDisplayLabel()} · ${adaptiveState.scale.toFixed(2)}x`);
      }
    }
  }
  if (now - lastReport >= 1000) {
    const secs = Math.max(0.001, (now - lastReport) / 1000);
    const frameAvgMs = frameStats.count > 0 ? frameStats.avgMs : 16;
    live = {
      fps: frames / secs,
      frameMs: frameAvgMs,
      drawMs: frames > 0 ? sumMs / frames : 0,
      stepMs: simMs / Math.max(1, simSteps),
      worstMs: worst,
      refreshHz: refreshLocked ? refreshHz : 60,
      resolutionScale: adaptiveState.scale,
      preset: activePreset,
      mode: graphicsMode,
    };
    fpsText = `${live.fps.toFixed(0)} fps, frame ${frameAvgMs.toFixed(1)} ms, draw ${live.drawMs.toFixed(2)} ms, sim ${live.stepMs.toFixed(2)} ms/step, worst frame ${worst.toFixed(0)} ms`;
    frames = 0;
    sumMs = 0;
    simMs = 0;
    simSteps = 0;
    worst = 0;
    lastReport = now;
    updateFpsChip();
    try {
      if (document.documentElement?.dataset) {
        document.documentElement.dataset.graphicsFps = String(
          Math.round(live.fps),
        );
      }
    } catch {
      // ignore DOM restrictions
    }
  }
  if (f3.on) {
    const sel = selectedIds();
    renderer.drawDebugPaths(sim, sel);
    f3.update(sim, map, ptr ? renderer.toTile(ptr[0], ptr[1]) : null, sel, now);
  }
  if (debug) {
    dbg.textContent = `${fpsText}\nunits ${sim.count} (alive ${sim.cb.alive[0]}+${sim.cb.alive[1]}), tick ${sim.tick}, hash ${sim.hash().toString(16)}\nzoom ${renderer.zoom}, graphics ${modeDisplayLabel()} fx ${FX_LABELS[adaptiveState.effectQuality]} scale ${adaptiveState.scale.toFixed(2)} res ${renderer.effectiveResolution.toFixed(2)} refresh ${refreshHz}, light ${sim.daylight}, moving ${sim.moving.reduce((a, b) => a + b, 0)}, audio ${audioState()}, persisted ${persisted}`;
  }
  requestAnimationFrame(frame);
}

// --- overlays ---
function recordAchWin(): void {
  if (isTownNode || !campaign || !campaignId) return;
  const ms = (
    campaign.nodes as { kind?: string; act?: number; id: string }[]
  ).filter((n) => n.kind === "mission" && n.act === missionAct);
  const last = ms.length > 0 && ms[ms.length - 1].id === campaignId;
  const [up, size] = army();
  achWin(campaignId, missionAct, last, up === size, sim.cb.gold[0] ?? 0);
  if (last && missionAct === 4)
    achCampaign(
      ["easy", "medium", "hard"][crec?.progress.difficulty ?? 1] ?? "medium",
      ["warrior", "mage", "archer", "necromancer"][activeChar?.cls ?? 0] ??
        "warrior",
    );
}
let toastTimer = 0;
function toast(msg: string, action?: { label: string; run: () => void }): void {
  if (!action && /^(?:🚪\s*)?Entering\b/i.test(msg.trim())) return;
  clearTimeout(toastTimer);
  const t = $("toast");
  t.textContent = msg + " ";
  if (action) {
    const b = document.createElement("button");
    b.textContent = action.label;
    b.onclick = action.run;
    t.append(b);
  }
  t.hidden = false;
  if (!action) toastTimer = window.setTimeout(() => (t.hidden = true), 3000);
}
onGrailDiscovery((res) => {
  const line = grailFeedLine(res);
  if (!line) return;
  const now = typeof performance === "undefined" ? Date.now() : performance.now();
  const last = grailNotifiedAt.get(res.entry.key);
  if (last !== undefined && now - last < 1200) return;
  grailNotifiedAt.set(res.entry.key, now);
  if (grailNotifiedAt.size > 64) {
    for (const [key, at] of grailNotifiedAt) {
      if (now - at > 10_000) grailNotifiedAt.delete(key);
    }
  }
  // Desktop: one gold row in the bottom-left loot feed. Compact phones hide
  // that feed (RB-04), so the same rare notice falls back to the toast slot.
  if (dropLog.enabled) dropLog.pushGrail(line.text);
  else toast(line.text);
});
function openPanel(
  title: string,
  body: string,
  restart = false,
  zoneEventZone: string | null = null,
): void {
  hideTip();
  $("panel-title").textContent = title;
  $("panel-body").textContent = body;
  $("panel-choices").replaceChildren();
  $("panel-restart").hidden = !restart;
  $("panel").hidden = false;
  // The zone arrival banner sits in the same strip as the panel head, so it would print
  // twice over the event text; the panel wins.
  const zoneBanner = document.getElementById("zone-banner");
  if (zoneBanner) zoneBanner.hidden = true;
  if (zoneEventZone) panelDismisser.openZonePanel(zoneEventZone);
  else panelDismisser.clear();
}
const panelDismisser = createPanelDismisser($("panel"), () => {
  $("panel").hidden = true;
  stopDialogueVoice();
  setDialogueDucking(false);
});
$("panel-close").onclick = () => panelDismisser.dismiss();
// Capture phase so a zone card eats Escape before it reaches the pause menu,
// and outside clicks reach the world (no stopPropagation) so an attack still
// lands when the same click dismisses the card (N1).
window.addEventListener(
  "keydown",
  (event) => {
    if (panelDismisser.handleKeyDown(event)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);
document.addEventListener(
  "pointerdown",
  (event) => {
    panelDismisser.handlePointerDown(event);
  },
  true,
);
$("panel-restart").onclick = () => location.reload();
$("btn-credits").onclick = () => openPanel(S.credits, S.creditsBody);

const isIos =
  /iphone|ipad|ipod/i.test(nav.userAgent) ||
  (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
const installMode = window.matchMedia("(display-mode: standalone)");
const installButton = $("btn-install") as HTMLButtonElement;
const install = createInstallController({
  standalone: () => installMode.matches || nav.standalone === true,
  render: ({ hidden, disabled }) => {
    installButton.hidden = hidden;
    installButton.disabled = disabled;
    installButton.setAttribute("aria-busy", String(disabled));
  },
  instructions: () =>
    openPanel(S.installTitle, isIos ? S.installIos : S.installOther),
});
onDeferredInstall = (e) => install.defer(e);
if (earlyInstallPrompt) install.defer(earlyInstallPrompt);
window.addEventListener("appinstalled", () => install.installed());
installMode.addEventListener("change", install.refresh);
window.addEventListener("pageshow", install.refresh);
document.addEventListener("visibilitychange", install.refresh);
installButton.onclick = () => void install.activate();

// A new worker takes over at once (src/sw.ts), so an open mission is told about it instead of silently
// keeping the old build: the banner asks for a reload and the update applies itself once the tab is hidden.
registerWorker();
mountUpdateBanner();

document.title = S.title;
const WASD_HINT_COMBAT =
  "WASD moves hero; click or hold LMB to attack or interact; RMB casts skill. Space recenter; I opens Hero.";
const WASD_HINT =
  "WASD moves hero; click or hold LMB to steer. Wheel zooms. Space recenter.";
function syncHintText(): void {
  if (!matchMedia("(pointer: fine)").matches) {
    $("hint").textContent = combatMode ? S.hintCombat : S.hint;
    return;
  }
  if (inputController.getControlMode() === "wasd") {
    $("hint").textContent = combatMode ? WASD_HINT_COMBAT : WASD_HINT;
  } else {
    $("hint").textContent = combatMode ? S.desktopHintCombat : S.desktopHint;
  }
}
syncHintText();
$("cmds").hidden = !combatMode;
$("quick").hidden = !combatMode;
$("stats").hidden = !combatMode;
for (const [id, text] of Object.entries(S.buttons)) {
  if (!id.endsWith("-on")) $(id).textContent = text;
}
$("btn-sound").textContent = sfxOn ? S.sfxOn : S.sfxOff;
toggle("btn-sound", !sfxOn);
$("btn-music").textContent = musicOn ? S.musicOn : S.musicOff;
toggle("btn-music", musicOn);
$("btn-force").textContent = S.force[0];
if (!combatMode)
  for (const id of ["btn-loose", "btn-force"]) $(id).hidden = true;
const isConnectedWorldMap = Boolean(
  loadedMission?.doc.zones &&
  loadedMission.doc.zones.length > 1 &&
  loadedMission.doc.waypoints?.length,
);
$("btn-missions").textContent = campaign
  ? isConnectedWorldMap
    ? "Waypoints"
    : S.shell.toMap
  : S.mission.open;
$("btn-missions").onclick = campaign
  ? isConnectedWorldMap
    ? () => triggerWaypointTravel()
    : () => void toMap()
  : showMissionMenu;
const btnSaveExit = document.getElementById("btn-save-exit");
if (btnSaveExit) {
  btnSaveExit.onclick = () => requestSaveAndExit();
}
const btnQuestsEl = document.getElementById("btn-quests");
if (btnQuestsEl) {
  btnQuestsEl.onclick = () => {
    toggleQuestLog();
  };
}
$("btn-saves").textContent = S.save.open;
$("btn-saves").onclick = () => {
  if (!saveUi.open) closeCompetingModals();
  saveUi.toggle();
};
const btnControls = document.getElementById(
  "btn-controls",
) as HTMLButtonElement | null;
function updateControlModeUI(): void {
  const mode = inputController.getControlMode();
  syncHintText();
  if (btnControls) {
    btnControls.textContent = mode === "wasd" ? "WASD" : "Mouse";
    tipOn(
      btnControls,
      mode === "wasd"
        ? "Controls: WASD (move hero) + Mouse. Click for Mouse mode."
        : "Controls: Mouse (classic RTS) + Arrows. Click for WASD mode.",
    );
    btnControls.classList.toggle("on", mode === "wasd");
  }
}
if (btnControls) {
  btnControls.onclick = () => {
    const next = inputController.getControlMode() === "wasd" ? "mouse" : "wasd";
    inputController.setControlMode(next);
    d2Controller.reset();
    try {
      localStorage.setItem("thornvael.controls", next);
    } catch {}
    updateControlModeUI();
    toast(
      next === "wasd" ? "Controls: WASD & Mouse" : "Controls: Mouse (Classic)",
    );
  };
  updateControlModeUI();
}
$("btn-hero").hidden = !heroPresent;
tipOn($("btn-hero"), S.tips["btn-hero"]);

/** `?hero=mage,f,hard` skips the creation sheet (tests, links); otherwise the game waits on it. */
function startHero(): void {
  const begin = (cls: number, female: boolean, diff: number): void => {
    createHero(sim, 0, cls, female, diff);
    // The HUD name plate leads with the entered character name (CB4-Q1);
    // bare-link starts have no active character and keep the class fallback.
    if (sim.hero && activeChar?.name) sim.hero.name = activeChar.name;
    if (telemetry.enabled) {
      telemetry.event("session_start", {
        value: diff,
        detail: `class=${cls},gender=${female ? "f" : "m"},difficulty=${diff}`,
        zone: loadedMission?.doc.name ?? "unknown",
      });
    }
    const dl = difficultyLine("on_select", diff);
    if (dl) toast(dl);
    if (params.has("gold")) {
      const g = Number.parseInt(params.get("gold")!, 10);
      if (!Number.isNaN(g) && g > 0) {
        sim.cb.gold[0] = (sim.cb.gold[0] ?? 0) + g;
      }
    }
    renderer.resetAnimation(sim);
    if (sim.hero) {
      for (const stack of sim.hero.inv) discoverItem(stack.item, sim);
      for (const id of sim.hero.eq) if (id >= 0) discoverItem(id, sim);
    }
    if (!savedSlots) {
      const heal = ITEM_BASE + itemId("Healing Draught");
      const mana = ITEM_BASE + itemId("Mana Draught");
      slots =
        cls === 1 || cls === 3
          ? [0, 4, 7, 1, 19, 20, 11, mana, heal]
          : [7, 19, 11, 15, 17, -1, -1, -1, heal];
      buildQuick();
    }
    userPause = false;
    selectAll();
  };
  if (campaign && crec) {
    // The hero was picked on the shell; later nodes bring the hero along (applied before the first tick).
    begin(crec.hero.cls, crec.hero.female, crec.progress.difficulty);
    waivePurse(
      sim,
      crec.progress.townVisits,
      Boolean(crec.progress.purseClaimed),
    );
    if (crec.carry && applyCarryover(sim, crec.carry) >= 0) {
      const kept = crec.carry.slots;
      if (kept && kept.length === slots.length && kept.every(validSlot))
        slots = kept.slice(); // the quick row follows the hero from node to node
      buildQuick();
      heroUi.refresh(true);
      updateStats();
    }
    // A node starts at the door of its stitched-world zone (the town centre for a town node).
    // Explicit ?spawnX/?spawnY still wins; a resumed save keeps the hero where it was saved.
    let spawn: { x: number; y: number } | null = null;
    if (params.has("spawnX") && params.has("spawnY")) {
      const sx = Number.parseFloat(params.get("spawnX")!);
      const sy = Number.parseFloat(params.get("spawnY")!);
      if (!Number.isNaN(sx) && !Number.isNaN(sy)) spawn = { x: sx, y: sy };
    } else if (!resumed && campaign && campaignId && loadedMission?.doc.zones?.length) {
      try {
        spawn = spawnTileForNode(loadedMission.doc, actOf(nodeOf(campaign, campaignId)), nodeOf(campaign, campaignId));
      } catch {
        // A node with no zone keeps the map's own hero position.
      }
    }
    if (spawn) {
      const hid = sim.hero?.id ?? 0;
      sim.x[hid] = sim.tx[hid] = sim.cb.px[hid] = (spawn.x + 0.5) * FP;
      sim.y[hid] = sim.ty[hid] = sim.cb.py[hid] = (spawn.y + 0.5) * FP;
      // Arriving on a road tile is not walking through it: keep exits asleep until
      // the hero steps clear, or a door-arrival would bounce straight back.
      exitArmed = false;
      exitArmAt = { x: spawn.x + 0.5, y: spawn.y + 0.5 };
      let placed = 0;
      for (let u = 0; u < sim.count; u++) {
        if (
          u === hid ||
          sim.team[u] !== 0 ||
          sim.hidden[u] ||
          sim.cb.hp[u] <= 0
        )
          continue;
        const a = (placed * 2.4) % (Math.PI * 2);
        sim.x[u] =
          sim.tx[u] =
          sim.cb.px[u] =
            sim.x[hid] + Math.round(Math.cos(a) * 1.2 * FP);
        sim.y[u] =
          sim.ty[u] =
          sim.cb.py[u] =
            sim.y[hid] + Math.round(Math.sin(a) * 1.2 * FP);
        placed++;
      }
      renderer.centerOn(spawn.x, spawn.y);
    }
    if (isTownNode && (params.has("tpReturn") || crec.progress.townPortal)) {
      toast(
        `🌀 Blue Town Portal opened! Press [${keybindManager.getBinding("townPortal").key}] to return to the wilderness.`,
      );
    }
    renderer.resetAnimation(sim);
    return;
  }
  const raw = params.get("hero");
  if (raw !== null) {
    const p = raw.split(",").map((s) => s.trim().toLowerCase());
    const d = ["easy", "medium", "hard", "hell"].indexOf(p[2] ?? "medium");
    begin(
      p[0] === "mage"
        ? 1
        : p[0] === "necromancer"
          ? 3
          : p[0] === "archer"
            ? 2
            : 0,
      p[1] === "f" || p[1] === "female",
      d < 0 ? 1 : d,
    );
    if (activeChar?.hero) {
      // A hero that has played before keeps its level, gear and spells in every skirmish; the purse is this game's.
      const co = characterCarry(activeChar, {
        progress: undefined as never,
        shopSeed: 1,
      });
      if (co && applyCarryover(sim, { ...co, gold: sim.cb.gold[0] }) >= 0) {
        const kept = co.slots;
        if (kept && kept.length === slots.length && kept.every(validSlot))
          slots = kept.slice();
        buildQuick();
        heroUi.refresh(true);
        updateStats();
      }
    }
    return;
  }
  userPause = true;
  heroUi.showCreate(begin);
}

bootMark("terrain-art-start");
loadingScreen?.setStatus("Forging terrain & summoning cohort...", 62);
void renderer
  .init(sim)
  .then(async () => {
    bootMark("renderer-ready");
    loadingScreen?.setStatus("Preparing spells & unsealing world...", 88);
    ensureLootOverlay();
    initAltButton();
    applyGraphicsState();
    if (combatMode) selectAll();
    if (missionError) toast(`${S.mission.loadFailed} ${missionError}`);
    refreshMarks();
    if (resumed) {
      if (telemetry.enabled)
        telemetry.event("load", {
          zone: campaignId ?? undefined,
          detail: loadId ?? "auto",
        });
      // Back exactly where the save was taken: no briefing, no hero creation, the same view.
      const ui = resumed.save.state.ui;
      if (sim.town.inside >= 0)
        sim.now({
          type: "town",
          op: "leave",
          town: Math.floor(sim.town.inside / ROLE_COUNT),
        });
      missionUi?.resync(sim);
      preloadKnownSpellAudio();
      renderer.zoom = ui.cam[2];
      renderer.camX = ui.cam[0];
      renderer.camY = ui.cam[1];
      renderer.clamp();
      ui.groups.forEach(
        (g, n) => n > 0 && n <= GROUP_COUNT && groups.set(n, g),
      );
      if (ui.slots.length === slots.length && ui.slots.every(validSlot))
        slots = ui.slots.slice();
      buildQuick();
      selected.clear();
      for (const i of ui.selected) selected.add(i);
      userPause = false;
      lastAutosave = sim.tick;
    } else if (missionUi && !seamlessEntry) {
      userPause = true;
      if (isTownNode) {
        // The Thornwick arrival scene plays once, on the first visit after Sunken Ford.
        if (thornwickArrival && crec) {
          crec.progress = setFlag(crec.progress, "town-thornwick-arrival", true);
          void saveRecord();
        }
        missionUi.playArrival(() =>
          heroPresent ? startHero() : (userPause = false),
        );
      } else {
        missionUi.briefing(() =>
          heroPresent ? startHero() : (userPause = false),
        );
      }
    } else if (heroPresent) {
      // Continuation entry (?resume=1): no briefing, and the spawn burst of
      // scripted beats arrives as dispatch cards, not modal dialogue (A1FIX 3).
      if (seamlessEntry) missionUi?.armSpawnDeferral();
      startHero();
    }
    preloadKnownSpellAudio();
    void saveUi.greet(resumed !== null);
    if (battle) {
      const a = [...Array(150).keys()];
      pending.push({
        type: "order",
        order: "swarm",
        ids: a,
        x: 38,
        y: map.h - 9,
      });
      pending.push({
        type: "order",
        order: "swarm",
        ids: a.map((i) => i + 150),
        x: 10,
        y: map.h - 9,
      });
    }
    lastNow = performance.now();
    renderer.resetAnimation(sim);
    renderViewScratch.selected = selected;
    renderViewScratch.box = boxDrag;
    renderViewScratch.ping = null;
    renderViewScratch.goal = questGoal;
    renderViewScratch.hover = hover;
    renderViewScratch.hoverUnit = hoveredUnit;
    renderViewScratch.aim = armed === "spell" ? aimView : null;
    renderViewScratch.paused = isSimPaused();
    syncIsoWorld();
    renderer.draw(sim, prevX, prevY, 1, renderViewScratch);
    drawIsoWorld(1);
    if (miniCanvas.classList.contains("large")) minimap.draw(sim, renderer.viewTiles(), selected);
    loadingScreen?.setStatus("Summoning all cohorts & attire...", 94);
    // The loading screen must not vanish while unit sheets, portraits or the loading art
    // itself are still being fetched: a sheet landing afterwards makes sprites pop in over
    // an already "ready" field.
    // Start the audio context/core SFX pool now so the first combat/death cues are decoded
    // before the player sees the field (no late fetches after the loading screen hides).
    unlock();
    await renderer.finishProgressiveLoading(sim, respawnFamiliesForAct(missionAct));
    await Promise.all([
      preloadKnownSpellAudio(),
      whenCoreAudioReady(8000),
      loadingScreen?.waitForArt() ?? Promise.resolve(),
      document.fonts?.ready ? document.fonts.ready.catch(() => undefined) : Promise.resolve(),
    ]);
    loadingScreen?.setStatus("Ready", 100);
    bootMark("first-frame");
    loadingScreen?.hide();
    // Hold the freshly preloaded sheets pinned briefly so respawned packs that appear in the
    // first seconds attach their real sprites; then hand them back to the normal LRU policy.
    window.setTimeout(() => renderer.releasePreloadPins(), 6000);
    renderer.startProgressiveLoading(sim);
    requestAnimationFrame(frame);
    installScrollAffordance();
    // Test and debug hook: deterministic access for the Playwright smoke test and the device bench.
    installDebugBridge({
      sim,
      queue,
      dropLog,
      itemDef: (id: number) => getItemDef(id),
      selected: () => [...selected],
      unitScreen: (i: number) => renderer.unitScreen(i),
      unitArt: (i: number) => renderer.unitArt(i),
      paket12Loaded: () => renderer.paket12Loaded(),
      dayNight: () => {
        const t = sim.tick + sim.dayOffset;
        return { clock: clockText(t), phase: dayPhase(t), daylight: sim.daylight };
      },
      nightLighting: () => {
        const dl = renderer.fxEngine.dynamicLighting;
        const d = sim.daylight;
        return {
          daylight: d,
          heroRadius: heroLightRadius(d),
          heroIntensity: heroLightIntensity(d),
          ambient: dl.computeAmbientColor(d),
          biome: dl.getBiome(),
          maxLights: dl.getMaxLights(),
          lightingEnabled: dl.isEnabled(),
        };
      },
      npcRoutines: () =>
        sim.towns.flatMap((t, ti) =>
          townNpcRoutineSnapshot(ti, t, map, renderer.getAmbientTimeSec(), sim.dayOffset),
        ),
      npcBubbles: () => renderer.npcBubbles(),
      setNpcRoutineFlags: (flags: Record<string, unknown> | null) => {
        debugRoutineFlags = flags;
        syncNpcRoutines();
        refreshMarks(false);
      },
      animation: (i: number) => renderer.animationPose(sim, i),
      audioDebug: () => audioDebugSnapshot(),
      bossPresentation: () => ({ key: activeBossKey, unit: activeBossUnit, phase: activeBossPhase }),
      step: (n = 1): number => {
        if (
          !userPause ||
          hidden ||
          !Number.isSafeInteger(n) ||
          n < 1 ||
          n > 125
        )
          throw new Error(
            "Diagnostic stepping requires an explicit pause and 1..125 steps",
          );
        for (let i = 0; i < n; i++) advanceStep();
        modalFrameDirty = true;
        return sim.tick;
      },
      previewArt: () => renderer.previewArt(),
      artMetrics: () => renderer.artMetrics(),
      setTelegraphs: (list: Parameters<typeof renderer.setBossTelegraphs>[0]) => renderer.setBossTelegraphs(list),
      vfx: () => renderer.vfx,
      feel: () => renderer.feel,
      stats: () => ({
        ...live,
        reportAtMs: lastReport,
        quality: renderer.quality,
        resolution: renderer.effectiveResolution,
        resolutionProfile: renderer.resolutionProfile,
        graphics: graphicsInfoText(),
        paused: hidden || userPause,
      }),
      tile: (x: number, y: number) => {
        const [sx, sy] = renderer.tileScreen(x, y);
        return [Math.round(sx), Math.round(sy)];
      },
      posTiles: (i: number) => [sim.x[i] / FP, sim.y[i] / FP],
      zoom: () => renderer.zoom,
      groups,
      speed: () => SPEEDS[speedIdx],
      centerOn: (x: number, y: number) => renderer.centerOn(x, y),
      paused: () => hidden || userPause,
      armed: () => armed,
      order: orderButton,
      spells: SPELLS,
      slots: () => slots,
      castSlot,
      armSpell,
      curSpell: () => curSpell,
      aim: () => aimView,
      openBook,
      spellbook: spellbookUi,
      activeRmbSpell: () => activeRmbSpell,
      setActiveRmb: (sid: number | null) => {
        activeRmbSpell = sid;
        if (sid !== null) activeRmbSkill = null;
        updateActiveSkillUI();
      },
      toggleAuto,
      heroUi,
      useItemSlot,
      mission: missionUi,
      townUi,
      saveUi,
      pauseMenu: () => pauseMenu,
      townTap,
      controls: () => inputController.getControlMode(),
      setControls: (mode: "wasd" | "mouse") => {
        inputController.setControlMode(mode);
        d2Controller.reset();
        try {
          localStorage.setItem("thornvael.controls", mode);
        } catch {}
        updateControlModeUI();
      },
      cameraFollow: () => cameraFollow,
      setCameraFollow: (on: boolean) => {
        cameraFollow = on;
      },
      gamepad: () => gamepadController,
      skillAssignment: () => skillAssignmentModal,
      d2rActionBar: () => d2rActionBarUi,
    });
  })
  .catch((e) => {
    console.error("renderer init failed", e);
    const msg = e instanceof Error ? e.message : String(e);
    if (loadingScreen) loadingScreen.showError(msg);
    else toast(`${S.mission.loadFailed} ${msg}`);
  });

if (telemetry.enabled) {
  installPlaytestBridge({
    readSnapshot: readPlaytestSnapshot,
    onAct: (keys: Partial<BotInput> | undefined) => applyAct(keys),
    onMoveTo: (x: number, y: number) => {
      if (!heroPresent || !alive(0)) return;
      // Exactly what a left-click on the ground does: a real, path-found move order.
      queue({ type: "move", ids: [0], x, y });
    },
    onProbe: (radius: number) => readPlaytestProbe(radius),
    onZonePopulation: (zoneId: string | undefined, group: number) =>
      readPlaytestZonePopulation(zoneId, group),
    useSkill: (index: number) => playtestUseSkill(index),
    castSpell: (id: number) => playtestCastSpell(id),
    hireMerc: (index: number) => playtestHireMerc(index),
    buyItems: (slots: number[]) => playtestBuyItems(slots),
    sellItems: (slots: number[]) => playtestSellItems(slots),
    pickupLoot: (radius?: number) => playtestPickupLoot(radius),
    spendStat: (attr: number) => playtestSpendStat(attr),
    rankClassSkill: (skillId: string) => playtestRankClassSkill(skillId),
    rankSpell: (id: number) => playtestRankSpell(id),
    equipItem: (id: number) => playtestEquipItem(id),
  });
}

// HUD: keep --hud-top just under the (possibly wrapped) top bar and --minimap-bottom under the minimap so quest tracker, objectives, minimap and #btn-alt never overlap.
{
  const barEl = document.querySelector<HTMLElement>(".bar");
  const miniEl = document.getElementById("minimap");
  const miniBtnEl = document.getElementById("btn-minimap-toggle");
  const hudEl = document.getElementById("gothic-hud");
  const sync = (): void => {
    if (barEl) {
      const r = barEl.getBoundingClientRect();
      document.documentElement.style.setProperty(
        "--hud-top",
        `${Math.ceil(r.bottom) + 6}px`,
      );
    }
    // Bottom HUD height drives the clearance for the docked dialogue, the
    // loot/grail feed and the toast slot (desktop 114px, compact phone ~55px).
    if (hudEl) {
      const hr = hudEl.getBoundingClientRect();
      if (hr.height > 0) {
        document.documentElement.style.setProperty(
          "--hud-h",
          `${Math.ceil(hr.height)}px`,
        );
      }
    }
    // The minimap is now a full-viewport transparent automap overlay, so anchor the ALT
    // button and compact quest tracker to the small zoom button instead of the canvas.
    const anchor = miniBtnEl ?? miniEl;
    if (anchor) {
      const mr = anchor.getBoundingClientRect();
      if (mr.height > 0) {
        document.documentElement.style.setProperty(
          "--minimap-bottom",
          `${Math.ceil(mr.bottom) + 6}px`,
        );
      }
    }
  };
  if (barEl || miniEl || miniBtnEl || hudEl) {
    sync();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(sync);
      if (barEl) ro.observe(barEl);
      if (hudEl) ro.observe(hudEl);
      if (miniBtnEl) ro.observe(miniBtnEl);
      else if (miniEl) ro.observe(miniEl);
    }
    window.addEventListener("resize", sync);
  }
}

// Phone HUD: fold the utility row and the extra bar buttons on small screens.
// The tracker opens collapsed on compact so the map stays visible (tap to expand).
initMobileHud({
  onOpenMenu: () => togglePauseMenu(),
  onCompactChange: (compact) => {
    // Phones start with the squad strip folded to one thin row (tap the chip to open).
    if (compact) squadBar.setCollapsed(true);
    if (compact && missionUi && !missionUi.isObjectivesCollapsed) {
      missionUi.toggleObjectives();
    }
  },
});
