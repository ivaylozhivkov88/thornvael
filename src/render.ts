import { Application, Container, Graphics, Particle, ParticleContainer, Sprite, Text, Texture } from 'pixi.js';
import { OverheadNameplateLayer } from './nameplate';
import { Terrain, TILE, type GameMap } from './map';
import type { AdventureObjectDef, WaypointDef } from './mapdoc';
import { loadTerrainArt, prepareScenery } from './terrain';
import { bootMark } from './boot-timeline';
import { Kind, type Fx } from './sim/combat';
import { SKILL_NAMES } from './sim/hero';
import { FP, TICKS_PER_SECOND, type Sim } from './sim/sim';
import { SPELLS, St } from './sim/spelldata';
import { S } from './strings';
import { getItemDef, Slot } from './sim/items';
import {
  UnitAtlas,
  UnitSprite,
  ALL_UNIT_ART,
  FAMILY_ART,
  EXTENDED_FAMILY_ART,
  bossSpriteDef,
  type UnitArt,
  type ExtendedMonsterArt,
  type HeroWeaponVisual,
  HERO_ARMOUR_TINTS,
  equipmentArmourTint,
  heroArtForClassVariant,
} from './sprites/units';
import {
  EnemyAnimSprite,
  type EnemyAnimAtlas,
  loadEnemyAnimAtlas as loadPaket6EnemyAtlas,
  enemyFamilyArt,
} from './sprites/enemy-anim';
import {
  BossAnimSprite,
  type BossAnimAtlas,
  loadBossAnimAtlas as loadPaket6BossAtlas,
  bossSlugForDataId,
} from './sprites/boss-anim';
import {
  Paket12AnimSprite,
  type Paket12Atlas,
  loadPaket12Atlas as loadPaket12AnimAtlas,
  getLoadedPaket12Atlas,
  releaseAllPaket12Atlases,
  loadedPaket12Units,
  PAKET12_DISPLAY_PX,
} from './sprites/paket12-anim';
import {
  paket12ActorForSimUnit,
  paket12ActorForNpcId,
  paket12MercByMercId,
  type Paket12ActorDef,
} from './data/paket12-actors';
import {
  paket20EnemyActorByFamily,
  paket20EnemyNeedsLegacy,
  paket20MercActorByUnit,
} from './sprites/paket20-enemy';
import { partyMercIds } from './party';
import { mercContent } from './missioncontent';
import { getSuperUniqueById } from './sim/super-uniques';
import { HelmetAtlas, helmetFormForItem } from './sprites/helmets';
import { classifyHeroWeaponKind, heroBodyAnimFor, resolveHeroBodyLayers, resolveHeroLayers, type HeroWeaponKind } from './sprites/hero16';
import { adaptHeroBodyLayers, isFocusOffhandName, resolveHeroGearLayers } from './sprites/hero-gear16';
import { isSpearWeapon } from './sprites/paket21-hero-layers';
import { preloadHeroBodySets } from './sprites/dir16-atlas';
import { loadAllExtraAtlases, type ExtraAtlases } from './sprites/extra-atlases';
import { DEFAULT_ATLAS_CONCURRENCY, DEFAULT_LOAD_TIMEOUT_MS, runWithPool } from './sprites/load-pool';
import { ArtPreview } from './sprites/preview';
import { SpellVfxLayer } from './sprites/spell-vfx-layer';
import { resolveAreaStatic, resolveSpellAura, resolveSpellClip } from './sprites/spell-vfx-atlas';
import { AtlasOverlayPass, type RenderBossTelegraph } from './render/atlas-overlays';
import {
  getTorchFlickerFrame,
  getBonfireFrame,
  getBannerFrame,
  getWaterWheelFrame,
  getCauldronFrame,
  getSmokeColumnFrame,
  isDungeonBiome,
} from './art-wave3';
export {
  getTorchFlickerFrame,
  getBonfireFrame,
  getBannerFrame,
  getWaterWheelFrame,
  getCauldronFrame,
  getSmokeColumnFrame,
  isDungeonBiome,
};
import { CombatAnimation, type AnimationPose } from './sprites/combat-animation';
import {
  CORPSE_VISUAL,
  HIT_REACTION,
  HitReactionSystem,
  MovementSmoother,
  corpseVisualAlpha,
  createHitReactionPose,
  createSmoothPoint,
  type HitReactionPose,
  type SmoothPoint,
} from './sprites/combat-smoothness';
import { VfxSystem } from './vfx';
import { CombatFeelSystem, HIT_STOP } from './feel';
import { AestheticVfxSystem, detectBiomeFromMap, type BiomeWeatherType, type BiomeAct } from './aesthetic-vfx';
import { isReducedMotionActive, updateAtmosphere } from './atmosphere';
import { AtmosphereLayers } from './atmosphere-layers';
import { GrassLayer } from './grass-layer';
import { WaterLayer } from './water-layer';
import { UnitShadowsLayer } from './unit-shadows';
import { FxEngine, type HitEventInput, type ShakeVector, type WeatherKind } from './fx';
import { MAX_ZOOM, MIN_ZOOM, RenderCameraController } from './render/camera-controller';
import { TerrainChunkCache } from './render/chunk-cache';
import { LightingPass, SHRINE_COLORS, type LightingPassRenderParams } from './render/lighting-pass';
import { LruVramManager, estimateTextureBytes, type VramStats } from './render/vram-manager';
import {
  BOSS_ANIM_DISPLAY_SCALE,
  ENEMY_ANIM_DISPLAY_SCALE,
  FAMILY_LEGACY_SCALE_MULT,
  KIND_RENDER_SCALE,
  QUEST_MARKER_FONT_SIZE,
  npcLabelBaseY,
  questMarkerY,
} from './render/scale-constants';
import {
  BUFF_COLOR,
  drawGlint,
  ELEM_COLOR,
  type Burst,
  type FamilyVisualDef,
  type PingState,
  type WorldViewOverlay,
  renderCorpseMarks,
  renderDestructiblePropsAndHeroTorch,
  renderFxEngineWorldLayers,
  renderLootAndShrines,
  renderProjectilesAndBursts,
  renderScreenOverlays,
  renderSelectionAndHover,
  renderShorelineFoam,
  renderTownArchitecture,
  renderUnitIndicators,
} from './render/world-overlays';

export { MAX_ZOOM, MIN_ZOOM, type RenderBossTelegraph };

interface DustPuffSlot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  born: number;
  lifeMs: number;
  color: number;
}

interface SwingTrailSlot {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: number;
  born: number;
  lifeMs: number;
}

export function getHeroWeaponVisual(itemDef?: { name: string; cls?: number } | null): HeroWeaponVisual {
  if (!itemDef) return 'sword';
  const name = itemDef.name.toLowerCase();
  if (name.includes('bow') || name.includes('arbalest') || name.includes('arrow') || name.includes('crossbow') || name.includes('windpiercer')) return 'bow';
  if (name.includes('staff') || name.includes('wand') || name.includes('siphon') || name.includes('focus') || (itemDef.cls === 2 && !name.includes('dagger'))) return 'staff';
  return 'sword';
}

export function classifyHeroWeapon(itemDef?: { name: string; cls?: number } | null): HeroWeaponKind {
  return classifyHeroWeaponKind(itemDef);
}

export function getHeroArmorVisualTier(itemDef?: { name: string; tier?: number } | null): number {
  if (!itemDef) return 0;
  const name = itemDef.name.toLowerCase();
  if (name.includes('astral') || name.includes('star') || name.includes('meteorite') || name.includes('celestial') || name.includes('aether')) return 5;
  if (name.includes('gilded') || name.includes('gothic') || name.includes('warlord') || name.includes('dragon') || ((itemDef.tier ?? 0) >= 5 && name.includes('plate'))) return 4;
  if (name.includes('scale') || name.includes('brigandine') || itemDef.tier === 3) return 2;
  if (name.includes('plate') || name.includes('cuirass') || itemDef.tier === 4) return 3;
  if (name.includes('chain') || name.includes('mail') || itemDef.tier === 2) return 1;
  return 0;
}

function resolveFxBiomeName(biomeOrAct: BiomeWeatherType | BiomeAct | number | string): string {
  if (typeof biomeOrAct === 'number') {
    if (biomeOrAct === 2) return 'desert';
    if (biomeOrAct === 3) return 'crypt';
    if (biomeOrAct === 4) return 'caldera';
    return 'marsh';
  }
  const key = biomeOrAct.trim().toLowerCase();
  if (key === 'swamp') return 'marsh';
  if (key === 'caves') return 'crypt';
  if (key === 'hell' || key === 'volcanic') return 'caldera';
  return key || 'forest';
}

function biomeToDefaultWeather(biome: string): WeatherKind {
  switch (biome) {
    case 'marsh':
      return 'rain';
    case 'desert':
      return 'dust';
    case 'crypt':
      return 'fog';
    case 'caldera':
      return 'ash';
    case 'highlands':
      return 'snow';
    default:
      return 'clear';
  }
}

const DIR_COS = Array.from({ length: 16 }, (_, k) => Math.cos((k * Math.PI) / 8));
const DIR_SIN = Array.from({ length: 16 }, (_, k) => Math.sin((k * Math.PI) / 8));
const TEAM_TINT = [0x7ab8ff, 0xff6a5a];
const HERO_TINT = 0xffd86a;
/** Tint and size per unit kind; monsters are told apart by colour and size until the art pipeline arrives. */
const KIND_LOOK: Record<number, { tint?: number; scale: number }> = {
  // Hero, mercenaries, townsfolk and humanoid foes share ~52-57 px on-screen height.
  [Kind.Warrior]: { scale: KIND_RENDER_SCALE[Kind.Warrior]! },
  [Kind.Archer]: { scale: KIND_RENDER_SCALE[Kind.Archer]! },
  [Kind.Hero]: { tint: HERO_TINT, scale: KIND_RENDER_SCALE[Kind.Hero]! },
  [Kind.Mage]: { tint: 0xc9a0ff, scale: KIND_RENDER_SCALE[Kind.Mage]! },
  [Kind.Gnoll]: { tint: 0xc4a35a, scale: KIND_RENDER_SCALE[Kind.Gnoll]! },
  [Kind.Golem]: { tint: 0xa8a8b0, scale: KIND_RENDER_SCALE[Kind.Golem]! },
  [Kind.Imp]: { tint: 0xff7a3a, scale: KIND_RENDER_SCALE[Kind.Imp]! },
};

/** Distinct battlefield proportions, 3-layer color harmonies and silhouette ornaments for all 41 monster families. */
export const FAMILY_VISUALS: Readonly<Record<string, FamilyVisualDef>> = {
  // Batch A (Act 1 — Marsh / Woods)
  'briar-hound': { scaleX: 1.04, scaleY: 0.84, tints: [0xb83b2a, 0x6e4e32, 0x9c7a44], auraColor: 0xc85a32, ornament: 'spines' },
  'flintback': { scaleX: 1.32, scaleY: 1.18, tints: [0x5c8a58, 0x7a8288, 0x989e94], auraColor: 0x7a9a72, ornament: 'shell' },
  'mire-wisp': { scaleX: 0.86, scaleY: 0.96, tints: [0x38e8c8, 0x2aa8d8, 0x90fff0], auraColor: 0x40f0d0, ornament: 'wisp' },
  'ruin-mite': { scaleX: 0.82, scaleY: 0.72, tints: [0xd46a28, 0x8a5836, 0xc89a52], auraColor: 0xd47a38, ornament: 'scarab' },
  'thorn-boar': { scaleX: 1.16, scaleY: 0.94, tints: [0x8c3828, 0x5c402c, 0xd8c8a8], auraColor: 0xa85838, ornament: 'spines' },
  'quill-fiend': { scaleX: 0.95, scaleY: 1.0, tints: [0xd83848, 0x784838, 0xe8b050], auraColor: 0xe04848, ornament: 'spines' },
  'fallen-shaman': { scaleX: 1.02, scaleY: 1.08, tints: [0xe03020, 0xd8c8a0, 0xff9830], auraColor: 0xff6820, ornament: 'totem' },

  // Batch B (Act 1/2 — Forest / Coast)
  'glasswing': { scaleX: 0.9, scaleY: 1.04, tints: [0x60e0ff, 0x98d8ff, 0xe0ffff], auraColor: 0x70e8ff, ornament: 'wisp' },
  'rootbound': { scaleX: 1.42, scaleY: 1.48, tints: [0x48a840, 0x6e5034, 0x5c8838], auraColor: 0x58b848, ornament: 'treant' },
  'cinderling': { scaleX: 0.84, scaleY: 0.86, tints: [0xff5818, 0x583830, 0xffc840], auraColor: 0xff6820, ornament: 'forge' },
  'gloom-stag': { scaleX: 1.08, scaleY: 1.2, tints: [0x8868d8, 0x483c68, 0xc8d8f8], auraColor: 0x9878e8, ornament: 'antlers' },
  'salt-crab': { scaleX: 1.3, scaleY: 0.96, tints: [0xe05848, 0x5898a8, 0xd8a888], auraColor: 0x58b8c8, ornament: 'shell' },
  'fetish-blowdart': { scaleX: 0.78, scaleY: 0.8, tints: [0x78e838, 0xd8c898, 0x987040], auraColor: 0x78e838, ornament: 'totem' },
  'witch-doctor': { scaleX: 1.04, scaleY: 1.14, tints: [0x9848d8, 0x48c878, 0xe8d8a8], auraColor: 0x58d888, ornament: 'totem' },

  // Batch C (Act 2 — Desert / Dunes)
  'hollow-knight': { scaleX: 1.08, scaleY: 1.12, tints: [0x48b8c8, 0x687482, 0x98a8b8], auraColor: 0x58c8d8, ornament: 'crown' },
  'spore-matron': { scaleX: 1.12, scaleY: 1.08, tints: [0xc858b8, 0x68a848, 0x98d860], auraColor: 0x88d858, ornament: 'astral' },
  'dune-lurker': { scaleX: 1.06, scaleY: 0.88, tints: [0xd89838, 0xa87c48, 0xe8c478], auraColor: 0xd8a040, ornament: 'spines' },
  'storm-kite': { scaleX: 0.96, scaleY: 1.08, tints: [0x4898ff, 0x485888, 0xffd858], auraColor: 0x58a8ff, ornament: 'storm' },
  'basalt-brute': { scaleX: 1.54, scaleY: 1.5, tints: [0xff7828, 0x48444c, 0x686268], auraColor: 0xff8030, ornament: 'forge' },
  'sand-raider': { scaleX: 1.04, scaleY: 1.06, tints: [0xd83828, 0xc8a468, 0xe8d098], auraColor: 0xe09838, ornament: 'none' },
  'dune-scarab': { scaleX: 1.14, scaleY: 0.84, tints: [0x38d8e8, 0x387888, 0xe8c048], auraColor: 0x48e0ff, ornament: 'scarab' },
  'claw-viper': { scaleX: 1.04, scaleY: 1.16, tints: [0x28c868, 0xd8b040, 0x489858], auraColor: 0x38d878, ornament: 'serpent' },
  'dune-beast': { scaleX: 1.16, scaleY: 1.02, tints: [0xb83828, 0x987040, 0xd4a458], auraColor: 0xc87838, ornament: 'spines' },
  'maggot-swarm': { scaleX: 1.04, scaleY: 0.78, tints: [0x98e838, 0x789848, 0xb8d870], auraColor: 0x98e838, ornament: 'scarab' },

  // Batch D (Act 3 — Bog / Crypt / Mountain)
  'lantern-eel': { scaleX: 0.94, scaleY: 1.1, tints: [0xffe848, 0x286898, 0x48d8ff], auraColor: 0x48e0ff, ornament: 'wisp' },
  'ash-weaver': { scaleX: 1.04, scaleY: 1.12, tints: [0xff5820, 0x686068, 0xffa838], auraColor: 0xff6828, ornament: 'forge' },
  'pale-burrower': { scaleX: 1.1, scaleY: 0.92, tints: [0xd82838, 0xb8b0a8, 0xe8e2d8], auraColor: 0xd84848, ornament: 'spines' },
  'ironbark': { scaleX: 1.56, scaleY: 1.64, tints: [0x38e878, 0x687078, 0x586458], auraColor: 0x48e888, ornament: 'treant' },
  'rift-moth': { scaleX: 0.98, scaleY: 1.1, tints: [0xe058ff, 0x583888, 0x98c8ff], auraColor: 0xd868ff, ornament: 'astral' },
  'greater-mummy': { scaleX: 1.18, scaleY: 1.24, tints: [0x48e868, 0xd8b048, 0xd8cfb8], auraColor: 0x58e878, ornament: 'mummy' },
  'hollow-king': { scaleX: 1.26, scaleY: 1.32, tints: [0x48c8ff, 0x586880, 0xffd860], auraColor: 0x58d0ff, ornament: 'crown' },
  'wendigo-bruiser': { scaleX: 1.48, scaleY: 1.44, tints: [0x68d8ff, 0x98b8d0, 0xe8f4ff], auraColor: 0x78e0ff, ornament: 'antlers' },

  // Batch E (Act 4 — Highland / Citadel / Cinderforge)
  'crowned-maw': { scaleX: 1.2, scaleY: 1.12, tints: [0xe82838, 0x782828, 0xe8d8b0], auraColor: 0xe83838, ornament: 'crown' },
  'frost-bell': { scaleX: 1.08, scaleY: 1.18, tints: [0x78e8ff, 0xa8b8c8, 0xd8f0ff], auraColor: 0x88f0ff, ornament: 'bell' },
  'silt-colossus': { scaleX: 1.66, scaleY: 1.64, tints: [0x38a8ff, 0xd8b060, 0xb89868], auraColor: 0x48b8ff, ornament: 'crown' },
  'redglass-drake': { scaleX: 1.3, scaleY: 1.26, tints: [0xff2838, 0x981828, 0xffb838], auraColor: 0xff4828, ornament: 'drake' },
  'night-orchard': { scaleX: 1.12, scaleY: 1.18, tints: [0xb858ff, 0x382858, 0xd8c8f8], auraColor: 0xc868ff, ornament: 'astral' },
  'stormtree': { scaleX: 1.58, scaleY: 1.64, tints: [0x48d8ff, 0x484c58, 0x98e8ff], auraColor: 0x58e0ff, ornament: 'storm' },
  'doom-knight': { scaleX: 1.24, scaleY: 1.28, tints: [0xff2828, 0x383842, 0xd86828], auraColor: 0xff3828, ornament: 'crown' },
  'cinderhorn': { scaleX: 1.34, scaleY: 1.32, tints: [0xff4818, 0x682420, 0xffd048], auraColor: 0xff5820, ornament: 'drake' },
  'anvilmaw-smith': { scaleX: 1.62, scaleY: 1.56, tints: [0xff6818, 0x785838, 0xffc848], auraColor: 0xff7820, ornament: 'forge' },
};

/** Colours of the status pips drawn over a unit, indexed by status id. */
export const STATUS_COLORS = [0xffe070, 0x70c8ff, 0xffffff, 0x6a8cff, 0x7cd14a, 0xff7a2a, 0x9a9a9a, 0xb070c0];
export const QUALITY_NAMES = ['Low', 'Medium', 'High'] as const;
const TOPPLE_MS = 260;
const DEAD_TINT = 0x6a5a55;

function unitTexture(): Texture {
  const cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 42;
  const g = cv.getContext('2d')!;

  g.fillStyle = 'rgba(0, 0, 0, 0.45)';
  g.beginPath();
  g.ellipse(16, 38, 12, 4, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = '#2563eb';
  g.beginPath();
  g.moveTo(10, 16);
  g.lineTo(7, 34);
  g.lineTo(25, 34);
  g.lineTo(22, 16);
  g.closePath();
  g.fill();

  g.fillStyle = '#dce6f2';
  g.fillRect(10, 15, 12, 16);
  g.fillStyle = '#ffffff';
  g.fillRect(11, 16, 3, 14);

  g.fillStyle = '#b8c7db';
  g.beginPath();
  g.arc(16, 11, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#111827';
  g.fillRect(13, 11, 6, 2);
  g.fillStyle = '#ffd23d';
  g.fillRect(15, 4, 2, 4);

  g.fillStyle = '#2563eb';
  g.beginPath();
  g.moveTo(7, 18);
  g.lineTo(13, 18);
  g.lineTo(10, 29);
  g.closePath();
  g.fill();
  g.lineWidth = 1.2;
  g.strokeStyle = '#ffd23d';
  g.stroke();

  g.fillStyle = '#ffffff';
  g.fillRect(23, 7, 2, 18);
  g.strokeStyle = '#b8c7db';
  g.lineWidth = 0.5;
  g.strokeRect(23, 7, 2, 18);
  g.fillStyle = '#ffd23d';
  g.fillRect(21, 23, 6, 2);
  g.fillRect(23, 25, 2, 3);
  g.beginPath();
  g.arc(24, 29, 1.5, 0, Math.PI * 2);
  g.fill();

  return Texture.from(cv);
}

export type View = WorldViewOverlay;

/** CAM-1: optional isometric view adapter (the main game runs in the iso camera for Act 1). */
export interface RenderViewAdapter {
  toTile(sx: number, sy: number): [number, number];
  pointScreen(fx: number, fy: number): [number, number];
  pointScreenInto(fx: number, fy: number, out: [number, number]): [number, number];
  tileScreen(tx: number, ty: number): [number, number];
  viewTiles(): { x0: number; y0: number; x1: number; y1: number };
  unitScreen(i: number): [number, number] | null;
}

export class Renderer {
  readonly app = new Application();
  readonly world = new Container();
  readonly nameplates = new OverheadNameplateLayer();
  private readonly rings = new Graphics();
  private readonly overlay = new Graphics();
  private readonly shots = new Graphics();
  private dustGraphics = new Graphics();
  private heroGearGraphics = new Graphics();
  private swingTrailGraphics = new Graphics();
  private unitAngles: Float32Array = new Float32Array(0);
  private wasAlive: boolean[] = [];
  private dustPuffs: DustPuffSlot[] = [];
  private dustPuffPool: DustPuffSlot[] = [];
  private swingTrails: SwingTrailSlot[] = [];
  private swingTrailPool: SwingTrailSlot[] = [];
  private readonly dbgGrid = new Graphics();
  private readonly dbgPath = new Graphics();
  private dbgBuilt = false;
  private marksLayers: Container[] = [];
  private bursts: Burst[] = [];
  private baseTint: number[] = [];
  private deathAt: (number | undefined)[] = [];
  private corpseSince: (number | undefined)[] = [];
  /** D2-style presentation state (never written back to Sim). */
  private moveSmooth?: MovementSmoother;
  private hitReactions?: HitReactionSystem;
  private reducedMotion = false;
  private readonly _moveScratch = createSmoothPoint();
  private readonly _hitRxScratch: HitReactionPose = createHitReactionPose();
  private fogTick = 0;
  quality = 2;
  /** Q152: resolution cap and adaptive multiplier applied on top of the device DPR. */
  private dprCap = 2;
  private resolutionScale = 1;
  private customResolution = false;
  private resizeHooked = false;
  private sprites: (Sprite | UnitSprite | EnemyAnimSprite | BossAnimSprite | Paket12AnimSprite)[] = [];
  private artStress = false;
  private baselineArtOnly = false;
  private artPreview?: ArtPreview;
  private artPreviewMode = false;
  private loadedAtlases: UnitAtlas[] = [];
  private atlasByArt = new Map<string, UnitAtlas>();
  private coreAtlasPromises = new Map<UnitArt, Promise<UnitAtlas | null>>();
  private failedCoreAtlases = new Set<UnitArt>();
  private heroArtId: UnitArt = 'hero';
  private lastSpawnTick = -1;
  private extendedAtlases = new Map<ExtendedMonsterArt, UnitAtlas>();
  private extendedAtlasPromises = new Map<ExtendedMonsterArt, Promise<UnitAtlas | null>>();
  private failedExtendedAtlases = new Set<ExtendedMonsterArt>();
  private activeExtendedArt = new Set<ExtendedMonsterArt>();
  private enemyAnimAtlases = new Map<string, EnemyAnimAtlas>();
  private enemyAnimPromises = new Map<string, Promise<EnemyAnimAtlas | null>>();
  private failedEnemyAnim = new Set<string>();
  private deferredEnemyFamilies = new Set<string>();
  private bossAnimAtlases = new Map<string, BossAnimAtlas>();
  private bossAnimPromises = new Map<string, Promise<BossAnimAtlas | null>>();
  private failedBossAnim = new Set<string>();
  private deferredBossSlugs = new Set<string>();
  /** Phase 3: 16-dir paket12 actor atlases (lazy, module-cached, keyed at load). */
  private paket12Promises = new Map<string, Promise<Paket12Atlas | null>>();
  private failedPaket12 = new Set<string>();
  /** T-044: sheets that did not block the first frame, loaded in idle background slices. */
  private deferredCore = new Set<UnitArt>();
  private deferredExtendedFamilies = new Set<string>();
  private backgroundLoadActive = false;
  private preloadPins: string[] = [];
  private holdPreloadPins = false;
  private pendingVramKeys = new Set<string>();
  private lastSim?: Sim;
  private animation?: CombatAnimation;
  private readonly pose: AnimationPose = { clip: 'stand', frame: 0, age: 0, finished: false, unresolved: false };
  private fogCv!: HTMLCanvasElement;
  private fogTex!: Texture;
  private fogImg!: ImageData;
  private fogBuf32!: Uint32Array;
  /** Smooth fog: per-tile current/target alpha (0..1), upsampled FOG_S times with smoothstep bilinear. */
  private fogS = 1;
  private fogCur!: Float32Array;
  private fogTgt!: Float32Array;
  private fogReady = false;
  private fogAnimating = false;
  private vignette?: Sprite;
  private fogSeen = -1;
  private fog!: Sprite;
  vfx?: VfxSystem;
  readonly feel: CombatFeelSystem;
  readonly aestheticVfx: AestheticVfxSystem;
  private atmosphereLayers?: AtmosphereLayers;
  private grassLayer?: GrassLayer;
  private waterLayer?: WaterLayer;
  private unitShadows?: UnitShadowsLayer;
  readonly fxEngine: FxEngine;
  private readonly fxGroundGfx = new Graphics();
  private readonly fxWorldGfx = new Graphics();
  private readonly fxAddGfx = new Graphics();
  /** T-024: additive spell sheets, drawn above units; fed by the existing cast/area events. */
  private readonly spellVfxLayer = new SpellVfxLayer();
  private readonly gradeOverlay = new Graphics();
  private _camera?: RenderCameraController;
  private _lightingPass?: LightingPass;
  private _chunkCache?: TerrainChunkCache;
  private _atlasOverlay?: AtlasOverlayPass;
  private _vram?: LruVramManager;
  private extraAtlases: ExtraAtlases | null = null;
  private activeTelegraphs: readonly RenderBossTelegraph[] = [];
  private worldAdventureObjects: readonly AdventureObjectDef[] = [];
  private worldWaypoints: readonly WaypointDef[] = [];
  private prevUnitPx: Float32Array = new Float32Array(0);
  private prevUnitPy: Float32Array = new Float32Array(0);
  private prevUnitValid: Uint8Array = new Uint8Array(0);
  private readonly activeLootKeys = new Set<string>();
  private readonly seenLootKeys = new Set<string>();
  private pingState: PingState = { lastPingX: Number.NaN, lastPingY: Number.NaN, lastPingAge: 2 };
  private currentBiomeName = 'forest';
  private currentRegionName = '';
  private currentWeather: WeatherKind = 'clear';
  private lastDrawNow = 0;
  private lastCastSid = -1;
  private contextLost = false;
  private contextTarget: EventTarget | null = null;
  private fallbackUnitTex?: Texture;
  private heroBodyPreloaded = false;
  // Reused per-frame outputs for the camera shake chain (A-12): the getters
  // allocate a fresh object each call and run on every rendered frame.
  private readonly rumbleVec: [number, number] = [0, 0];
  private readonly shakeVec: ShakeVector = { x: 0, y: 0, trauma: 0 };
  private readonly camOffset = { x: 0, y: 0 };
  private readonly _viewTiles = { x0: 0, y0: 0, x1: 0, y1: 0 };
  private readonly _hitEventScratch: HitEventInput = {
    x: 0,
    y: 0,
    dirX: 0,
    dirY: 0,
    damage: 0,
    maxHp: 1,
    isCrit: false,
    unitId: undefined,
    family: undefined,
  };
  private _lightingParams?: LightingPassRenderParams;

  private readonly onContextLost = (event: Event): void => {
    event.preventDefault();
    this.contextLost = true;
  };

  private readonly onContextRestored = (): void => {
    this.contextLost = false;
    // P0 #1: step down to low quality and release any offscreen enemy/boss atlases
    // before re-uploading textures so we don't trigger another VRAM/context-loss loop.
    if (this.quality > 0) this.quality = 0;
    this.releaseUnusedEnemyAnimAtlases([]);
    this.releaseUnusedBossAnimAtlases([]);
    this.reloadGpuTextures();
    this.updateChunks();
    this.setQuality(this.quality);
    if (this.app?.renderer && typeof window !== 'undefined') {
      try {
        this.app.renderer.resize(window.innerWidth, window.innerHeight);
      } catch {
        // keep existing dimensions if resize is unsupported
      }
    }
    if (this.app?.renderer) {
      try {
        this.app.render();
      } catch {
        // ignore if renderer is not active
      }
    }
  };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly map: GameMap,
  ) {
    this.swingTrailGraphics.blendMode = 'add';
    this.fxAddGfx.blendMode = 'add';
    this.gradeOverlay.eventMode = 'none';
    this.feel = new CombatFeelSystem(map.w, map.h);
    this.aestheticVfx = new AestheticVfxSystem();
    const detected = detectBiomeFromMap('', map.terrain);
    this.aestheticVfx.setBiome(detected);
    this.currentBiomeName = resolveFxBiomeName(detected);
    this.currentWeather = biomeToDefaultWeather(this.currentBiomeName);
    this.fxEngine = new FxEngine({
      quality: this.quality === 0 ? 'low' : 'high',
      reducedMotion: isReducedMotionActive(),
    });
    this.fxEngine.dynamicLighting.setBiome(this.currentBiomeName);
    this.fxEngine.regionGrade.setContext({
      biome: this.currentBiomeName,
      weather: this.currentWeather,
      daylight: 255,
    });
    this.fxEngine.regionGrade.snapToTarget();
    this.ensureCamera();
    this.ensureLightingPass();
    this.ensureChunkCache();
    this.attachContextListeners(this.canvas);
  }

  get isContextLost(): boolean {
    return this.contextLost;
  }

  private attachContextListeners(target: EventTarget | null | undefined, forceRebind = false): void {
    if (!forceRebind && this.contextTarget === target) return;
    if (this.contextTarget && typeof this.contextTarget.removeEventListener === 'function') {
      this.contextTarget.removeEventListener('webglcontextlost', this.onContextLost);
      this.contextTarget.removeEventListener('webglcontextrestored', this.onContextRestored);
    }
    this.contextTarget = target ?? null;
    if (target && typeof target.addEventListener === 'function') {
      target.addEventListener('webglcontextlost', this.onContextLost);
      target.addEventListener('webglcontextrestored', this.onContextRestored);
    }
  }

  private reloadGpuTextures(): void {
    this.fogSeen = -1;
    this.fogTex?.source?.update();
    this.fallbackUnitTex?.source?.update();
    for (const atlas of this.loadedAtlases) {
      const a = atlas as UnitAtlas & { reloadGpu?: () => Promise<void> };
      if (typeof a.reloadGpu === 'function') void a.reloadGpu();
      else a.source?.source?.update();
    }
    for (const atlas of this.extendedAtlases?.values() ?? []) {
      const a = atlas as UnitAtlas & { reloadGpu?: () => Promise<void> };
      if (typeof a.reloadGpu === 'function') void a.reloadGpu();
      else a.source?.source?.update();
    }
    for (const atlas of this.enemyAnimAtlases?.values() ?? []) {
      atlas.source?.source?.update();
    }
    for (const atlas of this.bossAnimAtlases?.values() ?? []) {
      atlas.source?.source?.update();
    }
    if (this.extraAtlases) {
      for (const packed of Object.values(this.extraAtlases)) {
        packed?.baseTexture?.source?.update();
      }
    }
    this.vfx?.reloadTextures?.();
    this._lightingPass?.reloadTextures?.();
    this._chunkCache?.invalidateCache?.();
    this._atlasOverlay?.invalidateStaticCaches?.();
    for (const child of this.ensureChunkCache().chunks.children) {
      const sprite = child as Sprite;
      sprite.texture?.source?.update();
    }
    for (const item of this.app?.stage?.children ?? []) {
      if (item instanceof Sprite) {
        item.texture?.source?.update();
      }
    }
  }

  destroy(): void {
    this.attachContextListeners(null, true);
    for (const s of this.sprites) {
      this.world.removeChild(s);
      s.destroy({ children: true });
    }
    this.sprites.length = 0;
    this.baseTint.length = 0;
    for (const layer of this.marksLayers ?? []) {
      this.world.removeChild(layer);
      layer.destroy({ children: true });
    }
    this.marksLayers = [];
    for (let i = 0; i < this.dustPuffs.length; i++) this.dustPuffPool.push(this.dustPuffs[i]);
    this.dustPuffs.length = 0;
    for (let i = 0; i < this.swingTrails.length; i++) this.swingTrailPool.push(this.swingTrails[i]);
    this.swingTrails.length = 0;
    this.bursts.length = 0;
    this.spellVfxLayer.clear();
    this.activeExtendedArt?.clear();
    this.releaseUnusedExtendedAtlases([]);
    for (const atlas of this.enemyAnimAtlases?.values() ?? []) atlas.destroy();
    this.enemyAnimAtlases?.clear();
    this.enemyAnimPromises?.clear();
    this.failedEnemyAnim?.clear();
    this.deferredEnemyFamilies?.clear();
    for (const atlas of this.bossAnimAtlases?.values() ?? []) atlas.destroy();
    this.bossAnimAtlases?.clear();
    this.bossAnimPromises?.clear();
    this.failedBossAnim?.clear();
    this.deferredBossSlugs?.clear();
    this.paket12Promises?.clear();
    this.failedPaket12?.clear();
    releaseAllPaket12Atlases();
    for (const atlas of this.loadedAtlases) {
      (atlas as UnitAtlas & { source?: { destroy?: (destroySource?: boolean) => void } }).source?.destroy?.(true);
    }
    this.loadedAtlases = [];
    this.atlasByArt.clear();
    this.coreAtlasPromises?.clear();
    this.failedCoreAtlases?.clear();
    this.deferredCore.clear();
    this.deferredExtendedFamilies.clear();
    this.backgroundLoadActive = false;
    this.pendingVramKeys?.clear();
    this.lastSim = undefined;
    this.vfx?.destroy?.();
    this.feel?.destroy?.();
    this._lightingPass?.destroy?.();
    this._chunkCache?.destroy?.();
    this._atlasOverlay?.destroy?.();
    this.rings.destroy();
    this.overlay.destroy();
    this.shots.destroy();
    this.dustGraphics.destroy();
    this.heroGearGraphics.destroy();
    this.swingTrailGraphics.destroy();
    this.fxGroundGfx.destroy();
    this.fxWorldGfx.destroy();
    this.fxAddGfx.destroy();
    this.gradeOverlay.destroy();
    this.dbgGrid.destroy();
    this.dbgPath.destroy();
    this.fog?.destroy?.();
    this.fogTex?.destroy?.(true);
    this.fallbackUnitTex?.destroy?.(true);
    this._vram?.clear(false);
    this.world.destroy({ children: false });
    const appDestroy = (this.app as unknown as { destroy?: (removeView?: boolean, options?: { children?: boolean; texture?: boolean }) => void })?.destroy;
    if (typeof appDestroy === 'function') {
      try {
        appDestroy.call(this.app, false, { children: true, texture: false });
      } catch {
        // tolerate mock applications in tests
      }
    }
  }

  private ensureVram(): LruVramManager {
    return (this._vram ??= new LruVramManager());
  }

  private isVramKeyEvictable(key: string): boolean {
    if (this.pendingVramKeys?.has(key)) return false;
    if (key.startsWith('ext:')) return !this.isExtendedArtInUse(key.slice(4) as ExtendedMonsterArt);
    if (key.startsWith('enemy:')) return !this.isEnemyAnimInUse(key.slice(6));
    if (key.startsWith('boss:')) return !this.isBossAnimInUse(key.slice(5));
    if (key.startsWith('core:')) {
      const id = key.slice(5);
      if (id === 'fog' || id === this.heroArtId) return false;
      return !this.isCoreArtInUse(id as UnitArt);
    }
    return false;
  }

  private resolveHeroArtId(sim: Sim): UnitArt {
    return heroArtForClassVariant(sim.hero?.cls, 'hero-warrior-mixamo');
  }

  private resolveCoreArtId(sim: Sim, i: number): UnitArt | undefined {
    const kind = sim.cb.kind[i];
    const rawFam = sim.cb.family[i];
    const resolvedFam = rawFam ? (getSuperUniqueById(rawFam)?.family ?? rawFam) : '';
    const boss = resolvedFam ? bossSpriteDef(resolvedFam) : undefined;
    if (boss) return boss.id;
    // Data bosses with paket-6 boss sheets use BossAnimSprite (no legacy 16-dir atlas).
    if (rawFam && bossSlugForDataId(rawFam)) return undefined;
    // Families with paket-6 animation art use EnemyAnimSprite instead of the legacy atlas.
    if (resolvedFam && !this.baselineArtOnly && enemyFamilyArt(resolvedFam)) return undefined;
    if (resolvedFam && FAMILY_ART[resolvedFam]) return FAMILY_ART[resolvedFam];
    // Paket20 Claim 4: mercenaries drawn by the 16-dir paket12/paket20 atlas skip the legacy core atlas.
    if (sim.team[i] === 0 && kind !== Kind.Hero) {
      const p12 = this.resolvePaket12Actor(sim, i);
      if (p12 && p12.kind === 'merc') return undefined;
    }
    if (kind === Kind.Hero) return this.resolveHeroArtId(sim);
    if (kind === Kind.Archer) return 'archer';
    if (kind === Kind.Golem) return 'golem';
    if (kind === Kind.Warrior) return 'warrior';
    if (kind === Kind.Mage) return 'mage';
    if (kind === Kind.Gnoll) return 'gnoll';
    if (kind === Kind.Imp) return 'imp';
    return undefined;
  }

  private isCoreArtInUse(artId: UnitArt): boolean {
    if (this.artPreview || this.artPreviewMode) return true;
    if (artId === this.heroArtId) return true;
    const atlas = this.atlasByArt.get(artId);
    if (!atlas) return false;
    if (this.sprites.some((s) => s instanceof UnitSprite && s.atlas === atlas)) return true;
    const sim = this.lastSim;
    if (sim) {
      for (let i = 0; i < sim.count; i++) {
        // Hidden team-0 units are the tavern mercenaries and reserve recruits waiting to be
        // hired. They can be unhidden on any tick, so their sheet must stay resident: evicting
        // it while they wait is what left a freshly hired Greywood on fallbackUnitTex.
        if (sim.team[i] === 0 && sim.cb.hp[i] > 0 && this.resolveCoreArtId(sim, i) === artId) {
          return true;
        }
      }
    }
    return false;
  }

  private async loadCoreAtlas(artId: UnitArt): Promise<UnitAtlas | null> {
    this.ensureFxState();
    const vram = this.ensureVram();
    const vramKey = `core:${artId}`;
    const cached = this.atlasByArt.get(artId);
    if (cached) {
      vram.touch(vramKey);
      return cached;
    }
    if (this.failedCoreAtlases.has(artId)) return null;
    const pending = this.coreAtlasPromises.get(artId);
    if (pending) return pending;
    const promise = UnitAtlas.load(artId, DEFAULT_LOAD_TIMEOUT_MS)
      .then((atlas) => {
        this.coreAtlasPromises.delete(artId);
        this.loadedAtlases.push(atlas);
        this.atlasByArt.set(artId, atlas);
        this.pendingVramKeys.add(vramKey);
        vram.register(
          {
            key: vramKey,
            bytes: this.textureFootprint(atlas.source),
            pinned: artId === this.heroArtId || this.holdPreloadPins,
            onEvict: () => {
              const cur = this.atlasByArt.get(artId);
              if (cur === atlas && !this.isCoreArtInUse(artId)) {
                atlas.source.destroy(true);
                this.atlasByArt.delete(artId);
                this.loadedAtlases = this.loadedAtlases.filter((a) => a !== atlas);
              }
            },
          },
          (key) => this.isVramKeyEvictable(key),
        );
        if (this.holdPreloadPins) {
          vram.setPinned(vramKey, true);
          this.preloadPins.push(vramKey);
        }
        return atlas;
      })
      .catch((err) => {
        console.warn(`[render] Core atlas fallback for ${artId}:`, err);
        this.failedCoreAtlases.add(artId);
        this.coreAtlasPromises.delete(artId);
        return null;
      });
    this.coreAtlasPromises.set(artId, promise);
    return promise;
  }

  /**
   * T-044: load the sheets that were not needed for the first frame in background
   * slices, nearest to the current camera first. Called from main.ts once the
   * loading screen is gone; UnitAtlas compositing yields every ~6 ms so frames
   * stay smooth, and the draw loop swaps the real sprites in when each sheet lands.
   */
  startProgressiveLoading(sim: Sim): Promise<void> {
    if (this.deferredCore.size === 0 && this.deferredExtendedFamilies.size === 0 && this.deferredEnemyFamilies.size === 0 && this.deferredBossSlugs.size === 0) {
      this.backgroundLoadActive = false;
      return Promise.resolve();
    }
    const pendingCore = new Set(this.deferredCore);
    const pendingExt = new Set(this.deferredExtendedFamilies);
    const pendingEnemy = new Set(this.deferredEnemyFamilies);
    const pendingBoss = new Set(this.deferredBossSlugs);
    this.deferredCore.clear();
    this.deferredExtendedFamilies.clear();
    this.deferredEnemyFamilies.clear();
    this.deferredBossSlugs.clear();
    this.backgroundLoadActive = true;
    let finishAll: () => void = () => {};
    const allDone = new Promise<void>((resolve) => {
      finishAll = resolve;
    });
    const nearest = (match: (i: number) => boolean): number => {
      let cx = sim.x[0]! / FP;
      let cy = sim.y[0]! / FP;
      try {
        const vt = this.ensureCamera().viewTilesInto(this._viewTiles);
        cx = (vt.x0 + vt.x1) / 2;
        cy = (vt.y0 + vt.y1) / 2;
      } catch {
        /* camera not ready: fall back to the hero position */
      }
      let best = Infinity;
      for (let i = 0; i < sim.count; i++) {
        if (sim.hidden[i] || !match(i)) continue;
        const d = Math.hypot(sim.x[i]! / FP - cx, sim.y[i]! / FP - cy);
        if (d < best) best = d;
      }
      return best;
    };
    const idle = (fn: () => void): void => {
      const ric = (
        globalThis as unknown as {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof ric === 'function') ric(fn, { timeout: 400 });
      else setTimeout(fn, 120);
    };
    const step = (): void => {
      if (!this.app?.renderer) return;
      let corePick: UnitArt | null = null;
      let coreDist = Infinity;
      for (const id of pendingCore) {
        const d = nearest((i) => this.resolveCoreArtId(sim, i) === id);
        if (d < coreDist) {
          coreDist = d;
          corePick = id;
        }
      }
      let extPick: string | null = null;
      let extDist = Infinity;
      for (const fam of pendingExt) {
        const d = nearest((i) => sim.cb.family[i] === fam);
        if (d < extDist) {
          extDist = d;
          extPick = fam;
        }
      }
      let enemyPick: string | null = null;
      let enemyDist = Infinity;
      for (const fam of pendingEnemy) {
        const d = nearest((i) => this.resolveEnemyAnimFamily(sim.cb.family[i]) === fam);
        if (d < enemyDist) {
          enemyDist = d;
          enemyPick = fam;
        }
      }
      let bossPick: string | null = null;
      let bossDist = Infinity;
      for (const slug of pendingBoss) {
        const d = nearest((i) => this.resolveBossAnimSlug(sim.cb.family[i]) === slug);
        if (d < bossDist) {
          bossDist = d;
          bossPick = slug;
        }
      }
      if (!corePick && !extPick && !enemyPick && !bossPick) {
        this.backgroundLoadActive = false;
        finishAll();
        return;
      }
      const best = Math.min(coreDist, extDist, enemyDist, bossDist);
      if (bossPick && bossDist <= best) {
        pendingBoss.delete(bossPick);
        void this.loadBossAnimAtlas(bossPick).finally(() => idle(step));
      } else if (corePick && coreDist <= best) {
        pendingCore.delete(corePick);
        void this.loadCoreAtlas(corePick).finally(() => idle(step));
      } else if (extPick && extDist <= best) {
        pendingExt.delete(extPick);
        void this.loadExtendedFamilyAtlas(extPick).finally(() => idle(step));
      } else if (enemyPick) {
        pendingEnemy.delete(enemyPick);
        void this.loadEnemyAnimAtlas(enemyPick).finally(() => idle(step));
      }
    };
    idle(step);
    return allDone;
  }

  /** Load the sheets visible on the start screen plus the act's respawn roster before the loading screen hides. */
  async finishProgressiveLoading(sim: Sim, families: readonly string[] = []): Promise<void> {
    // Wider than the 20-tile critical radius so everything inside the first camera view is ready.
    const R = 34;
    const startTx = sim.x[0]! / FP;
    const startTy = sim.y[0]! / FP;
    const near = (i: number): boolean => {
      const dx = sim.x[i]! / FP - startTx;
      const dy = sim.y[i]! / FP - startTy;
      return dx * dx + dy * dy <= R * R;
    };
    const coreNear = new Set<UnitArt>();
    const extNear = new Set<string>();
    const enemyNear = new Set<string>();
    const bossNear = new Set<string>();
    for (let i = 0; i < sim.count; i++) {
      if (sim.hidden[i] || !near(i)) continue;
      const coreArt = this.resolveCoreArtId(sim, i);
      if (coreArt) coreNear.add(coreArt);
      const fam = sim.cb.family[i];
      const bossSlug = this.resolveBossAnimSlug(fam);
      if (bossSlug) {
        bossNear.add(bossSlug);
        continue;
      }
      const enemyFam = this.resolveEnemyAnimFamily(fam);
      if (enemyFam) enemyNear.add(enemyFam);
      else if (fam && this.resolveExtendedArtId(fam)) extNear.add(fam);
    }
    // Respawn roster families split into core-art families and extended-art families.
    for (const fam of families) {
      const bossSlug = this.resolveBossAnimSlug(fam);
      if (bossSlug) {
        bossNear.add(bossSlug);
        continue;
      }
      const enemyFam = this.resolveEnemyAnimFamily(fam);
      if (enemyFam) {
        enemyNear.add(enemyFam);
        continue;
      }
      if (extNear.has(fam) || this.resolveExtendedArtId(fam)) continue;
      const base = getSuperUniqueById(fam)?.family ?? fam;
      const coreArt = FAMILY_ART[base];
      if (coreArt) coreNear.add(coreArt);
    }
    const core = [...coreNear].filter((id) => !this.atlasByArt.has(id));
    const ext = [...new Set([...extNear, ...families])].filter((fam) => this.resolveExtendedArtId(fam));
    for (const fam of this.deferredEnemyFamilies) enemyNear.add(fam);
    for (const slug of this.deferredBossSlugs) bossNear.add(slug);
    const enemy = [...enemyNear].filter((fam) => !this.enemyAnimAtlases.has(fam));
    const boss = [...bossNear].filter((slug) => !this.bossAnimAtlases.has(slug));
    // Include every remaining deferred sheet too: with the start-radius set this is only a
    // handful of sheets, and none of them may arrive after the loading screen is gone.
    for (const id of this.deferredCore) if (!core.includes(id) && !this.atlasByArt.has(id)) core.push(id);
    this.holdPreloadPins = true;
    this.preloadPins = [];
    const vram = this.ensureVram();
    // Protect sheets that the synchronous init pass already loaded (hero + near start) from
    // being evicted while the rest of the preload below competes for the VRAM budget.
    for (const id of this.atlasByArt.keys()) {
      vram.setPinned(`core:${id}`, true);
      this.preloadPins.push(`core:${id}`);
    }
    for (const fam of this.deferredExtendedFamilies) if (!ext.includes(fam)) ext.push(fam);
    const tasks: (() => Promise<unknown>)[] = [
      ...core.map((id) => () => this.loadCoreAtlas(id)),
      ...ext.map((fam) => () => this.loadExtendedFamilyAtlas(fam)),
      ...enemy.map((fam) => () => this.loadEnemyAnimAtlas(fam)),
      ...boss.map((slug) => () => this.loadBossAnimAtlas(slug)),
    ];
    if (tasks.length === 0) {
      this.deferredCore.clear();
      this.deferredExtendedFamilies.clear();
      this.deferredEnemyFamilies.clear();
      this.deferredBossSlugs.clear();
      this.holdPreloadPins = false;
      return;
    }
    this.deferredCore.clear();
    this.deferredExtendedFamilies.clear();
    this.deferredEnemyFamilies.clear();
    this.deferredBossSlugs.clear();
    await runWithPool(tasks, DEFAULT_ATLAS_CONCURRENCY);
    this.holdPreloadPins = false;
    for (const id of core) {
      if (this.atlasByArt.has(id) && !this.preloadPins.includes(`core:${id}`)) {
        vram.setPinned(`core:${id}`, true);
        this.preloadPins.push(`core:${id}`);
      }
    }
    for (const fam of ext) {
      const artId = this.resolveExtendedArtId(fam);
      if (artId && this.extendedAtlases.has(artId) && !this.preloadPins.includes(`ext:${artId}`)) {
        vram.setPinned(`ext:${artId}`, true);
        this.preloadPins.push(`ext:${artId}`);
      }
    }
  }

  /** Release the temporary loading-screen pins once the first frame has drawn. */
  releasePreloadPins(): void {
    if (this.preloadPins.length === 0) return;
    const vram = this.ensureVram();
    for (const key of this.preloadPins) {
      vram.setPinned(key, false, (k) => this.isVramKeyEvictable(k));
    }
    this.preloadPins = [];
  }

  /** During background loading only on-screen units may trigger an on-demand sheet load. */
  private shouldLoadAtlasNow(sim: Sim, i: number): boolean {
    if (!this.backgroundLoadActive) return true;
    try {
      const vt = this.ensureCamera().viewTilesInto(this._viewTiles);
      const tx = sim.x[i]! / FP;
      const ty = sim.y[i]! / FP;
      const margin = 4;
      return tx >= vt.x0 - margin && tx <= vt.x1 + margin && ty >= vt.y0 - margin && ty <= vt.y1 + margin;
    } catch {
      return false;
    }
  }

  getVramStats(): VramStats {
    return this.ensureVram().stats();
  }

  private textureFootprint(tex: Texture | null | undefined): number {
    if (!tex) return 0;
    const src = tex.source as { pixelWidth?: number; pixelHeight?: number; width?: number; height?: number } | undefined;
    const w = src?.pixelWidth ?? src?.width ?? tex.width ?? 0;
    const h = src?.pixelHeight ?? src?.height ?? tex.height ?? 0;
    return w > 0 && h > 0 ? estimateTextureBytes(w, h) : 0;
  }

  private isExtendedArtInUse(artId: ExtendedMonsterArt): boolean {
    if (this.activeExtendedArt?.has(artId)) return true;
    const atlas = this.extendedAtlases.get(artId);
    if (!atlas) return false;
    return this.sprites.some((s) => s instanceof UnitSprite && s.atlas === atlas);
  }

  private resolveExtendedArtId(famId: string | undefined): ExtendedMonsterArt | undefined {
    if (!famId) return undefined;
    const resolved = getSuperUniqueById(famId)?.family ?? famId;
    return EXTENDED_FAMILY_ART[resolved];
  }

  /**
   * Phase 3 + Paket20 Claim 4: resolve a sim unit to its 16-dir paket12/paket20 actor:
   * bosses, bog-leech/cultist-warden, the 16 Act 1 families with paket20 sheets, and the
   * team-0 mercenaries whose content mercenary has a paket20 walk sheet.
   */
  private resolvePaket12Actor(sim: Sim, i: number): Paket12ActorDef | undefined {
    if (this.baselineArtOnly) return undefined;
    const rawFam = sim.cb.family[i];
    const resolvedFam = rawFam ? (getSuperUniqueById(rawFam)?.family ?? rawFam) : '';
    if (resolvedFam) {
      const boss = bossSpriteDef(resolvedFam);
      const enemy20 = !boss ? paket20EnemyActorByFamily(resolvedFam) : undefined;
      if (enemy20) {
        // Decode failure -> undefined so the paket6 2-dir / legacy fallback takes over.
        if (this.failedPaket12.has(enemy20.unit)) return undefined;
        return { unit: enemy20.unit, kind: 'enemy', id: enemy20.family, name: enemy20.label };
      }
    }
    const kind = sim.cb.kind[i] === Kind.Hero ? 'other' : 'boss-or-enemy';
    const actor = paket12ActorForSimUnit(rawFam, sim.cb.bossMods[i], kind);
    if (actor && actor.kind !== 'merc') return actor;
    if (sim.team[i] === 0 && sim.cb.kind[i] !== Kind.Hero) {
      const k = sim.cb.kind[i];
      const hint = k === Kind.Archer ? 'archer' : k === Kind.Mage ? 'mage' : k === Kind.Warrior ? 'warrior' : null;
      if (hint) {
        const content = mercContent(i, hint);
        const merc = content ? paket12MercByMercId(content.id) : undefined;
        if (merc && paket20MercActorByUnit(merc.unit) && partyMercIds(sim).includes(i)) {
          if (this.failedPaket12.has(merc.unit)) return undefined;
          return { unit: merc.unit, kind: 'merc', id: merc.mercId, name: merc.name };
        }
      }
    }
    return undefined;
  }

  /** Paket6 2-dir fallback provider for walk-only paket20 enemy families (actions stay paket6). */
  private legacyEnemyProviderFor(actor: Paket12ActorDef): (() => EnemyAnimAtlas | undefined) | undefined {
    const e20 = paket20EnemyActorByFamily(actor.id);
    if (!e20 || !paket20EnemyNeedsLegacy(e20)) return undefined;
    const family = e20.family;
    return () => this.enemyAnimAtlases.get(family);
  }

  private loadPaket12Atlas(unit: string): Promise<Paket12Atlas | null> {
    const cached = getLoadedPaket12Atlas(unit);
    if (cached) return Promise.resolve(cached);
    if (this.failedPaket12.has(unit)) return Promise.resolve(null);
    const pending = this.paket12Promises.get(unit);
    if (pending) return pending;
    const promise = loadPaket12AnimAtlas(unit)
      .then((atlas) => {
        this.paket12Promises.delete(unit);
        if (!atlas) this.failedPaket12.add(unit);
        return atlas;
      })
      .catch(() => {
        this.paket12Promises.delete(unit);
        this.failedPaket12.add(unit);
        return null;
      });
    this.paket12Promises.set(unit, promise);
    return promise;
  }

  /** Start loading the 16-dir atlases of town/field NPCs placed in the active map (fire and forget). */
  private ensureTownPaket12(sim: Sim): void {
    if (this.baselineArtOnly) return;
    for (const town of sim.towns ?? []) {
      for (const npc of town.def.npcs ?? []) {
        const actor = paket12ActorForNpcId(npc.id);
        if (!actor) continue;
        if (getLoadedPaket12Atlas(actor.unit) || this.paket12Promises.has(actor.unit) || this.failedPaket12.has(actor.unit)) continue;
        void this.loadPaket12Atlas(actor.unit);
      }
    }
  }

  /** Family id (after super-unique resolution) that has decoded paket-6 enemy animation art. */
  private resolveEnemyAnimFamily(famId: string | undefined): string | undefined {
    if (!famId) return undefined;
    const resolved = getSuperUniqueById(famId)?.family ?? famId;
    // Families with a full paket20 set (walk + attack/death/hurt) use the 16-dir atlas only;
    // walk-only families keep the paket6 atlas for their action fallback clips.
    const e20 = paket20EnemyActorByFamily(resolved);
    if (e20 && !paket20EnemyNeedsLegacy(e20) && !this.failedPaket12.has(e20.unit)) return undefined;
    return enemyFamilyArt(resolved) ? resolved : undefined;
  }

  private isEnemyAnimInUse(family: string): boolean {
    const atlas = this.enemyAnimAtlases.get(family);
    if (!atlas) return false;
    return this.sprites.some((s) => s instanceof EnemyAnimSprite && s.atlas === atlas);
  }

  /** Lazily load and cache one family's paket-6 enemy animation atlas (no-op in baseline art modes). */
  async loadEnemyAnimAtlas(famId: string): Promise<EnemyAnimAtlas | null> {
    this.ensureFxState();
    if (this.baselineArtOnly) return null;
    const family = this.resolveEnemyAnimFamily(famId);
    if (!family) return null;
    const vram = this.ensureVram();
    const vramKey = `enemy:${family}`;
    const cached = this.enemyAnimAtlases.get(family);
    if (cached) {
      vram.touch(vramKey);
      return cached;
    }
    if (this.failedEnemyAnim.has(family)) return null;
    const pending = this.enemyAnimPromises.get(family);
    if (pending) return pending;
    const promise = loadPaket6EnemyAtlas(family)
      .then((atlas) => {
        this.enemyAnimPromises.delete(family);
        this.enemyAnimAtlases.set(family, atlas);
        this.pendingVramKeys.add(vramKey);
        vram.register(
          {
            key: vramKey,
            bytes: this.textureFootprint(atlas.source),
            pinned: this.holdPreloadPins,
            onEvict: () => {
              const cur = this.enemyAnimAtlases.get(family);
              if (cur === atlas && !this.isEnemyAnimInUse(family)) {
                atlas.destroy();
                this.enemyAnimAtlases.delete(family);
              }
            },
          },
          (key) => this.isVramKeyEvictable(key),
        );
        return atlas;
      })
      .catch(() => {
        this.failedEnemyAnim.add(family);
        this.enemyAnimPromises.delete(family);
        return null;
      });
    this.enemyAnimPromises.set(family, promise);
    return promise;
  }

  /** Release paket-6 enemy animation atlases not used by the active mission. */
  releaseUnusedEnemyAnimAtlases(activeFamilies: Iterable<string>): number {
    const keep = new Set<string>();
    for (const fam of activeFamilies) {
      const id = this.resolveEnemyAnimFamily(fam);
      if (id) keep.add(id);
    }
    let released = 0;
    for (const [family, atlas] of [...this.enemyAnimAtlases.entries()]) {
      if (keep.has(family)) continue;
      if (this.isEnemyAnimInUse(family)) continue;
      atlas.destroy();
      this.enemyAnimAtlases.delete(family);
      released++;
    }
    return released;
  }

  /** Raw family / super-unique id that resolves to a paket-6 boss art slug, if any. */
  private resolveBossAnimSlug(famId: string | undefined): string | undefined {
    return bossSlugForDataId(famId);
  }

  private isBossAnimInUse(slug: string): boolean {
    const atlas = this.bossAnimAtlases.get(slug);
    if (!atlas) return false;
    return this.sprites.some((s) => s instanceof BossAnimSprite && s.atlas === atlas);
  }

  /** Lazily load and cache one paket-6 boss atlas (no-op in baseline art modes). */
  async loadBossAnimAtlas(famId: string): Promise<BossAnimAtlas | null> {
    this.ensureFxState();
    if (this.baselineArtOnly) return null;
    const slug = this.resolveBossAnimSlug(famId);
    if (!slug) return null;
    const vram = this.ensureVram();
    const vramKey = `boss:${slug}`;
    const cached = this.bossAnimAtlases.get(slug);
    if (cached) {
      vram.touch(vramKey);
      return cached;
    }
    if (this.failedBossAnim.has(slug)) return null;
    const pending = this.bossAnimPromises.get(slug);
    if (pending) return pending;
    const promise = loadPaket6BossAtlas(slug)
      .then((atlas) => {
        this.bossAnimPromises.delete(slug);
        this.bossAnimAtlases.set(slug, atlas);
        this.pendingVramKeys.add(vramKey);
        vram.register(
          {
            key: vramKey,
            bytes: this.textureFootprint(atlas.source),
            pinned: this.holdPreloadPins,
            onEvict: () => {
              const cur = this.bossAnimAtlases.get(slug);
              if (cur === atlas && !this.isBossAnimInUse(slug)) {
                atlas.destroy();
                this.bossAnimAtlases.delete(slug);
              }
            },
          },
          (key) => this.isVramKeyEvictable(key),
        );
        return atlas;
      })
      .catch(() => {
        this.failedBossAnim.add(slug);
        this.bossAnimPromises.delete(slug);
        return null;
      });
    this.bossAnimPromises.set(slug, promise);
    return promise;
  }

  /** Release paket-6 boss atlases not used by the active mission. */
  releaseUnusedBossAnimAtlases(activeFamilies: Iterable<string>): number {
    const keep = new Set<string>();
    for (const fam of activeFamilies) {
      const id = this.resolveBossAnimSlug(fam);
      if (id) keep.add(id);
    }
    let released = 0;
    for (const [slug, atlas] of [...this.bossAnimAtlases.entries()]) {
      if (keep.has(slug)) continue;
      if (this.isBossAnimInUse(slug)) continue;
      atlas.destroy();
      this.bossAnimAtlases.delete(slug);
      released++;
    }
    return released;
  }

  /** Hold the roar/special frame on a live boss sprite (paket-6 or paket-12 16-dir). */
  triggerBossRoar(unitId: number, tick: number, ticks = 24): boolean {
    const s = this.sprites[unitId];
    if (s instanceof BossAnimSprite) {
      s.triggerRoar(tick, ticks);
      return true;
    }
    if (s instanceof Paket12AnimSprite) {
      s.triggerSpecial(tick, ticks);
      return true;
    }
    return false;
  }

  /** Lazily load and cache an extended monster family atlas on demand (no-op in art/crowd baseline modes). */
  async loadExtendedFamilyAtlas(famId: string): Promise<UnitAtlas | null> {
    this.ensureFxState();
    if (this.baselineArtOnly) return null;
    const artId = this.resolveExtendedArtId(famId);
    if (!artId) return null;
    this.activeExtendedArt.add(artId);
    const vramKey = `ext:${artId}`;
    const vram = this.ensureVram();
    const cached = this.extendedAtlases.get(artId);
    if (cached) {
      vram.touch(vramKey);
      return cached;
    }
    if (this.failedExtendedAtlases.has(artId)) return null;
    const pending = this.extendedAtlasPromises.get(artId);
    if (pending) return pending;
    const promise = UnitAtlas.load(artId)
      .then((atlas) => {
        this.extendedAtlases.set(artId, atlas);
        this.extendedAtlasPromises.delete(artId);
        this.pendingVramKeys.add(vramKey);
        vram.register(
          {
            key: vramKey,
            bytes: this.textureFootprint(atlas.source),
            pinned: this.holdPreloadPins,
            onEvict: () => {
              const cur = this.extendedAtlases.get(artId);
              if (cur === atlas && !this.isExtendedArtInUse(artId)) {
                atlas.source.destroy(true);
                this.extendedAtlases.delete(artId);
              }
            },
          },
          (key) => this.isVramKeyEvictable(key),
        );
        if (this.holdPreloadPins) {
          vram.setPinned(vramKey, true);
          this.preloadPins.push(vramKey);
        }
        return atlas;
      })
      .catch(() => {
        this.failedExtendedAtlases.add(artId);
        this.extendedAtlasPromises.delete(artId);
        return null;
      });
    this.extendedAtlasPromises.set(artId, promise);
    return promise;
  }

  /** Release GPU textures for extended monster atlases no longer used by the active mission. */
  releaseUnusedExtendedAtlases(activeFamilies: Iterable<string> = []): number {
    this.ensureFxState();
    const keepArt = new Set<ExtendedMonsterArt>();
    for (const fam of activeFamilies) {
      const artId = this.resolveExtendedArtId(fam);
      if (artId) keepArt.add(artId);
    }
    this.activeExtendedArt = keepArt;
    const vram = this.ensureVram();
    let released = 0;
    for (const [artId, atlas] of this.extendedAtlases.entries()) {
      if (keepArt.has(artId)) {
        vram.touch(`ext:${artId}`);
        continue;
      }
      const inUse = this.sprites.some((s) => s instanceof UnitSprite && s.atlas === atlas);
      if (inUse) continue;
      atlas.source.destroy(true);
      this.extendedAtlases.delete(artId);
      vram.release(`ext:${artId}`, false);
      released++;
    }
    return released;
  }

  private createUnitSprite(sim: Sim, i: number): { sprite: Sprite | UnitSprite | EnemyAnimSprite | BossAnimSprite | Paket12AnimSprite; baseTint: number } {
    const kind = sim.cb.kind[i];
    const rawFam = sim.cb.family[i];
    const resolvedFam = rawFam ? (getSuperUniqueById(rawFam)?.family ?? rawFam) : '';
    // Phase 3: 16-direction paket12 sheets (bosses, bog-leech, cultist-warden) take priority
    // over paket-6 2-dir art and legacy atlases once their atlas is decoded.
    const p12Actor = this.resolvePaket12Actor(sim, i);
    if (p12Actor) {
      const p12Atlas = getLoadedPaket12Atlas(p12Actor.unit);
      if (p12Atlas) {
        return {
          sprite: new Paket12AnimSprite(p12Atlas, PAKET12_DISPLAY_PX[p12Actor.kind], this.legacyEnemyProviderFor(p12Actor)),
          baseTint: 0xffffff,
        };
      }
    }
    const boss = resolvedFam ? bossSpriteDef(resolvedFam) : undefined;
    const bossSlug = !p12Actor && !boss && rawFam ? this.resolveBossAnimSlug(rawFam) : undefined;
    // Paket-6 boss animation art (2-direction, 400px cells) overrides the legacy atlas for
    // data bosses with boss sheets (story bosses keep the old UnitAtlas path).
    if (bossSlug && !this.baselineArtOnly) {
      const paket6BossAtlas = this.bossAnimAtlases.get(bossSlug);
      if (paket6BossAtlas) return { sprite: new BossAnimSprite(paket6BossAtlas, BOSS_ANIM_DISPLAY_SCALE), baseTint: 0xffffff };
    }
    // Paket-6 enemy animation art (2-direction, 400px cells) overrides the legacy atlas for
    // families that have decoded cells; bosses and baseline art modes keep the old path.
    if (!boss && !bossSlug && !this.baselineArtOnly && rawFam) {
      const enemyFamily = this.resolveEnemyAnimFamily(rawFam);
      const enemyAtlas = enemyFamily ? this.enemyAnimAtlases.get(enemyFamily) : undefined;
      if (enemyAtlas) {
        const isChamp = (sim.cb.bossMods[i]?.length ?? 0) > 0;
        return { sprite: new EnemyAnimSprite(enemyAtlas, (isChamp ? 1.2 : 1) * ENEMY_ANIM_DISPLAY_SCALE), baseTint: 0xffffff };
      }
    }
    const extArtId = !this.baselineArtOnly && resolvedFam ? EXTENDED_FAMILY_ART[resolvedFam] : undefined;
    const bossAtlas = boss
      ? this.atlasByArt.get(boss.id)
      : resolvedFam && FAMILY_ART[resolvedFam]
        ? this.atlasByArt.get(FAMILY_ART[resolvedFam])
        : extArtId
          ? this.extendedAtlases.get(extArtId)
          : undefined;
    const atlases = this.loadedAtlases;
    const atlas =
      bossAtlas ??
      (this.artStress && atlases.length > 0
        ? atlases[i % atlases.length]
        : kind === Kind.Hero
          ? this.atlasByArt.get(this.resolveHeroArtId(sim))
          : kind === Kind.Archer
            ? this.atlasByArt.get('archer')
            : kind === Kind.Golem
              ? this.atlasByArt.get('golem')
              : kind === Kind.Warrior
                ? this.atlasByArt.get('warrior')
                : kind === Kind.Mage
                  ? this.atlasByArt.get('mage')
                  : kind === Kind.Gnoll
                    ? this.atlasByArt.get('gnoll')
                    : kind === Kind.Imp
                      ? this.atlasByArt.get('imp')
                      : null);
    const s = atlas ? new UnitSprite(atlas, boss) : new Sprite(this.fallbackUnitTex);
    if (s instanceof Sprite) s.anchor.set(0.5, 0.88);
    const look = KIND_LOOK[kind] ?? { scale: 1 };
    const famVis = rawFam ? FAMILY_VISUALS[rawFam] : undefined;
    const isChamp = (sim.cb.bossMods[i]?.length ?? 0) > 0 && !boss;
    const champMul = isChamp ? 1.2 : 1;
    if (boss) {
      s.scale.set(boss.scale);
    } else if (famVis) {
      s.scale.set(famVis.scaleX * champMul * FAMILY_LEGACY_SCALE_MULT, famVis.scaleY * champMul * FAMILY_LEGACY_SCALE_MULT);
    } else {
      s.scale.set(look.scale * champMul);
    }
    if (s instanceof Sprite) {
      if (sim.team[i] === 0) s.tint = kind === Kind.Hero || kind === Kind.Mage ? look.tint! : TEAM_TINT[0];
      else if (boss?.signatureColor) s.tint = boss.signatureColor;
      else if (famVis) s.tint = famVis.auraColor;
      else s.tint = kind === Kind.Archer ? TEAM_TINT[1] : look.tint ?? TEAM_TINT[1];
    } else if (kind === Kind.Hero && sim.hero) {
      // Paint the freshly created hero sprite with the equipped armour before its first update.
      const armorId = sim.hero.eq[Slot.Armor];
      const armorDef = armorId >= 0 ? getItemDef(armorId) : undefined;
      const tier = getHeroArmorVisualTier(armorDef);
      s.layers[2].tint = equipmentArmourTint(armorDef, tier)
        ?? (HERO_ARMOUR_TINTS[Math.min(HERO_ARMOUR_TINTS.length - 1, Math.max(0, tier))] ?? 0x71797e);
    }
    return { sprite: s, baseTint: s.tint as number };
  }

  private ensureCamera(): RenderCameraController {
    return (this._camera ??= new RenderCameraController({
      getMap: () => this.map,
      getViewport: () => ({ w: this.viewW, h: this.viewH }),
    }));
  }

  private ensureLightingPass(): LightingPass {
    return (this._lightingPass ??= new LightingPass());
  }

  private ensureChunkCache(): TerrainChunkCache {
    return (this._chunkCache ??= new TerrainChunkCache());
  }

  private ensureAtlasOverlay(): AtlasOverlayPass {
    return (this._atlasOverlay ??= new AtlasOverlayPass());
  }

  get extraAtlasSet(): ExtraAtlases | null {
    return this.extraAtlases;
  }

  setAtmosphereRegions(_r: readonly import('./mapdoc').Region[] | undefined): void {
    // Reserved for per-region atmospheric overrides.
  }

  setBossTelegraphs(list: readonly RenderBossTelegraph[]): void {
    this.activeTelegraphs = list;
  }

  setWorldFeatures(features: {
    adventureObjects?: readonly AdventureObjectDef[];
    waypoints?: readonly WaypointDef[];
  }): void {
    this.worldAdventureObjects = features.adventureObjects ?? [];
    this.worldWaypoints = features.waypoints ?? [];
  }

  get zoom(): number {
    return this.ensureCamera().zoom;
  }
  set zoom(v: number) {
    this.ensureCamera().zoom = v;
  }

  get camX(): number {
    return this.ensureCamera().camX;
  }
  set camX(v: number) {
    this.ensureCamera().camX = v;
  }

  get camY(): number {
    return this.ensureCamera().camY;
  }
  set camY(v: number) {
    this.ensureCamera().camY = v;
  }

  get viewW(): number {
    return this.app?.renderer ? this.app.screen.width : typeof window !== 'undefined' ? window.innerWidth : 800;
  }

  get viewH(): number {
    return this.app?.renderer ? this.app.screen.height : typeof window !== 'undefined' ? window.innerHeight : 600;
  }

  private marksLayer: Container | null = null;
  private questLayer: Container | null = null;
  private ambientTimeSec = 0;

  getAmbientTimeSec(): number {
    return this.ambientTimeSec;
  }

  /** World labels: town buildings and people to talk to (x, y in tiles). Call after init. */
  setMarks(marks: readonly { x: number; y: number; label: string; npc: boolean; quest?: '!' | '?' | null }[]): void {
    if (this.questLayer && !this.questLayer.destroyed) this.questLayer.destroy({ children: true });
    const quests = new Container();
    this.questLayer = quests;
    if (this.marksLayer && !this.marksLayer.destroyed) this.marksLayer.destroy({ children: true });
    const layer = new Container();
    this.marksLayer = layer;
    const placed: { x: number; y: number; w: number }[] = [];
    for (const m of marks) {
      const px = m.x * TILE;
      const py = m.y * TILE;
      const t = new Text({
        text: m.label,
        style: {
          fontFamily: 'Georgia, serif',
          fontSize: 12,
          fontWeight: 'bold',
          fill: m.npc ? 0xf0e2bd : 0xffd870,
          stroke: { color: 0x000000, width: 3 },
        },
      });
      t.anchor.set(0.5, 1);
      // Above the figure's head; neighbours with long names stack instead of overlapping.
      let ty = npcLabelBaseY(py, m.npc);
      while (placed.some((p) => Math.abs(p.y - ty) < 14 && Math.abs(p.x - px) < (p.w + t.width) / 2)) ty -= 14;
      placed.push({ x: px, y: ty, w: t.width });
      t.position.set(px, ty);
      layer.addChild(t);
      if (m.quest) {
        const q = new Text({
          text: m.quest,
          style: { fontFamily: 'Georgia, serif', fontSize: QUEST_MARKER_FONT_SIZE, fontWeight: 'bold', fill: 0xffd23a, stroke: { color: 0x000000, width: 4 } },
        });
        q.anchor.set(0.5, 1);
        q.position.set(px, questMarkerY(ty));
        quests.addChild(q);
      }
    }
    // Above every world layer (ground art, sprites) so NPC/building names stay readable; quests go on top right after.
    this.world.addChild(layer);
    this.marksLayers.push(layer, quests);
    this.world.addChild(quests); // above figures, so a quest giver is never hidden
  }

  async init(sim: Sim): Promise<void> {
    this.lastSim = sim;
    this.animation = new CombatAnimation(sim);
    await this.app.init({
      canvas: this.canvas,
      resizeTo: window,
      background: '#14100c',
      antialias: false,
      autoDensity: true,
      resolution: this.targetResolution(),
    });
    bootMark('pixi-init');
    this.attachContextListeners(this.app.canvas ?? this.canvas, true);
    if (!this.resizeHooked && typeof window !== 'undefined') {
      this.resizeHooked = true;
      window.addEventListener('resize', this.onWindowResize);
    }
    this.app.ticker.stop(); // main.ts drives frames
    const terrainArt = await loadTerrainArt();
    const scenery = prepareScenery(this.map);
    const chunkCache = this.ensureChunkCache();
    chunkCache.init(this.map, terrainArt, scenery, this.ensureVram());
    bootMark('chunk-cache');

    // Fog: one pixel per tile, stretched over the map with linear filtering for soft edges.
    this.fogS = this.map.w > 128 || this.map.h > 128 ? 2 : 4;
    this.fogCur = new Float32Array(this.map.w * this.map.h);
    this.fogTgt = new Float32Array(this.map.w * this.map.h);
    this.fogReady = false;
    this.fogCv = document.createElement('canvas');
    this.fogCv.width = this.map.w * this.fogS;
    this.fogCv.height = this.map.h * this.fogS;
    this.fogImg = this.fogCv.getContext('2d')!.createImageData(this.fogCv.width, this.fogCv.height);
    this.fogBuf32 = new Uint32Array(this.fogImg.data.buffer);
    this.fogTex = Texture.from(this.fogCv);
    const fog = new Sprite(this.fogTex);
    fog.width = this.map.w * TILE;
    fog.height = this.map.h * TILE;

    this.vfx = new VfxSystem();
    this.vfx.init();
    this.aestheticVfx?.init();
    const atlasOverlay = this.ensureAtlasOverlay();
    this.waterLayer = new WaterLayer({ quality: this.quality });
    this.unitShadows = new UnitShadowsLayer({ quality: this.quality });
    this.grassLayer = new GrassLayer({ quality: this.quality });
    this.world.addChild(
      chunkCache.chunks,
      this.waterLayer.layer,
      this.rings,
      atlasOverlay.groundLayer,
      this.feel.bloodGraphics,
      this.dustGraphics,
      this.fxGroundGfx,
      this.feel.auraGraphics,
      this.vfx.groundLayer,
      this.unitShadows.layer,
      this.grassLayer.backLayer,
    );
    this.fog = fog;
    this.unitAngles = new Float32Array(sim.count);
    this.wasAlive = Array.from({ length: sim.count }, (_, i) => sim.cb.hp[i] > 0);
    this.corpseSince = [];
    this.moveSmooth?.reset();
    this.hitReactions?.clear();
    this.prevUnitPx = new Float32Array(sim.count);
    this.prevUnitPy = new Float32Array(sim.count);
    this.prevUnitValid = new Uint8Array(sim.count);
    for (let i = 0; i < sim.count; i++) {
      this.unitAngles[i] = (sim.dir[i] * 2 * Math.PI) / 16;
    }

    for (const prev of this.sprites) {
      this.world.removeChild(prev);
      prev.destroy({ children: true });
    }
    this.sprites.length = 0;
    this.baseTint.length = 0;

    const tex = unitTexture();
    this.fallbackUnitTex = tex;
    const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
    this.artPreviewMode = params.get('art') === '1';
    this.baselineArtOnly = params.has('crowd') || this.artPreviewMode || params.get('artstress') === '1';
    this.artStress = params.get('artstress') === '1' && (params.has('crowd') || params.has('battle'));

    const neededExtended = new Set<string>();
    const neededEnemy = new Set<string>();
    const neededBoss = new Set<string>();
    if (!this.baselineArtOnly) {
      for (let i = 0; i < sim.count; i++) {
        if (sim.hidden[i]) continue;
        const fam = sim.cb.family[i];
        const bossSlug = this.resolveBossAnimSlug(fam);
        if (bossSlug) {
          neededBoss.add(bossSlug);
          continue;
        }
        const enemyFam = this.resolveEnemyAnimFamily(fam);
        if (enemyFam) neededEnemy.add(enemyFam);
        else if (fam && this.resolveExtendedArtId(fam)) neededExtended.add(fam);
      }
    }
    this.releaseUnusedExtendedAtlases(neededExtended);
    this.releaseUnusedEnemyAnimAtlases(neededEnemy);
    this.releaseUnusedBossAnimAtlases(neededBoss);

    this.heroArtId = this.resolveHeroArtId(sim);
    const neededCore = new Set<UnitArt>(this.baselineArtOnly ? ALL_UNIT_ART : [this.heroArtId]);
    if (!this.baselineArtOnly) {
      for (let i = 0; i < sim.count; i++) {
        const coreArt = this.resolveCoreArtId(sim, i);
        if (coreArt) neededCore.add(coreArt);
      }
    }
    // T-044: only the hero and the units near the start position block the loading
    // screen. Every other sheet is queued for the background slice loader
    // (startProgressiveLoading) and swaps in through the draw loop when ready.
    this.deferredCore.clear();
    this.deferredExtendedFamilies.clear();
    this.deferredEnemyFamilies.clear();
    this.deferredBossSlugs.clear();
    const START_RADIUS_TILES = 20;
    const startTx = sim.x[0]! / FP;
    const startTy = sim.y[0]! / FP;
    const nearStart = (i: number): boolean => {
      const dx = sim.x[i]! / FP - startTx;
      const dy = sim.y[i]! / FP - startTy;
      return dx * dx + dy * dy <= START_RADIUS_TILES * START_RADIUS_TILES;
    };
    const criticalCore = new Set<UnitArt>(this.baselineArtOnly ? ALL_UNIT_ART : [this.heroArtId]);
    const criticalExtended = new Set<string>(this.baselineArtOnly ? neededExtended : []);
    const criticalEnemy = new Set<string>(this.baselineArtOnly ? [] : []);
    const criticalBoss = new Set<string>(this.baselineArtOnly ? [] : []);
    if (!this.baselineArtOnly) {
      for (let i = 0; i < sim.count; i++) {
        if (sim.hidden[i] || !nearStart(i)) continue;
        const coreArt = this.resolveCoreArtId(sim, i);
        if (coreArt) criticalCore.add(coreArt);
        const fam = sim.cb.family[i];
        const bossSlug = this.resolveBossAnimSlug(fam);
        if (bossSlug) {
          criticalBoss.add(bossSlug);
          continue;
        }
        const enemyFam = this.resolveEnemyAnimFamily(fam);
        if (enemyFam) criticalEnemy.add(enemyFam);
        else if (fam && this.resolveExtendedArtId(fam)) criticalExtended.add(fam);
      }
    }
    for (const unit of neededCore) if (!criticalCore.has(unit)) this.deferredCore.add(unit);
    for (const fam of neededExtended) if (!criticalExtended.has(fam)) this.deferredExtendedFamilies.add(fam);
    for (const fam of neededEnemy) if (!criticalEnemy.has(fam)) this.deferredEnemyFamilies.add(fam);
    for (const slug of neededBoss) if (!criticalBoss.has(slug)) this.deferredBossSlugs.add(slug);
    this.backgroundLoadActive =
      this.deferredCore.size > 0 ||
      this.deferredExtendedFamilies.size > 0 ||
      this.deferredEnemyFamilies.size > 0 ||
      this.deferredBossSlugs.size > 0;
    const coreList = [...criticalCore];
    const coreSettled = await runWithPool(
      coreList.map((unit) => () => UnitAtlas.load(unit, DEFAULT_LOAD_TIMEOUT_MS)),
      DEFAULT_ATLAS_CONCURRENCY,
    );
    bootMark('core-atlases');
    const atlases: UnitAtlas[] = [];
    for (let idx = 0; idx < coreSettled.length; idx++) {
      const r = coreSettled[idx]!;
      if (r.status === 'fulfilled') {
        atlases.push(r.value);
      } else {
        console.warn(`[render] Core atlas fallback for ${coreList[idx]}:`, r.reason);
      }
    }
    bootMark('core-pool');
    const extraAtlases = await loadAllExtraAtlases(DEFAULT_ATLAS_CONCURRENCY, DEFAULT_LOAD_TIMEOUT_MS);
    bootMark('extra-atlases');
    if (!this.baselineArtOnly && criticalExtended.size > 0) {
      await runWithPool(
        [...criticalExtended].map((fam) => () => this.loadExtendedFamilyAtlas(fam)),
        DEFAULT_ATLAS_CONCURRENCY,
      );
    }
    if (!this.baselineArtOnly && criticalEnemy.size > 0) {
      await runWithPool(
        [...criticalEnemy].map((fam) => () => this.loadEnemyAnimAtlas(fam)),
        DEFAULT_ATLAS_CONCURRENCY,
      );
    }
    if (!this.baselineArtOnly && criticalBoss.size > 0) {
      await runWithPool(
        [...criticalBoss].map((slug) => () => this.loadBossAnimAtlas(slug)),
        DEFAULT_ATLAS_CONCURRENCY,
      );
    }
    bootMark('extended-atlases');
    this.loadedAtlases = atlases;
    this.extraAtlases = extraAtlases;
    this.spellVfxLayer.setAtlases(extraAtlases?.spellVfx, extraAtlases?.staticVfx);
    this.atlasByArt = new Map<string, UnitAtlas>(atlases.map((a) => [a.unit, a]));
    for (let i = 0; i < sim.count; i++) {
      const { sprite, baseTint } = this.createUnitSprite(sim, i);
      this.baseTint.push(baseTint);
      this.sprites.push(sprite);
      this.world.addChild(sprite);
    }
    const vram = this.ensureVram();
    for (const atlas of atlases) {
      const artId = atlas.unit as UnitArt;
      vram.register(
        {
          key: `core:${artId}`,
          bytes: this.textureFootprint(atlas.source),
          pinned: artId === this.heroArtId,
          onEvict: () => {
            const cur = this.atlasByArt.get(artId);
            if (cur === atlas && !this.isCoreArtInUse(artId)) {
              atlas.source.destroy(true);
              this.atlasByArt.delete(artId);
              this.loadedAtlases = this.loadedAtlases.filter((a) => a !== atlas);
            }
          },
        },
        (key) => this.isVramKeyEvictable(key),
      );
    }
    if (extraAtlases) {
      for (const [k, packed] of Object.entries(extraAtlases)) {
        if (packed?.baseTexture) {
          vram.register(
            {
              key: `extra:${k}`,
              bytes: this.textureFootprint(packed.baseTexture),
              pinned: true,
              onEvict: () => {},
            },
            (key) => this.isVramKeyEvictable(key),
          );
        }
      }
    }
    vram.register(
      {
        key: 'core:fog',
        bytes: this.textureFootprint(this.fogTex),
        pinned: true,
        onEvict: () => {},
      },
      (key) => this.isVramKeyEvictable(key),
    );
    bootMark('sprites-built');

    this.dbgGrid.visible = false;
    this.dbgPath.visible = false;
    this.world.addChild(
      this.shots,
      atlasOverlay.overlayLayer,
      this.feel.sparkGraphics,
      this.feel.bubbleGraphics,
      this.feel.slashGraphics,
      this.swingTrailGraphics,
      this.heroGearGraphics,
      this.fxWorldGfx,
      this.fxAddGfx,
      this.spellVfxLayer.container,
      this.vfx.airLayer,
      fog,
      this.dbgGrid,
      this.dbgPath,
    );

    const stageItems: Container[] = [this.world];
    stageItems.push(...this.ensureLightingPass().initStageLayers());
    stageItems.push(this.gradeOverlay);
    if (typeof document !== 'undefined') {
      this.vignette = this.makeVignette();
      stageItems.push(this.vignette);
    }
    if (this.aestheticVfx) stageItems.push(this.aestheticVfx.weatherLayer);
    this.atmosphereLayers = new AtmosphereLayers({ quality: this.quality });
    stageItems.push(this.atmosphereLayers.layer);
    this.world.addChild(this.grassLayer.frontLayer);
    if (this.feel.floaterContainer) stageItems.push(this.feel.floaterContainer);
    stageItems.push(this.nameplates.container, this.overlay);
    this.app.stage.addChild(...stageItems);
    if (this.artPreviewMode) {
      this.artPreview = new ArtPreview(atlases);
      this.app.stage.addChild(this.artPreview.layer);
    }
    this.centerOn(sim.x[0] / FP, sim.y[0] / FP);
    this.ambientTimeSec = sim.tick / TICKS_PER_SECOND;
    this.updateChunks();
    bootMark('chunks-baked');
    this.setQuality(this.quality);
    bootMark('stage-built');
    await this.warmupCombatPipeline();
    bootMark('warmup');
  }

  /**
   * A-12: Pixi compiles a shader program on the first draw that needs it and
   * uploads atlas textures on first bind, so the first combat frame used to pay
   * the shader compile plus the 2048² atlas uploads *during the fight* (CDP
   * profile of `?battle&playtest=1`). Drawing the fully assembled stage once
   * here spends that cost while the loading screen still covers the canvas. The
   * temp nodes only exist to reach the pipelines the first frame may not touch
   * yet (text, textured/rounded graphics, additively blended sprites, particles).
   *
   * Known gap: Pixi builds a second `batch-vertex` program when a render group's
   * batcher picks a different `maxTextures` than the first; that duplicate can
   * still compile on the first frame of a group it has not seen. It is one small
   * compile, not the multi-hundred-ms upload, so it is left to Pixi.
   */
  private async warmupCombatPipeline(): Promise<void> {
    // Low-tier phones already pay for one frame at a time; an extra full-stage
    // draw costs more RAM/time there than the hitch it removes.
    if (this.quality === 0 || !this.app?.renderer) return;
    await this.warmupGpuUploads();
    const layer = new Container();
    layer.eventMode = 'none';
    const g = new Graphics();
    g.rect(0, 0, 2, 2).fill(0xffffff);
    g.moveTo(0, 0).lineTo(2, 2).stroke({ color: 0xffffff, width: 1 });
    const label = new Text({ text: 'A12', style: { fontFamily: 'Georgia, serif', fontSize: 8, fill: 0xffffff } });
    const glow = new Sprite(Texture.WHITE);
    glow.blendMode = 'add';
    // Combat VFX render through a ParticleContainer, which has its own shader
    // program; without a particle here it still compiled on the first hit.
    let particles: ParticleContainer | null = null;
    try {
      particles = new ParticleContainer({ dynamicProperties: { position: true, scale: true, color: true, uvs: true } });
      particles.addParticle(new Particle({ texture: Texture.WHITE }));
    } catch {
      particles = null;
    }
    layer.addChild(g, label, new Sprite(Texture.WHITE), glow);
    if (particles) layer.addChild(particles);
    layer.alpha = 0.001;
    this.app.stage.addChild(layer);
    try {
      this.app.render();
    } finally {
      this.app.stage.removeChild(layer);
      layer.destroy({ children: true });
    }
  }

  /**
   * A-12: uploads every texture the assembled stage already references, plus the
   * extra atlases that are only bound on their first mid-fight draw (2048² unit
   * sheets used to upload inside the fight). Safe to call without a GL context.
   */
  private async warmupGpuUploads(): Promise<void> {
    const renderer = this.app?.renderer;
    if (this.quality === 0 || !renderer) return;
    try {
      await renderer.prepare?.upload(this.app.stage);
    } catch {
      // prepare is optional; the render below still compiles the programs
    }
    for (const packed of Object.values(this.extraAtlases ?? {})) {
      if (!packed) continue;
      try {
        renderer.texture.initSource(packed.baseTexture.source);
      } catch {
        // a missing source just uploads on first use as before
      }
    }
  }

  private readonly onWindowResize = (): void => {
    // Pixi has already resized the canvas to the new window; re-apply the capped
    // DPR in case the move crossed displays or the browser zoom changed.
    this.applyResolution();
  };

  private targetResolution(): number {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    if (!this.customResolution) return [Math.min(dpr, 1), Math.min(dpr, 1.5), Math.min(dpr, 2)][this.quality] ?? 1;
    const value = Math.min(dpr, this.dprCap) * this.resolutionScale;
    return Math.round(Math.max(0.5, Math.min(3, value)) * 100) / 100;
  }

  private applyResolution(): void {
    const res = this.targetResolution();
    try {
      if (this.app.renderer && Math.abs(this.app.renderer.resolution - res) > 0.001) {
        this.app.renderer.resolution = res;
        if (typeof window !== 'undefined') {
          this.app.renderer.resize(window.innerWidth, window.innerHeight);
        }
      }
    } catch {
      // a renderer that cannot change resolution keeps the old one
    }
  }

  /**
   * Q152: set the DPR cap and adaptive resolution multiplier without touching
   * effect quality. Called by the auto-tuner when only resolution should move.
   */
  setResolutionProfile(dprCap: number, scale: number): void {
    this.dprCap = Number.isFinite(dprCap) ? Math.max(0.5, Math.min(3, dprCap)) : 2;
    this.resolutionScale = Number.isFinite(scale) ? Math.max(0.4, Math.min(1, scale)) : 1;
    this.customResolution = true;
    this.applyResolution();
  }

  /** Q152: apply effect tier + resolution profile in one go. */
  setGraphics(effectQuality: number, dprCap: number, scale: number): void {
    this.dprCap = Number.isFinite(dprCap) ? Math.max(0.5, Math.min(3, dprCap)) : 2;
    this.resolutionScale = Number.isFinite(scale) ? Math.max(0.4, Math.min(1, scale)) : 1;
    this.customResolution = true;
    this.setQuality(effectQuality);
  }

  /** Effective render resolution currently requested (for diagnostics/UI). */
  get effectiveResolution(): number {
    return this.app?.renderer ? this.app.renderer.resolution : this.targetResolution();
  }

  get resolutionProfile(): { dprCap: number; scale: number; custom: boolean } {
    return { dprCap: this.dprCap, scale: this.resolutionScale, custom: this.customResolution };
  }

  /** 0 Low, 1 Medium, 2 High: resolution, lighting, hit-point bars and floating numbers. */
  setQuality(q: number): void {
    this.quality = Math.max(0, Math.min(2, q));
    this.vfx?.setQuality(this.quality);
    this.aestheticVfx?.setQuality(this.quality);
    this.atmosphereLayers?.setQuality(this.quality);
    this.grassLayer?.setQuality(this.quality);
    this.waterLayer?.setQuality(this.quality);
    this.unitShadows?.setQuality(this.quality);
    this.fxEngine.setQuality(this.quality === 0 ? 'low' : 'high');
    this.fxEngine.setReducedMotion(isReducedMotionActive());
    this.applyResolution();
    this.ensureLightingPass().syncQuality(this.quality, this.fxEngine.dynamicLighting.isEnabled());
  }

  private burst(x: number, y: number, r: number, ms: number, color: number, fill: boolean, now: number, el = 0): void {
    if (this.bursts.length < 40) this.bursts.push({ x, y, born: now, r, ms, color, fill, el });
  }

  private viewAdapter?: RenderViewAdapter;

  /** CAM-1: switch the public view math (toTile/pointScreen/unitScreen/viewTiles) to the iso layer. */
  setViewAdapter(adapter?: RenderViewAdapter): void {
    this.viewAdapter = adapter;
  }

  /** Screen position of a fixed-point world point. */
  pointScreen(fx: number, fy: number): [number, number] {
    if (this.viewAdapter) return this.viewAdapter.pointScreen(fx, fy);
    return this.ensureCamera().pointScreen(fx, fy);
  }

  /** Zero-allocation screen position of a fixed-point world point. */
  pointScreenInto(fx: number, fy: number, out: [number, number]): [number, number] {
    if (this.viewAdapter) return this.viewAdapter.pointScreenInto(fx, fy, out);
    return this.ensureCamera().pointScreenInto(fx, fy, out);
  }

  setBiome(biomeOrAct: BiomeWeatherType | BiomeAct | number | string): void {
    if (typeof biomeOrAct === 'number') {
      (this.aestheticVfx as AestheticVfxSystem | undefined)?.setBiome(biomeOrAct);
    } else if (biomeOrAct === 'swamp' || biomeOrAct === 'desert' || biomeOrAct === 'caves' || biomeOrAct === 'hell') {
      (this.aestheticVfx as AestheticVfxSystem | undefined)?.setBiome(biomeOrAct);
    } else {
      const fx = resolveFxBiomeName(biomeOrAct);
      const act = fx === 'desert' ? 2 : fx === 'crypt' ? 3 : fx === 'caldera' ? 4 : 1;
      (this.aestheticVfx as AestheticVfxSystem | undefined)?.setBiome(act);
    }
    this.currentBiomeName = resolveFxBiomeName(biomeOrAct);
    this.currentWeather = biomeToDefaultWeather(this.currentBiomeName);
    this.fxEngine.dynamicLighting.setBiome(this.currentBiomeName);
    this.fxEngine.regionGrade.setContext({
      biome: this.currentBiomeName,
      region: this.currentRegionName,
      weather: this.currentWeather,
    });
  }

  /** Set region name and optional weather override for A7 region color grading. */
  setRegionContext(ctx: { biome?: string; region?: string; weather?: WeatherKind }): void {
    if (ctx.biome !== undefined) {
      this.currentBiomeName = resolveFxBiomeName(ctx.biome);
      this.fxEngine.dynamicLighting.setBiome(this.currentBiomeName);
    }
    if (ctx.region !== undefined) this.currentRegionName = ctx.region;
    if (ctx.weather !== undefined) this.currentWeather = ctx.weather;
    this.fxEngine.regionGrade.setContext({
      biome: this.currentBiomeName,
      region: this.currentRegionName,
      weather: this.currentWeather,
    });
  }

  /** Start a region intro camera pan from (fromTx, fromTy) back to (toTx, toTy) in tile coordinates. */
  triggerIntroPan(fromTx: number, fromTy: number, toTx: number, toTy: number, regionName: string, durationMs = 2200): boolean {
    return this.ensureCamera().triggerIntroPan(fromTx, fromTy, toTx, toTy, regionName, this.fxEngine.cameraPolish, durationMs);
  }

  getBiome(): BiomeWeatherType {
    return (this.aestheticVfx as AestheticVfxSystem | undefined)?.getBiome() ?? 'swamp';
  }

  setWeatherEnabled(enabled: boolean): void {
    (this.aestheticVfx as AestheticVfxSystem | undefined)?.setEnabled(enabled);
  }

  isWeatherEnabled(): boolean {
    return this.aestheticVfx?.isEnabled() ?? true;
  }

  /**
   * Weight and reaction for one landed hit (render layer): short hit-stop
   * (longer for heavy/crit/kill, zero under reduced motion via feel/trigger),
   * directional visual knockback + flinch rotation on the struck unit.
   */
  private handleHitEvent(sim: Sim, e: Fx, now: number): void {
    const cb = sim.cb;
    let hitIdx = -1;
    let srcIdx = -1;
    for (let u = 0; u < sim.count; u++) {
      const target = cb.tgt[u];
      if (cb.hp[u] > 0 && target >= 0 && target < sim.count && sim.x[target] === e.x && sim.y[target] === e.y) {
        srcIdx = u;
        hitIdx = target;
        break;
      }
    }
    if (hitIdx < 0) {
      // Spells/AoE do not always set tgt: fall back to the unit standing at the event point.
      for (let u = 0; u < sim.count; u++) {
        if (!sim.hidden[u] && sim.x[u] === e.x && sim.y[u] === e.y) { hitIdx = u; break; }
      }
    }
    const isHero = sim.team[0] === 0 && e.x === sim.x[0] && e.y === sim.y[0];
    const isCrit = e.v >= 18 || e.el > 0;
    let dirX = 1;
    let dirY = 0;
    if (hitIdx >= 0) {
      if (srcIdx >= 0) {
        dirX = e.x - sim.x[srcIdx];
        dirY = e.y - sim.y[srcIdx];
      } else {
        const d = (sim.dir[hitIdx] ?? 0) & 15;
        dirX = DIR_COS[d] ?? 1;
        dirY = DIR_SIN[d] ?? 0;
      }
      const len = Math.hypot(dirX, dirY);
      if (len > 1e-4) { dirX /= len; dirY /= len; }
      else { dirX = 1; dirY = 0; }
    }
    const killed = hitIdx >= 0 && cb.hp[hitIdx] <= 0;
    const isFlinch = hitIdx >= 0 && (isCrit || e.v >= Math.ceil(cb.hpMax[hitIdx] / 12) || e.v >= 12);

    if (hitIdx >= 0) {
      const strength = isCrit
        ? HIT_REACTION.critPx
        : killed
          ? HIT_REACTION.killPx
          : isFlinch
            ? HIT_REACTION.heavyPx
            : HIT_REACTION.strengthPx;
      const duration = isFlinch || killed ? HIT_REACTION.critDurationMs : HIT_REACTION.durationMs;
      this.hitReactions?.trigger(hitIdx, dirX, dirY, strength, duration, now, this.reducedMotion);
    }

    if (isCrit) {
      this.feel?.addTrauma(0.4);
      this.feel?.triggerHitStop(HIT_STOP.critMs, now);
    } else if (killed) {
      this.feel?.addTrauma(0.32);
      this.feel?.triggerHitStop(HIT_STOP.killMs, now);
    } else if (isFlinch) {
      this.feel?.addTrauma(0.24);
      this.feel?.triggerHitStop(HIT_STOP.heavyMs, now);
    } else {
      if (isHero) this.feel?.addTrauma(0.2);
      this.feel?.triggerHitStop(HIT_STOP.hitMs, now);
    }
  }

  private runFx(sim: Sim, now: number): void {
    const fx = sim.cb.fx;
    this.vfx?.observeFx(sim, now);
    const k = TILE / FP;
    // Damage numbers and combat labels are the player's core hit feedback, so
    // they are created on every quality level. At Low the feel layer already
    // runs a lean variant (fewer at once, no halo) — see resolveDamageNumberStyle.
    // Only the heavy visual effects below stay behind the quality gate.
    for (const e of fx) {
      const tile = Math.floor(e.y / FP) * this.map.w + Math.floor(e.x / FP);
      if (!sim.visible[tile]) continue;
      const wx = e.x * k;
      const wy = e.y * k - 22;
      const sx = wx * this.zoom - this.camX;
      const sy = wy * this.zoom - this.camY;
      if (sx < -20 || sy < -20 || sx > this.viewW + 20 || sy > this.viewH + 20) continue;
      if (e.type === 0) {
        this.handleHitEvent(sim, e, now);
      } else if (e.type === 1) this.feel.addDamageFloater('miss', wx, wy, 0xbbbbbb, false, false, now);
      else if (e.type === 3) this.feel.addDamageFloater(`+${e.v} gold`, wx, wy, 0xffd84a, false, false, now);
      else if (e.type === 4) this.feel.addDamageFloater('no mana', wx, wy, 0x6a8cff, false, false, now);
      else if (e.type === 7 && e.v > 0) {
        // Q4: floating combat numbers disabled (hit-flash, shake, particles and audio remain).
      }
      else if (e.type === 8 && e.v < 16) this.feel.addDamageFloater(S.statuses[e.v], wx, wy, STATUS_COLORS[e.v], false, false, now);
      else if (e.type === 11) this.feel.addDamageFloater('blocked', wx, wy, 0x70c8ff, false, false, now);
      else if (e.type === 6) {
        if (e.el >= 2 && e.el <= 10 && e.v >= 0 && e.v < SKILL_NAMES.length) {
          this.feel.addDamageFloater(`${SKILL_NAMES[e.v]} ${e.el}`, wx, wy, 0xffd84a, false, false, now);
        }
      }
    }
    if (this.quality > 0) {
      for (const e of fx) {
        const tile = Math.floor(e.y / FP) * this.map.w + Math.floor(e.x / FP);
        if (!sim.visible[tile]) continue;
        const wx = e.x * k;
        const wy = e.y * k - 22;
        const sx = wx * this.zoom - this.camX;
        const sy = wy * this.zoom - this.camY;
        if (sx < -20 || sy < -20 || sx > this.viewW + 20 || sy > this.viewH + 20) continue;
        if (e.type === 0) {
          const isCrit = e.v >= 18 || e.el > 0;
          let dirX = 1;
          let dirY = 0;
          let hitIdx = -1;
          for (let u = 0; u < sim.count; u++) {
            if (sim.cb.hp[u] > 0 && sim.cb.tgt[u] >= 0) {
              const target = sim.cb.tgt[u];
              if (sim.x[target] === e.x && sim.y[target] === e.y) {
                dirX = e.x - sim.x[u];
                dirY = e.y - sim.y[u];
                hitIdx = target;
                break;
              }
            }
          }
          const len = Math.hypot(dirX, dirY) || 1;
          dirX /= len;
          dirY /= len;
          const angle = Math.atan2(dirY, dirX);
          const isFlinch = hitIdx >= 0 && (isCrit || e.v >= Math.ceil(sim.cb.hpMax[hitIdx] / 12) || e.v >= 12);

          if (e.el === 0) {
            this.feel?.spawnBlood(wx, wy + 16, dirX, dirY, isCrit ? 14 : isFlinch ? 8 : 4);
            this.feel?.spawnSlash(wx, wy + 12, angle, isCrit, isCrit ? 0xffd700 : 0xf0f0f0, isCrit ? 34 : 24);
          } else {
            this.feel?.spawnSparks(wx, wy + 12, ELEM_COLOR[e.el], isCrit ? 16 : isFlinch ? 10 : 6, isCrit ? 130 : 85);
          }
          this.vfx?.spawnHitSpray(wx, wy + 12, dirX, dirY, e.el === 0, isCrit);

          const hitEv = this._hitEventScratch;
          hitEv.x = wx;
          hitEv.y = wy + 12;
          hitEv.dirX = dirX;
          hitEv.dirY = dirY;
          hitEv.damage = e.v;
          hitEv.maxHp = hitIdx >= 0 ? sim.cb.hpMax[hitIdx] : Math.max(1, e.v * 2);
          hitEv.isCrit = isCrit;
          hitEv.unitId = hitIdx >= 0 ? hitIdx : undefined;
          hitEv.family = hitIdx >= 0 ? sim.cb.family[hitIdx] : undefined;
          this.fxEngine.hitFeedback.onHit(hitEv);
        } else if (e.type === 5) {
          const radPx = Math.max(24, (e.v / 10) * TILE);
          if (!this.vfx?.isApexCast(this.lastCastSid)) this.burst(e.x * k, e.y * k, radPx, 480, ELEM_COLOR[e.el], true, now, e.el);
          this.spellVfxLayer.aura(resolveAreaStatic(e.el), wx, wy, TILE, now);
          this.fxEngine.spellVfx.emitGroundLightBurst(e.x * k, e.y * k, e.el, radPx * 0.95, 380);
          this.fxEngine.dynamicLighting.emitSpellLight(e.x * k, e.y * k, e.el, radPx * 1.45, 420, 1.05);
        } else if (e.type === 9) {
          this.lastCastSid = e.v;
          if (!this.vfx?.isApexCast(e.v)) this.burst(e.x * k, e.y * k - 8, 14, 260, ELEM_COLOR[e.el], false, now, e.el);
          {
            const spell = SPELLS[e.v];
            this.spellVfxLayer.play(resolveSpellClip(spell?.name, e.el), wx, wy, TILE, now);
            const aura = resolveSpellAura(spell?.name, Boolean(spell?.heal));
            if (aura) this.spellVfxLayer.aura(aura, wx, wy, TILE, now);
          }
          this.fxEngine.spellVfx.emitGroundLightBurst(e.x * k, e.y * k - 8, e.el, 44, 260);
          this.fxEngine.dynamicLighting.emitSpellLight(e.x * k, e.y * k - 10, e.el, 105, 320, 0.85);
          const heroId = sim.hero?.id ?? 0;
          if (sim.count > heroId && Math.hypot(sim.x[heroId] - e.x, sim.y[heroId] - e.y) < FP * 1.5) {
            const dirIdx = sim.dir[heroId] & 15;
            this.fxEngine.cameraPolish.triggerSpellRecoil(DIR_COS[dirIdx], DIR_SIN[dirIdx], 4.5);
          }
        } else if (e.type === 10) this.burst(e.x * k, e.y * k - 6, 22, 420, e.v === 1 ? BUFF_COLOR : ELEM_COLOR[5], e.v !== 2, now, e.v === 1 ? 0 : 5);
      }
    }
    fx.length = 0;
    this.animation?.clearedFx();
  }

  centerOn(tx: number, ty: number): void {
    this.ensureCamera().centerOn(tx, ty);
  }

  clamp(): void {
    // CAM-1: the isometric camera centres on the hero near map edges too (the 2:1 view sees far
    // fewer tiles than the top-down clamp assumes), so the top-down edge clamp is skipped while
    // the iso view adapter is active.
    if (this.viewAdapter) return;
    this.ensureCamera().clamp();
  }

  pan(dx: number, dy: number): void {
    this.ensureCamera().pan(dx, dy);
  }

  /** Change zoom by whole steps, keeping the world point under (sx, sy) fixed. */
  zoomBy(dir: 1 | -1, sx: number, sy: number): void {
    this.ensureCamera().zoomBy(dir, sx, sy, this.fxEngine.cameraPolish);
  }

  stepFollow(targetTileX: number, targetTileY: number, dtMs: number): boolean {
    return this.ensureCamera().stepFollow(targetTileX, targetTileY, dtMs, this.fxEngine.cameraPolish);
  }

  stepEdgeScroll(pointerX: number, pointerY: number, dtMs: number, marginPx?: number, maxSpeedPx?: number): boolean {
    return this.ensureCamera().stepEdgeScroll(pointerX, pointerY, dtMs, this.fxEngine.cameraPolish, marginPx, maxSpeedPx);
  }

  /** F3 overlay: tile grid with blocked tiles (built once) and the A* paths of the given units (redrawn per frame). */
  setDebug(on: boolean): void {
    this.dbgGrid.visible = on;
    this.dbgPath.visible = on;
    if (!on || this.dbgBuilt) return;
    this.dbgBuilt = true;
    const g = this.dbgGrid;
    const { w, h, blocked, height } = this.map;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (blocked[i]) g.rect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2).fill({ color: 0xff3030, alpha: 0.35 });
        else if (height[i]) g.rect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2).fill({ color: 0xffffff, alpha: 0.05 * height[i] });
      }
    }
    for (let x = 0; x <= w; x++) g.moveTo(x * TILE, 0).lineTo(x * TILE, h * TILE);
    for (let y = 0; y <= h; y++) g.moveTo(0, y * TILE).lineTo(w * TILE, y * TILE);
    g.stroke({ color: 0x000000, width: 1, alpha: 0.25 });
  }

  drawDebugPaths(sim: Sim, ids: readonly number[]): void {
    const g = this.dbgPath;
    g.clear();
    const k = TILE / FP;
    for (const i of ids) {
      const pts = sim.pathOf(i);
      g.moveTo(sim.x[i] * k, sim.y[i] * k);
      if (pts) {
        for (let n = sim.wp[i]; n < pts.length / 2; n++) g.lineTo(pts[2 * n] * k, pts[2 * n + 1] * k);
      }
      g.lineTo(sim.tx[i] * k, sim.ty[i] * k);
      g.stroke({ color: 0x40ffff, width: 2, alpha: 0.8 });
      if (pts) for (let n = sim.wp[i]; n < pts.length / 2; n++) g.circle(pts[2 * n] * k, pts[2 * n + 1] * k, 3).fill(0x40ffff);
    }
  }

  /** World point in tiles for a screen point. */
  toTile(sx: number, sy: number): [number, number] {
    if (this.viewAdapter) return this.viewAdapter.toTile(sx, sy);
    return this.ensureCamera().toTile(sx, sy);
  }

  /** Screen position of a world tile (top-left corner), matching the active view. */
  tileScreen(tx: number, ty: number): [number, number] {
    if (this.viewAdapter) return this.viewAdapter.tileScreen(tx, ty);
    return [tx * TILE * this.zoom - this.camX, ty * TILE * this.zoom - this.camY];
  }

  /** Screen position of unit i using the last drawn interpolated position, or null when off-screen. */
  unitScreen(i: number): [number, number] | null {
    if (this.viewAdapter) return this.viewAdapter.unitScreen(i);
    const s = this.sprites[i];
    if (!s || !s.visible) return null;
    const x = s.x * this.zoom - this.camX;
    const y = (s.y - 6) * this.zoom - this.camY;
    return x < -40 || y < -40 || x > this.viewW + 40 || y > this.viewH + 40 ? null : [x, y];
  }

  /** Diagnostics: speech bubbles currently visible above routine NPCs. */
  npcBubbles(): Array<{ text: string; x: number; y: number; visible: boolean }> {
    return this._atlasOverlay?.bubbleDebug() ?? [];
  }

  /** Diagnostics: paket12 16-dir atlases currently decoded (unit keys). */
  paket12Loaded(): string[] {
    return loadedPaket12Units();
  }

  unitArt(i: number) {
    const sprite = this.sprites[i];
    if (sprite instanceof UnitSprite || sprite instanceof EnemyAnimSprite || sprite instanceof BossAnimSprite || sprite instanceof Paket12AnimSprite) return sprite.inspect();
    return null;
  }

  /** Observe each completed step, including catch-up steps that are never drawn. */
  observe(sim: Sim): void {
    this.animation?.observe(sim);
  }
  resetAnimation(sim: Sim): void {
    this.animation?.reset(sim);
    this.moveSmooth?.reset();
    this.hitReactions?.clear();
    this.corpseSince = [];
  }
  animationPose(sim: Sim, id: number): AnimationPose {
    const out: AnimationPose = { clip: 'stand', frame: 0, age: 0, finished: false, unresolved: false };
    this.animation?.sample(sim, id, out);
    return out;
  }

  previewArt() {
    return this.artPreview?.inspect() ?? null;
  }

  /** On-demand snapshot only; atlas bytes estimate RGBA storage, not total GPU/process memory. */
  artMetrics() {
    const families: Record<string, number> = Object.fromEntries(ALL_UNIT_ART.map((u) => [u, 0]));
    const sources = new Set<number>();
    let artSprites = 0;
    let visibleArtSprites = 0;
    let onScreenArtSprites = 0;
    let filteredArtSprites = 0;
    let approxAtlasBytes = 0;
    for (const s of this.sprites) {
      if (!(s instanceof UnitSprite)) continue;
      artSprites++;
      families[s.atlas.unit] = (families[s.atlas.unit] ?? 0) + 1;
      const info = s.inspect();
      if (info.filters || s.filters) filteredArtSprites++;
      if (s.visible) {
        visibleArtSprites++;
        const x = s.x * this.zoom - this.camX;
        const y = s.y * this.zoom - this.camY;
        if (x >= 0 && y >= 0 && x < this.viewW && y < this.viewH) onScreenArtSprites++;
      }
      const source = s.atlas.source.source;
      if (!sources.has(source.uid)) {
        sources.add(source.uid);
        approxAtlasBytes += source.pixelWidth * source.pixelHeight * 4;
      }
    }
    for (const atlas of this.loadedAtlases) {
      const source = atlas.source.source;
      if (!sources.has(source.uid)) {
        sources.add(source.uid);
        approxAtlasBytes += source.pixelWidth * source.pixelHeight * 4;
      }
    }
    for (const atlas of this.extendedAtlases?.values() ?? []) {
      const source = atlas.source.source;
      if (!sources.has(source.uid)) {
        sources.add(source.uid);
        approxAtlasBytes += source.pixelWidth * source.pixelHeight * 4;
      }
    }
    for (const atlas of HelmetAtlas.loaded()) {
      const source = atlas.source.source;
      if (!sources.has(source.uid)) {
        sources.add(source.uid);
        approxAtlasBytes += source.pixelWidth * source.pixelHeight * 4;
      }
    }
    return {
      loadedFamilies: [
        ...this.loadedAtlases.map((a) => a.unit),
        ...(this.extendedAtlases ? [...this.extendedAtlases.keys()] : []),
      ],
      stress: this.artStress,
      totalSprites: this.sprites.length,
      artSprites,
      visibleArtSprites,
      onScreenArtSprites,
      families,
      uniqueGpuSources: sources.size,
      approxAtlasBytes,
      filteredArtSprites,
      layersPerArtSprite: 4,
      quality: this.quality,
      resolution: this.app.renderer.resolution,
    };
  }

  /** Camera rectangle in tiles. */
  viewTiles(): { x0: number; y0: number; x1: number; y1: number } {
    if (this.viewAdapter) return this.viewAdapter.viewTiles();
    return this.ensureCamera().viewTiles();
  }

  private updateChunks(): void {
    this.ensureChunkCache().update(
      this.map,
      this.ensureCamera().viewTilesInto(this._viewTiles),
      this.currentBiomeName === 'highlands' ? 0.55 : 0,
    );
  }

  private updateFog(sim: Sim): void {
    if (!this.fogBuf32) return;
    const w = this.map.w;
    const h = this.map.h;
    const cur = this.fogCur;
    const tgt = this.fogTgt;
    if (sim.fogVersion !== this.fogSeen) {
      this.fogSeen = sim.fogVersion;
      const vis = sim.visible;
      const exp = sim.explored;
      const len = w * h;
      for (let i = 0; i < len; i++) tgt[i] = vis[i] ? 0 : exp[i] ? 0x82 / 255 : 0xf5 / 255;
      if (!this.fogReady) {
        cur.set(tgt); // first frame / restore: no fade-in from black
        this.fogReady = true;
        this.upsampleFog(0, 0, w - 1, h - 1);
        this.fogTex.source.update();
        this.fogAnimating = false;
        return;
      }
      this.fogAnimating = true;
    }
    if (!this.fogAnimating) return;
    // Temporal fade: exponential approach (~0.2 per call), snap when close.
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        const d = tgt[i]! - cur[i]!;
        if (d === 0) continue;
        cur[i] = Math.abs(d) < 0.01 ? tgt[i]! : cur[i]! + d * 0.2;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) {
      this.fogAnimating = false;
      return;
    }
    this.upsampleFog(x0 - 1, y0 - 1, x1 + 1, y1 + 1);
    this.fogTex.source.update();
  }

  /** Smoothstep-bilinear upsample of tile fog alpha into the S-times larger canvas, for the tile rect given. */
  private upsampleFog(tx0: number, ty0: number, tx1: number, ty1: number): void {
    const S = this.fogS;
    const w = this.map.w;
    const h = this.map.h;
    tx0 = Math.max(0, tx0);
    ty0 = Math.max(0, ty0);
    tx1 = Math.min(w - 1, tx1);
    ty1 = Math.min(h - 1, ty1);
    const W = w * S;
    const buf = this.fogBuf32;
    const cur = this.fogCur;
    const px0 = tx0 * S;
    const px1 = (tx1 + 1) * S - 1;
    const colI = new Int32Array(px1 - px0 + 1);
    const colJ = new Int32Array(colI.length);
    const colF = new Float32Array(colI.length);
    for (let px = px0; px <= px1; px++) {
      const u = (px + 0.5) / S - 0.5;
      const xi = Math.floor(u);
      const f = u - xi;
      colI[px - px0] = Math.max(0, Math.min(w - 1, xi));
      colJ[px - px0] = Math.max(0, Math.min(w - 1, xi + 1));
      colF[px - px0] = f * f * (3 - 2 * f);
    }
    for (let py = ty0 * S; py <= (ty1 + 1) * S - 1; py++) {
      const v = (py + 0.5) / S - 0.5;
      const yi = Math.floor(v);
      const fv = v - yi;
      const sv = fv * fv * (3 - 2 * fv);
      const r0 = Math.max(0, Math.min(h - 1, yi)) * w;
      const r1 = Math.max(0, Math.min(h - 1, yi + 1)) * w;
      const out = py * W;
      for (let px = px0; px <= px1; px++) {
        const c = px - px0;
        const fu = colF[c]!;
        const i = colI[c]!;
        const j = colJ[c]!;
        const top = cur[r0 + i]! + (cur[r0 + j]! - cur[r0 + i]!) * fu;
        const bot = cur[r1 + i]! + (cur[r1 + j]! - cur[r1 + i]!) * fu;
        const a = ((top + (bot - top) * sv) * 255 + 0.5) | 0;
        buf[out + px] = ((a << 24) | 0x000c0608) >>> 0;
      }
    }
    this.fogCv
      .getContext('2d')!
      .putImageData(this.fogImg, 0, 0, px0, ty0 * S, px1 - px0 + 1, (ty1 - ty0 + 1) * S);
  }

  /** Radial edge darkening, strength tied to daylight. One stretched sprite, quality > 0 only. */
  private updateVignette(daylight: number): void {
    if (!this.vignette) return;
    this.vignette.visible = this.quality > 0;
    if (!this.vignette.visible) return;
    this.vignette.width = this.viewW;
    this.vignette.height = this.viewH;
    this.vignette.alpha = 0.55 + 0.3 * (1 - Math.max(0, Math.min(1, daylight / 255)));
  }

  private makeVignette(): Sprite {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 144;
    const g = cv.getContext('2d')!;
    const grad = g.createRadialGradient(128, 72, 40, 128, 72, 150);
    grad.addColorStop(0, 'rgba(6,3,4,0)');
    grad.addColorStop(0.6, 'rgba(6,3,4,0.18)');
    grad.addColorStop(1, 'rgba(6,3,4,0.72)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 144);
    const sp = new Sprite(Texture.from(cv));
    sp.eventMode = 'none';
    return sp;
  }

  /** Day and night: one full-screen multiply layer, white at noon and blue-grey at night. */
  private updateLight(daylight: number): void {
    this.ensureLightingPass().renderAmbientFallback(daylight, this.viewW, this.viewH);
  }

  private drawHeroGearOverlays(
    sim: Sim,
    heroIdx: number,
    s: Sprite | UnitSprite,
    smoothAngle: number,
    now: number,
    isAttacking: boolean,
    attackProgress: number,
  ): void {
    const g = this.heroGearGraphics;
    if (!s.visible || sim.cb.hp[heroIdx] <= 0 || !isAttacking) return;

    const hero = sim.hero;
    const weaponId = hero ? hero.eq[Slot.Weapon] : -1;
    const weaponDef = weaponId >= 0 ? getItemDef(weaponId) : undefined;
    const weaponKind = classifyHeroWeapon(weaponDef);

    const hx = s.x;
    const hy = s.y;
    const scale = s.scale.x;
    const weaponAng = smoothAngle + (attackProgress - 0.5) * 1.8;
    const handX = hx + Math.cos(weaponAng) * (7 * scale);
    const handY = hy - 14 * scale + Math.sin(weaponAng) * (4 * scale);

    if (weaponKind === 'sword' || weaponKind === 'dagger' || weaponKind === 'axe' || weaponKind === 'mace') {
      const tipDist = (weaponKind === 'sword' ? 20 : 16) * scale;
      drawGlint(g, handX + Math.cos(weaponAng) * tipDist, handY + Math.sin(weaponAng) * tipDist, sim.tick, 77);
    } else if (weaponKind === 'staff' || weaponKind === 'wand') {
      const staffTipX = handX + Math.cos(weaponAng) * (24 * scale);
      const staffTipY = handY + Math.sin(weaponAng) * (24 * scale);
      const crystalPulse = 0.8 + 0.2 * Math.sin(now * 0.008);
      g.circle(staffTipX, staffTipY, 2.5 * scale * crystalPulse).fill({ color: 0x38bdf8, alpha: 0.6 });
      g.circle(staffTipX, staffTipY, 1.2 * scale).fill({ color: 0xffffff, alpha: 0.85 });
    }
  }

  draw(sim: Sim, px: Int32Array, py: Int32Array, alpha: number, v: View): void {
    if (this.contextLost) return;
    this.lastSim = sim;
    if (!v.paused) {
      this.ambientTimeSec = (sim.tick + alpha) / TICKS_PER_SECOND;
    }
    this.artPreview?.draw(sim.tick);
    const now = performance.now();
    const dtMs = this.lastDrawNow > 0 ? Math.min(100, now - this.lastDrawNow) : 16;
    this.lastDrawNow = now;
    this.ensureFxState();

    // Sync quality & reducedMotion with FxEngine (covers direct renderer.quality writes from main.ts)
    const wantFxQuality = this.quality === 0 ? 'low' : 'high';
    if (this.fxEngine.getConfig().quality !== wantFxQuality) {
      this.fxEngine.setQuality(wantFxQuality);
    }
    const reducedMotion = isReducedMotionActive();
    if (this.fxEngine.getConfig().reducedMotion !== reducedMotion) {
      this.fxEngine.setReducedMotion(reducedMotion);
    }
    // VFX1: same reduced-motion switch disables the shadow-bolt local flash and lowers its fragments.
    this.vfx?.setReducedMotion(reducedMotion);
    // The legacy feel layer owns the floater pool that draws the numbers, so it
    // needs the same two switches (RB-05: low quality caps concurrency, reduced
    // motion flattens the rise) instead of only detecting them in its constructor.
    this.feel.setQuality(wantFxQuality);
    this.feel.setReducedMotion(reducedMotion);
    this.reducedMotion = reducedMotion;
    this.moveSmooth?.beginFrame(dtMs);

    this.runFx(sim, now);
    this.spellVfxLayer.update(now);
    this.fxEngine.update(dtMs);
    this.fxEngine.regionGrade.setDaylight(sim.daylight);

    if (this.vfx) this.vfx.readRumbleOffset(this.rumbleVec);
    else {
      this.rumbleVec[0] = 0;
      this.rumbleVec[1] = 0;
    }
    const rx = this.rumbleVec[0];
    const ry = this.rumbleVec[1];
    this.feel?.update(dtMs / 1000, now, this.camX, this.camY, this.zoom);
    this.fxEngine.hitFeedback.readShake(this.shakeVec);
    this.fxEngine.cameraPolish.readTotalOffset(this.camOffset);
    const fxShake = this.shakeVec;
    const camPolish = this.camOffset;
    this.world.scale.set(this.zoom);
    this.world.position.set(
      -this.camX + rx + (this.feel?.shakeX ?? 0) + fxShake.x * 0.5 + camPolish.x,
      -this.camY + ry + (this.feel?.shakeY ?? 0) + fxShake.y * 0.5 + camPolish.y,
    );
    this.updateChunks();
    if (this.quality > 0 || (this.fogTick++ & 1) === 0) this.updateFog(sim);
    const vt = this.ensureCamera().viewTilesInto(this._viewTiles);
    const mw = this.map.w;
    const minTx = Math.max(0, Math.floor(vt.x0));
    const maxTx = Math.min(mw - 1, Math.ceil(vt.x1));
    const minTy = Math.max(0, Math.floor(vt.y0));
    const maxTy = Math.min(this.map.h - 1, Math.ceil(vt.y1));

    const k = TILE / FP;
    this.feel?.renderAuras(sim, now, k, minTx, maxTx, minTy, maxTy);

    const lp = this._lightingParams ?? (this._lightingParams = {
      dl: this.fxEngine.dynamicLighting,
      sim,
      map: this.map,
      biomeName: this.currentBiomeName,
      vt,
      camX: this.camX,
      camY: this.camY,
      zoom: this.zoom,
      viewW: this.viewW,
      viewH: this.viewH,
      quality: this.quality,
      onFallbackDaylight: (daylight) => this.updateLight(daylight),
    });
    lp.dl = this.fxEngine.dynamicLighting;
    lp.sim = sim;
    lp.map = this.map;
    lp.biomeName = this.currentBiomeName;
    lp.vt = vt;
    lp.camX = this.camX;
    lp.camY = this.camY;
    lp.zoom = this.zoom;
    lp.viewW = this.viewW;
    lp.viewH = this.viewH;
    lp.quality = this.quality;
    this.ensureLightingPass().render(lp);

    // A7 Region / Weather / Daylight Color Grade overlay
    const grade = this.fxEngine.regionGrade.getCurrentGrade();
    this.updateVignette(sim.daylight);
    this.gradeOverlay.clear();
    if (grade.tintAlpha > 0.004) {
      this.gradeOverlay.rect(0, 0, this.viewW, this.viewH).fill({ color: grade.tintColor, alpha: grade.tintAlpha });
    }

    this.vfx?.updateAndDraw(sim, now, dtMs, this.zoom, this.camX, this.camY, this.overlay, this.viewW, this.viewH);
    (this.aestheticVfx as AestheticVfxSystem | undefined)?.updateAndDraw(now, dtMs, this.camX, this.camY, this.zoom, this.viewW, this.viewH);
    updateAtmosphere(this.app?.stage, this.currentBiomeName, dtMs, this.camX, this.camY, this.zoom, this.viewW, this.viewH, this.quality);
    this.atmosphereLayers?.update(dtMs, this.camX, this.camY, this.viewW, this.viewH, sim.daylight ?? 160, this.currentBiomeName);
    this.grassLayer?.update(dtMs, this.camX, this.camY, this.zoom, this.viewW, this.viewH, sim.x[0] / FP, sim.y[0] / FP);
    this.waterLayer?.update(dtMs, this.map, minTx, maxTx, minTy, maxTy);
    this.unitShadows?.update(sim, minTx * TILE, (maxTx + 1) * TILE, minTy * TILE, (maxTy + 1) * TILE);

    const cb = sim.cb;
    const z = this.zoom;
    const r = this.rings;
    r.clear();
    const frame8 = (sim.tick >> 2) & 7;

    renderShorelineFoam(r, sim, this.map, minTx, maxTx, minTy, maxTy, frame8);
    renderLootAndShrines(r, sim, mw, this.fxEngine, this.activeLootKeys, this.seenLootKeys, frame8, SHRINE_COLORS, minTx, maxTx, minTy, maxTy);
    renderDestructiblePropsAndHeroTorch(r, sim, this.map, minTx, maxTx, minTy, maxTy, frame8);
    renderCorpseMarks(r, sim, mw, this.sprites, minTx, maxTx, minTy, maxTy);

    // Ensure angle smoothing and life-tracking arrays are sized for current unit count
    if (this.unitAngles.length < sim.count) {
      const nextAngles = new Float32Array(sim.count);
      nextAngles.set(this.unitAngles);
      for (let i = this.unitAngles.length; i < sim.count; i++) {
        nextAngles[i] = (sim.dir[i] * 2 * Math.PI) / 16;
      }
      this.unitAngles = nextAngles;
    }
    while (this.wasAlive.length < sim.count) {
      this.wasAlive.push(cb.hp[this.wasAlive.length] > 0);
    }
    if (this.prevUnitValid.length < sim.count) {
      this.prevUnitPx = new Float32Array(sim.count);
      this.prevUnitPy = new Float32Array(sim.count);
      const nextValid = new Uint8Array(sim.count);
      nextValid.set(this.prevUnitValid);
      this.prevUnitValid = nextValid;
    }
    this.heroGearGraphics.clear();

    const newSimTick = sim.tick !== this.lastSpawnTick;
    this.lastSpawnTick = sim.tick;

    for (let i = 0; i < sim.count; i++) {
      let s = this.sprites[i];
      if (!s && this.fallbackUnitTex && this.atlasByArt.size > 0) {
        const created = this.createUnitSprite(sim, i);
        this.sprites[i] = created.sprite;
        this.baseTint[i] = created.baseTint;
        this.world.addChild(created.sprite);
        s = created.sprite;
      }
      if (!sim.hidden[i] && !this.baselineArtOnly && this.fallbackUnitTex && this.atlasByArt.size > 0) {
        const rawFam = cb.family[i];
        const p12Actor = this.resolvePaket12Actor(sim, i);
        const bossSlug = p12Actor ? undefined : this.resolveBossAnimSlug(rawFam);
        const enemyFam = bossSlug || p12Actor ? undefined : this.resolveEnemyAnimFamily(rawFam);
        const extArtId = enemyFam || bossSlug || p12Actor ? undefined : this.resolveExtendedArtId(rawFam);
        const coreArtId = enemyFam || extArtId || bossSlug || p12Actor ? undefined : this.resolveCoreArtId(sim, i);
        if (p12Actor && (!(s instanceof Paket12AnimSprite) || s.atlas.unit !== p12Actor.unit)) {
          const loaded = getLoadedPaket12Atlas(p12Actor.unit);
          if (loaded) {
            const { sprite: upgraded, baseTint } = this.createUnitSprite(sim, i);
            if (s) {
              const childIdx = this.world.getChildIndex(s);
              if (childIdx >= 0) this.world.addChildAt(upgraded, childIdx);
              else this.world.addChild(upgraded);
              this.world.removeChild(s);
              s.destroy({ children: true });
            } else {
              this.world.addChild(upgraded);
            }
            this.sprites[i] = upgraded;
            this.baseTint[i] = baseTint;
            s = upgraded;
          } else if (this.shouldLoadAtlasNow(sim, i)) {
            void this.loadPaket12Atlas(p12Actor.unit);
          }
        } else if (bossSlug && (!(s instanceof BossAnimSprite) || s.atlas.slug !== bossSlug)) {
          if (this.bossAnimAtlases.has(bossSlug)) {
            const { sprite: upgraded, baseTint } = this.createUnitSprite(sim, i);
            if (s) {
              const childIdx = this.world.getChildIndex(s);
              if (childIdx >= 0) this.world.addChildAt(upgraded, childIdx);
              else this.world.addChild(upgraded);
              this.world.removeChild(s);
              s.destroy({ children: true });
            } else {
              this.world.addChild(upgraded);
            }
            this.sprites[i] = upgraded;
            this.baseTint[i] = baseTint;
            s = upgraded;
          } else if (rawFam) {
            if (this.shouldLoadAtlasNow(sim, i)) void this.loadBossAnimAtlas(rawFam);
          }
        } else if (enemyFam && (!(s instanceof EnemyAnimSprite) || s.atlas.family !== enemyFam)) {
          if (this.enemyAnimAtlases.has(enemyFam)) {
            const { sprite: upgraded, baseTint } = this.createUnitSprite(sim, i);
            if (s) {
              const childIdx = this.world.getChildIndex(s);
              if (childIdx >= 0) this.world.addChildAt(upgraded, childIdx);
              else this.world.addChild(upgraded);
              this.world.removeChild(s);
              s.destroy({ children: true });
            } else {
              this.world.addChild(upgraded);
            }
            this.sprites[i] = upgraded;
            this.baseTint[i] = baseTint;
            s = upgraded;
          } else if (rawFam) {
            if (this.shouldLoadAtlasNow(sim, i)) void this.loadEnemyAnimAtlas(rawFam);
          }
        } else if (extArtId && (!(s instanceof UnitSprite) || s.atlas.unit !== extArtId)) {
          if (this.extendedAtlases?.has(extArtId)) {
            const { sprite: upgraded, baseTint } = this.createUnitSprite(sim, i);
            if (s) {
              const childIdx = this.world.getChildIndex(s);
              if (childIdx >= 0) this.world.addChildAt(upgraded, childIdx);
              else this.world.addChild(upgraded);
              this.world.removeChild(s);
              s.destroy({ children: true });
            } else {
              this.world.addChild(upgraded);
            }
            this.sprites[i] = upgraded;
            this.baseTint[i] = baseTint;
            s = upgraded;
          } else if (rawFam) {
            if (this.shouldLoadAtlasNow(sim, i)) void this.loadExtendedFamilyAtlas(rawFam);
          }
        } else if (coreArtId && (!(s instanceof UnitSprite) || s.atlas.unit !== coreArtId)) {
          if (this.atlasByArt.has(coreArtId)) {
            const { sprite: upgraded, baseTint } = this.createUnitSprite(sim, i);
            if (s) {
              const childIdx = this.world.getChildIndex(s);
              if (childIdx >= 0) this.world.addChildAt(upgraded, childIdx);
              else this.world.addChild(upgraded);
              this.world.removeChild(s);
              s.destroy({ children: true });
            } else {
              this.world.addChild(upgraded);
            }
            this.sprites[i] = upgraded;
            this.baseTint[i] = baseTint;
            s = upgraded;
          } else {
            if (this.shouldLoadAtlasNow(sim, i)) void this.loadCoreAtlas(coreArtId);
          }
        }
      }
      if (!s) continue;
      const dead = cb.hp[i] <= 0;

      const wasAlive = this.wasAlive[i] === true;
      if (wasAlive && dead) {
        const famId = cb.family[i];
        const isBoss = famId ? !!bossSpriteDef(famId) || !!this.resolveBossAnimSlug(famId) : false;
        const isElite = (cb.bossMods[i]?.length ?? 0) > 0 || isBoss;
        const isUndead = famId === 'hollow-knight' || famId === 'restless-dead';
        this.feel?.spawnDeathGore(s.x, s.y, isElite, isUndead, famId, isBoss);
        this.fxEngine.deathFx.onUnitDeath(s.x, s.y, famId, isBoss);
      }
      if (!dead) this.corpseSince[i] = undefined;
      else if (this.corpseSince[i] === undefined) {
        this.corpseSince[i] = wasAlive ? now : now - CORPSE_VISUAL.minDeathVisualMs;
      }
      this.wasAlive[i] = !dead;

      const heroHasBodyDeath = dead && sim.hero?.id === i && cb.kind[i] === Kind.Hero;
      const hasDeathVisual = !(s instanceof UnitSprite) || s.atlas.hasClip('die') || heroHasBodyDeath;
      if (sim.hidden[i] || (dead && !hasDeathVisual)) {
        s.visible = false;
        this.prevUnitValid[i] = 0;
        continue;
      }
      const isFlashing = !dead && this.fxEngine.hitFeedback.isFlashing(i);
      let statusTint = 0;
      const mask = cb.stMask[i];
      if (mask & (1 << St.Stone)) statusTint = 0x8a8a8a;
      else if (mask & (1 << St.Poison)) statusTint = 0x2ecc71;
      else if (mask & (1 << St.Slow)) statusTint = 0x60c0ff;
      else if (mask & (1 << St.Burn)) statusTint = 0xff7722;
      const effectiveStatusTint = isFlashing ? 0xffffff : statusTint;

      const hitRx = this.hitReactions?.sampleInto(i, now, this.reducedMotion, this._hitRxScratch);
      const hitDx = hitRx?.x ?? 0;
      const hitDy = hitRx?.y ?? 0;
      const hitRot = hitRx?.rotation ?? 0;

      if (s instanceof Sprite) {
        const want = dead ? DEAD_TINT : effectiveStatusTint > 0 ? effectiveStatusTint : this.baseTint[i];
        if (s.tint !== want) s.tint = want;
        if (dead) {
          const diedAt = (this.deathAt[i] ??= now);
          const t = Math.min(1, (now - diedAt) / TOPPLE_MS);
          const fall = 1 - (1 - t) * (1 - t);
          s.rotation = (i & 1 ? 1 : -1) * (Math.PI / 2) * fall + hitRot * 0.25;
        } else if (s.rotation !== hitRot || this.deathAt[i] !== undefined) {
          s.rotation = hitRot;
          this.deathAt[i] = undefined;
        }
      } else {
        s.rotation = dead ? hitRot * 0.25 : hitRot;
      }

      const targetX = (px[i] + (sim.x[i] - px[i]) * alpha) * k;
      const targetY = (py[i] + (sim.y[i] - py[i]) * alpha) * k;
      if (this.moveSmooth) {
        this.moveSmooth.sampleInto(i, targetX, targetY, !reducedMotion, this._moveScratch);
        s.x = Math.round(this._moveScratch.x) + Math.round(hitDx);
        s.y = Math.round(this._moveScratch.y) + Math.round(hitDy);
      } else {
        s.x = Math.round(targetX + hitDx);
        s.y = Math.round(targetY + hitDy);
      }
      const sx = s.x * z - this.camX;
      const sy = s.y * z - this.camY;
      const onScreen = sx > -40 && sy > -40 && sx < this.viewW + 40 && sy < this.viewH + 40;
      const tileX = Math.max(0, Math.min(mw - 1, Math.floor(sim.x[i] / FP)));
      const tileY = Math.max(0, Math.min(this.map.h - 1, Math.floor(sim.y[i] / FP)));
      const tile = tileY * mw + tileX;
      s.visible = onScreen && (dead ? !!sim.explored[tile] : sim.team[i] === 0 || sim.visible[tile] === 1);
      s.alpha = dead ? corpseVisualAlpha(cb.corp[i], now - (this.corpseSince[i] ?? now)) : 1;

      if (s.visible && !dead) {
        if (this.prevUnitValid[i] && sim.moving[i]) {
          const dxMove = s.x - this.prevUnitPx[i];
          const dyMove = s.y - this.prevUnitPy[i];
          const terr = this.map.terrain[tile];
          const surface = terr === Terrain.Water ? 'water' : terr === Terrain.Marsh ? 'marsh' : this.currentBiomeName;
          this.fxEngine.footsteps.recordMove(i, s.x, s.y, dxMove, dyMove, surface);
        }
        this.prevUnitPx[i] = s.x;
        this.prevUnitPy[i] = s.y;
        this.prevUnitValid[i] = 1;
      } else {
        this.prevUnitValid[i] = 0;
      }

      const targetAngle = (sim.dir[i] * 2 * Math.PI) / 16;
      let curAngle = this.unitAngles[i] ?? targetAngle;
      let diff = targetAngle - curAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      curAngle += diff * 0.28;
      while (curAngle < 0) curAngle += Math.PI * 2;
      while (curAngle >= Math.PI * 2) curAngle -= Math.PI * 2;
      this.unitAngles[i] = curAngle;
      const smoothDir = ((Math.round((curAngle / (Math.PI * 2)) * 16) % 16) + 16) % 16;

      if (newSimTick && s.visible && !dead && sim.moving[i] && (sim.tick + i * 5) % 5 === 0 && this.dustPuffs.length < 120) {
        const puff = this.dustPuffPool.pop() ?? { x: 0, y: 0, vx: 0, vy: 0, size: 0, alpha: 0, born: 0, lifeMs: 0, color: 0 };
        puff.x = s.x - Math.cos(curAngle) * 7 + (Math.random() - 0.5) * 4;
        puff.y = s.y - Math.sin(curAngle) * 4 + (Math.random() - 0.5) * 3;
        puff.vx = -Math.cos(curAngle) * 0.35 + (Math.random() - 0.5) * 0.2;
        puff.vy = -Math.sin(curAngle) * 0.2 - 0.1;
        puff.size = 2.5 + Math.random() * 2.5;
        puff.alpha = 0.5;
        puff.born = now;
        puff.lifeMs = 360;
        puff.color = 0x8a7b68;
        this.dustPuffs.push(puff);
      }

      if (s.visible && s instanceof EnemyAnimSprite) {
        this.animation?.sample(sim, i, this.pose);
        const stone = !!(mask & (1 << St.Stone));
        s.setReducedMotion(reducedMotion);
        s.update(sim.tick, !!sim.moving[i], smoothDir, this.pose, effectiveStatusTint, stone);
      }

      if (s.visible && s instanceof BossAnimSprite) {
        this.animation?.sample(sim, i, this.pose);
        const stone = !!(mask & (1 << St.Stone));
        const hp = cb.hp[i] ?? 0;
        const hpMax = Math.max(1, cb.hpMax[i] ?? 1);
        const bossPhase2 = hp > 0 && hp * 2 <= hpMax;
        s.update(sim.tick, !!sim.moving[i], smoothDir, this.pose, bossPhase2, effectiveStatusTint, stone);
      }

      if (s.visible && s instanceof Paket12AnimSprite) {
        this.animation?.sample(sim, i, this.pose);
        const stone = !!(mask & (1 << St.Stone));
        s.update(sim.tick, !!sim.moving[i], smoothDir, this.pose, { statusTint: effectiveStatusTint, stone, reducedMotion });
      }

      if (s.visible && s instanceof UnitSprite) {
        s.atlas.gpuUploaded = true;
        const isHero = sim.hero?.id === i || sim.cb.kind[i] === Kind.Hero;
        const weaponId = isHero && sim.hero ? sim.hero.eq[Slot.Weapon] : -1;
        const armorId = isHero && sim.hero ? sim.hero.eq[Slot.Armor] : -1;
        const weaponDef = weaponId >= 0 ? getItemDef(weaponId) : undefined;
        const armorDef = armorId >= 0 ? getItemDef(armorId) : undefined;
        const helmId = isHero && sim.hero ? sim.hero.eq[Slot.Helm] : -1;
        const helmDef = helmId >= 0 ? getItemDef(helmId) : undefined;
        const shieldId = isHero && sim.hero ? sim.hero.eq[Slot.Shield] : -1;
        const shieldDef = shieldId >= 0 ? getItemDef(shieldId) : undefined;
        const bootsId = isHero && sim.hero ? sim.hero.eq[Slot.Boots] : -1;
        const bootsDef = bootsId >= 0 ? getItemDef(bootsId) : undefined;
        const helmetForm = helmetFormForItem(helmDef);
        const helmetTint = helmetForm ? equipmentArmourTint(helmDef, getHeroArmorVisualTier(helmDef)) ?? 0 : 0;
        const weaponVisual = isHero ? getHeroWeaponVisual(weaponDef) : 'sword';
        const armorTier = isHero ? getHeroArmorVisualTier(armorDef) : 1;
        // Armour colour follows the equipped piece; the tier tint is only a fallback.
        const armourItemTint = isHero ? equipmentArmourTint(armorDef, armorTier) ?? 0 : 0;
        const armourTint = armourItemTint || (HERO_ARMOUR_TINTS[Math.min(HERO_ARMOUR_TINTS.length - 1, Math.max(0, armorTier))] ?? 0x71797e);
        this.animation?.sample(sim, i, this.pose);
        const stone = !!(mask & (1 << St.Stone));
        // 16-direction slot layers: one full-body base set + derived overlay pieces for
        // the other equipped slots (weapon > armor/robe > boots > helmet > shield base).
        // Melee swings use the weapon's attack-pose set when one is shipped; ranged/magic
        // attacks fire on the cast clip.
        const hero16Kind = weaponDef ? classifyHeroWeaponKind(weaponDef) : null;
        const hero16Cast = hero16Kind === 'bow' || hero16Kind === 'crossbow' || hero16Kind === 'staff' || hero16Kind === 'wand';
        const hero16Attack = isHero && (this.pose.clip === 'attack' || (this.pose.clip === 'cast' && hero16Cast));
        const heroBodyAnim = isHero && sim.hero ? heroBodyAnimFor(this.pose.clip, !!sim.moving[i]) : null;
        // Paket 12-14 gear sheets (hero units 120-150) override the base layer when the
        // equipped combo matches one; otherwise the legacy slot stack / body anim stays.
        const heroGearInput = isHero && sim.hero
          ? {
              sex: sim.hero.female ? ('female' as const) : ('male' as const),
              weapon: weaponDef ?? null,
              attack: hero16Attack,
              armor: armorDef ?? null,
              helmet: helmDef ?? null,
              shield: shieldDef ?? null,
              boots: bootsDef ?? null,
              clip: this.pose.clip,
            }
          : null;
        const gearLayers = heroGearInput ? resolveHeroGearLayers(heroGearInput) : null;
        const hero16Layers = heroGearInput
          ? gearLayers ??
            (heroBodyAnim
              ? adaptHeroBodyLayers(
                  resolveHeroBodyLayers({
                    anim: heroBodyAnim,
                    sex: heroGearInput.sex,
                    weapon: weaponDef ?? null,
                    armor: armorDef ?? null,
                    helmet: helmDef ?? null,
                    shield: shieldDef ?? null,
                    boots: bootsDef ?? null,
                  }),
                  heroGearInput,
                )
              : resolveHeroLayers({
                  sex: heroGearInput.sex,
                  weapon: weaponDef ?? null,
                  attack: hero16Attack,
                  armor: armorDef ?? null,
                  helmet: helmDef ?? null,
                  shield: shieldDef ?? null,
                  boots: bootsDef ?? null,
                }))
          : [];
        const attack16 = hero16Layers.some((layer) => layer.slot === 'weapon-attack' || layer.slot === 'weapon-attack-4dir');
        const helmet16 = attack16 || gearLayers !== null || hero16Layers.some((layer) => layer.slot === 'helmet');
        if (isHero && sim.hero && !this.heroBodyPreloaded) {
          this.heroBodyPreloaded = true;
          preloadHeroBodySets(sim.hero.female ? 'female' : 'male');
        }
        s.setHero16(hero16Layers);
        s.setHeroBody(heroBodyAnim);
        // The legacy 96px-cell helmet overlay yields to the helmet-16 slot layer (and to the attack pose).
        s.setHelmet(helmet16 ? null : helmetForm, helmetTint);
        const hasted = !!(mask & (1 << St.Haste));
        s.setReducedMotion(reducedMotion);
        s.update(
          sim.tick,
          !!sim.moving[i],
          smoothDir,
          sim.team[i],
          armorTier,
          sim.cb.tier[i] || 1,
          stone,
          this.pose,
          effectiveStatusTint,
          isHero,
          weaponVisual,
          armourItemTint,
          hasted,
          isHero && sim.hero
            ? {
                running: sim.hero.running === true && !!sim.moving[i],
                female: sim.hero.female,
                cls: sim.hero.cls,
                hasArmor: !!armorDef,
                hasShield: !!shieldDef && !isFocusOffhandName(shieldDef.name),
                weaponKind: isSpearWeapon(weaponDef) ? 'spear' : (hero16Kind ?? 'sword'),
              }
            : undefined,
        );
        if (!stone && effectiveStatusTint === 0) {
          const ch = s.layers;
          if (ch[0]) ch[0].tint = 0xffffff;
          if (isHero && sim.team[i] === 0) {
            ch[1].tint = 0x2563eb;
            ch[2].tint = armourTint;
            ch[3].tint = weaponVisual === 'staff' ? 0x70d8ff : weaponVisual === 'bow' ? 0x9be368 : 0xffd23d;
          } else {
            const famId = cb.family[i];
            const famVis = famId ? FAMILY_VISUALS[famId] : undefined;
            if (famVis && ch.length >= 4) {
              ch[1].tint = famVis.tints[0];
              ch[2].tint = famVis.tints[1];
              ch[3].tint = famVis.tints[2];
            }
          }
        }

        if (newSimTick && !dead && this.pose.clip === 'attack' && this.pose.frame >= 1 && this.pose.frame <= 3 && (sim.tick & 1) === 0 && this.swingTrails.length < 48) {
          const swingCol = isHero ? 0x93c5fd : 0xf87171;
          const swingRadius = (isHero ? 22 : 16) * s.scale.x;
          const trail = this.swingTrailPool.pop() ?? { x: 0, y: 0, angle: 0, radius: 0, color: 0, born: 0, lifeMs: 0 };
          trail.x = s.x;
          trail.y = s.y - 12 * s.scale.y;
          trail.angle = curAngle;
          trail.radius = swingRadius;
          trail.color = swingCol;
          trail.born = now;
          trail.lifeMs = 160;
          this.swingTrails.push(trail);
        }

        if (isHero && !dead) {
          const isAttacking = this.pose.clip === 'attack';
          const attackProgress = isAttacking ? this.pose.frame / 3 : 0;
          this.drawHeroGearOverlays(sim, i, s, curAngle, now, isAttacking, attackProgress);
        }
      }
      if (newSimTick && s.visible && !dead && (sim.tick & 3) === 0) {
        if (mask & (1 << St.Poison)) this.feel?.spawnPoisonBubbles(s.x, s.y - 14, 1);
        else if (mask & (1 << St.Burn)) this.feel?.spawnBurnEmbers(s.x, s.y - 12, 1);
      }
    }
    if (this.pendingVramKeys.size > 0) {
      this.pendingVramKeys.clear();
      this.ensureVram().evictToBudget((key) => this.isVramKeyEvictable(key));
    }

    const dg = this.dustGraphics;
    dg.clear();
    for (let pIdx = this.dustPuffs.length - 1; pIdx >= 0; pIdx--) {
      const p = this.dustPuffs[pIdx];
      const age = now - p.born;
      if (age >= p.lifeMs) {
        const lastIdx = this.dustPuffs.length - 1;
        if (pIdx !== lastIdx) this.dustPuffs[pIdx] = this.dustPuffs[lastIdx];
        this.dustPuffs.pop();
        this.dustPuffPool.push(p);
        continue;
      }
      const progress = age / p.lifeMs;
      p.x += p.vx;
      p.y += p.vy;
      const curSize = p.size * (1 + progress * 0.8);
      const curAlpha = p.alpha * (1 - progress);
      dg.ellipse(p.x, p.y, curSize, curSize * 0.6).fill({ color: p.color, alpha: curAlpha });
    }

    const stg = this.swingTrailGraphics;
    stg.clear();
    for (let tIdx = this.swingTrails.length - 1; tIdx >= 0; tIdx--) {
      const st = this.swingTrails[tIdx];
      const age = now - st.born;
      if (age >= st.lifeMs) {
        const lastIdx = this.swingTrails.length - 1;
        if (tIdx !== lastIdx) this.swingTrails[tIdx] = this.swingTrails[lastIdx];
        this.swingTrails.pop();
        this.swingTrailPool.push(st);
        continue;
      }
      const progress = age / st.lifeMs;
      const arcAlpha = (1 - progress) * 0.85;
      const startA = st.angle - 1.2 + progress * 0.4;
      const endA = st.angle + 1.2;
      const rad = st.radius;
      stg.arc(st.x, st.y, rad, startA, endA).stroke({ color: st.color, width: 2.5 * (1 - progress * 0.5), alpha: arcAlpha });
      stg.arc(st.x, st.y, rad * 0.85, startA + 0.2, endA - 0.2).stroke({ color: 0xffffff, width: 1.2 * (1 - progress), alpha: arcAlpha * 0.9 });
    }

    const sh = this.shots;
    sh.clear();

    renderTownArchitecture(r, sh, sim, this.map, frame8, minTx, maxTx, minTy, maxTy);
    this.nameplates?.update(sim, this.sprites, this.zoom, this.camX, this.camY, this.viewW, this.viewH, v);
    renderUnitIndicators(
      r,
      sh,
      sim,
      this.sprites,
      v,
      this.quality,
      frame8,
      DIR_COS,
      DIR_SIN,
      STATUS_COLORS,
      FAMILY_VISUALS,
      this.nameplates,
      this.vfx,
    );
    renderSelectionAndHover(r, sim, this.sprites, this.fxEngine, v);
    renderProjectilesAndBursts(sh, sim, this.bursts, now, minTx, maxTx, minTy, maxTy, Boolean(this.extraAtlases?.projectiles));
    renderScreenOverlays(
      this.overlay,
      sim,
      this.sprites,
      v,
      this.fxEngine,
      this.pingState,
      this.camX,
      this.camY,
      z,
      this.viewW,
      this.viewH,
      now,
      this.vfx,
    );
    this.renderFxEngineLayers();
    this.ensureTownPaket12(sim);
    this.ensureAtlasOverlay().render({
      sim,
      map: this.map,
      atlases: this.extraAtlases ?? null,
      sprites: this.sprites,
      quality: this.quality,
      reducedMotion,
      biomeName: this.currentBiomeName,
      vt,
      telegraphs: this.activeTelegraphs,
      adventureObjects: this.worldAdventureObjects,
      waypoints: this.worldWaypoints,
      unitArt: (art) => this.atlasByArt.get(art),
      ambientTimeSec: this.ambientTimeSec,
    });
    if (!this.contextLost && this.app?.renderer) {
      this.app.render();
      for (const atlas of this.loadedAtlases) {
        if (atlas.gpuUploaded) {
          (atlas as UnitAtlas & { releaseCpuBacking?: () => void }).releaseCpuBacking?.();
        }
      }
      for (const atlas of this.extendedAtlases?.values() ?? []) {
        if (atlas.gpuUploaded) {
          (atlas as UnitAtlas & { releaseCpuBacking?: () => void }).releaseCpuBacking?.();
        }
      }
    }
  }

  private ensureFxState(): void {
    const self = this as unknown as {
      fxEngine?: FxEngine;
      fxGroundGfx?: Graphics;
      fxWorldGfx?: Graphics;
      fxAddGfx?: Graphics;
      gradeOverlay?: Graphics;
      activeLootKeys?: Set<string>;
      seenLootKeys?: Set<string>;
      prevUnitPx?: Float32Array;
      prevUnitPy?: Float32Array;
      prevUnitValid?: Uint8Array;
      pingState?: PingState;
      deathAt?: (number | undefined)[];
      corpseSince?: (number | undefined)[];
      moveSmooth?: MovementSmoother;
      hitReactions?: HitReactionSystem;
      _moveScratch?: SmoothPoint;
      _hitRxScratch?: HitReactionPose;
      unitAngles?: Float32Array;
      wasAlive?: boolean[];
      heroGearGraphics?: Graphics;
      dustGraphics?: Graphics;
      swingTrailGraphics?: Graphics;
      dustPuffs?: DustPuffSlot[];
      dustPuffPool?: DustPuffSlot[];
      swingTrails?: SwingTrailSlot[];
      swingTrailPool?: SwingTrailSlot[];
      _viewTiles?: { x0: number; y0: number; x1: number; y1: number };
      _hitEventScratch?: HitEventInput;
      atlasByArt?: Map<string, UnitAtlas>;
      pendingVramKeys?: Set<string>;
      extendedAtlases?: Map<ExtendedMonsterArt, UnitAtlas>;
      extendedAtlasPromises?: Map<ExtendedMonsterArt, Promise<UnitAtlas | null>>;
      failedExtendedAtlases?: Set<ExtendedMonsterArt>;
      activeExtendedArt?: Set<ExtendedMonsterArt>;
    };
    self.fxEngine ??= new FxEngine({
      quality: this.quality === 0 ? 'low' : 'high',
      reducedMotion: isReducedMotionActive(),
    });
    self.fxGroundGfx ??= new Graphics();
    self.fxWorldGfx ??= new Graphics();
    self.fxAddGfx ??= new Graphics();
    self.gradeOverlay ??= new Graphics();
    self.activeLootKeys ??= new Set();
    self.seenLootKeys ??= new Set();
    self.prevUnitPx ??= new Float32Array(0);
    self.prevUnitPy ??= new Float32Array(0);
    self.prevUnitValid ??= new Uint8Array(0);
    self.pingState ??= { lastPingX: Number.NaN, lastPingY: Number.NaN, lastPingAge: 2 };
    self.deathAt ??= [];
    self.corpseSince ??= [];
    self.moveSmooth ??= new MovementSmoother();
    self.hitReactions ??= new HitReactionSystem();
    self._moveScratch ??= createSmoothPoint();
    self._hitRxScratch ??= createHitReactionPose();
    self.unitAngles ??= new Float32Array(0);
    self.wasAlive ??= [];
    self.heroGearGraphics ??= new Graphics();
    self.dustGraphics ??= new Graphics();
    self.swingTrailGraphics ??= new Graphics();
    self.dustPuffs ??= [];
    self.dustPuffPool ??= [];
    self.swingTrails ??= [];
    self.swingTrailPool ??= [];
    self._viewTiles ??= { x0: 0, y0: 0, x1: 0, y1: 0 };
    self._hitEventScratch ??= {
      x: 0,
      y: 0,
      dirX: 0,
      dirY: 0,
      damage: 0,
      maxHp: 1,
      isCrit: false,
      unitId: undefined,
      family: undefined,
    };
    self.atlasByArt ??= new Map();
    self.pendingVramKeys ??= new Set();
    self.extendedAtlases ??= new Map();
    self.extendedAtlasPromises ??= new Map();
    self.failedExtendedAtlases ??= new Set();
    self.activeExtendedArt ??= new Set();
    this.ensureCamera();
    this.ensureLightingPass();
    this.ensureChunkCache();
    this.ensureAtlasOverlay();
  }

  private renderFxEngineLayers(): void {
    renderFxEngineWorldLayers(this.fxGroundGfx, this.fxWorldGfx, this.fxAddGfx, this.fxEngine);
  }
}
