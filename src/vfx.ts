import { Container, DisplacementFilter, type Filter, Graphics, Particle, ParticleContainer, Rectangle, Sprite, Texture } from 'pixi.js';
import type { AdvancedBloomFilter, GodrayFilter, MotionBlurFilter, ShockwaveFilter } from 'pixi-filters';
import { ErosionFilter } from './erosion-filter';
import { CHARGE_ORB_SPELLS, ChargeOrbRuntime } from './fx/charge-orb-vfx';
import { GroundBlastRuntime } from './fx/ground-blast-vfx';
import { SHADOW_BOLT_SPELLS, ShadowBoltRuntime } from './fx/thornvael-vfx';
import type { Sim } from './sim/sim';
import { St, } from './sim/spelldata';
import { FP } from './sim/sim';
import { TILE } from './map';

// pixi-filters is imported lazily: its top level touches `document`, which breaks
// node-side unit tests that import this module without a DOM (same guard as PX1).
type PixiFiltersModule = typeof import('pixi-filters');
let pixiFiltersPromise: Promise<PixiFiltersModule> | null = null;
function loadPixiFilters(): Promise<PixiFiltersModule> {
  if (!pixiFiltersPromise) pixiFiltersPromise = import('pixi-filters');
  return pixiFiltersPromise;
}

/**
 * AAA Visual Effects System for Thornvael apex spells (indices 24–31):
 * - Meteor (fire, ground, radius 3): falling flaming rock, growing ground shadow, crater flash, scorch and embers.
 * - Inferno (fire, multi, 5 targets): leaping spinning ring of fire chaining from target to target with expanding fiery toruses.
 * - Blizzard (water, ground, radius 3.5): swirling snow vortex and crystalline ice shards over chilled ground frost.
 * - Thunderstorm (air, multi, 4 targets): forked fractal lightning bolts jumping between targets with screen-space flash.
 * - Iron Skin (earth, self): faceted metallic carapace outline with specular glint sweep on caster.
 * - Acid Rain (earth, ground, radius 3.5): angled toxic-green droplets with bubbling, sizzling caustic puddles.
 * - Mana Burn (astral, foe): inward energy suction / reverse shockwave collapsing into singularity and violent violet pop.
 * - Time Warp (astral, self): expanding ethereal clock dial with spinning hands, ripple waves, and caster afterimages.
 *
 * Performance:
 * - ParticleContainer for batched particle rendering from a single runtime procedural texture atlas.
 * - Zero allocations per frame: pre-allocated object pools for particles, effects, and lightning geometry.
 * - Respects quality settings (Low = 25% particles, Medium = 50%, High = 100%).
 * - Pure procedural runtime art (Canvas 2D): no external image files or copied assets.
 */

const MAX_PARTICLES = 650;
const MAX_METEORS = 6;
const MAX_BLIZZARDS = 4;
const MAX_ACID_RAINS = 4;
const MAX_MANA_BURNS = 6;
const MAX_THUNDERSTORMS = 6;
const MAX_INFERNO_RINGS = 8;
const MAX_TIME_WARPS = 4;
const MAX_AFTERIMAGES = 24;
const MAX_FIREBALL_BLASTS = 8;
const MAX_FROST_NOVAS = 6;
const MAX_FIRE_NOVAS = 6;
const MAX_SHADOW_TELEPORTS = 6;
const MAX_CHAIN_LIGHTNINGS = 6;

// PX2: shockwave + displacement pool (filters on the VFX air layer, quality-gated)
const MAX_SHOCKWAVES = 4;
const DISPLACEMENT_MAP_SIZE = 128;
const SHOCKWAVE_BASE_AMPLITUDE = 24;
const SHOCKWAVE_BASE_DISPLACEMENT = 44;

export interface ShockwaveQualityTuning {
  /** Low = off, Medium = reduced, High = full */
  readonly enabled: boolean;
  /** Multiplier on shockwave distortion amplitude (px) */
  readonly amplitude: number;
  /** Multiplier on displacement refraction offset (px) */
  readonly displacement: number;
  /** Maximum simultaneous shockwave rings */
  readonly maxConcurrent: number;
}

export function shockwaveTuningForQuality(q: number): ShockwaveQualityTuning {
  if (q <= 0) return { enabled: false, amplitude: 0, displacement: 0, maxConcurrent: 0 };
  if (q === 1) return { enabled: true, amplitude: 0.55, displacement: 0.5, maxConcurrent: 2 };
  return { enabled: true, amplitude: 1, displacement: 1, maxConcurrent: MAX_SHOCKWAVES };
}

/** PX3: one sprite puff inside an erosion burst. */
interface ErosionPuff {
  sprite: Sprite;
  vx: number;
  vy: number;
  rotSpeed: number;
  scale0: number;
  scale1: number;
}

/** PX3: a pooled impact burst whose puffs dissolve by noise erosion, not fade. */
interface ErosionBurst {
  active: boolean;
  container: Container | null;
  filter: ErosionFilter | null;
  puffs: ErosionPuff[];
  puffCount: number;
  elapsed: number; // seconds
  life: number; // seconds
  tintHot: number;
  tintCool: number;
}

interface ShockwaveSlot {
  active: boolean;
  x: number;
  y: number;
  elapsed: number; // seconds
  duration: number; // seconds
  radius: number; // max radius in world pixels
  energy: number; // 0..1 impact weight
  filter: ShockwaveFilter | null;
}

interface FireNovaEffect {
  active: boolean;
  x: number;
  y: number;
  elapsed: number;
  totalTime: number; // 550ms
  radiusPx: number;
}

interface ShadowTeleportEffect {
  active: boolean;
  x: number;
  y: number;
  elapsed: number;
  totalTime: number; // 400ms
}

interface FireballBlastEffect {
  active: boolean;
  x: number;
  y: number;
  elapsed: number;
  totalTime: number; // 450ms
  radius: number;
}

interface FrostNovaEffect {
  active: boolean;
  x: number;
  y: number;
  elapsed: number;
  totalTime: number; // 600ms
  radiusPx: number;
}

interface ChainLightningEffect {
  active: boolean;
  elapsed: number;
  totalTime: number; // 280ms
  branches: LightningBranch[];
  branchCount: number;
}

interface VfxParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  drag: number;
  scale: number;
  scaleEnd: number;
  rot: number;
  vrot: number;
  alpha: number;
  alphaEnd: number;
  color: number;
  colorEnd: number;
  life: number;
  maxLife: number;
  texIdx: number;
  container: ParticleContainer | null;
  pixiParticle: Particle | null;
}

interface MeteorEffect {
  active: boolean;
  targetX: number; // world pixels
  targetY: number;
  radiusPx: number;
  elapsed: number;
  impactTime: number; // 520ms
  totalTime: number; // 2200ms
  rockRot: number;
  impacted: boolean;
}

interface BlizzardEffect {
  active: boolean;
  x: number;
  y: number;
  radiusPx: number;
  elapsed: number;
  totalTime: number; // 4000ms
  pulsePhase: number;
}

interface AcidRainEffect {
  active: boolean;
  x: number;
  y: number;
  radiusPx: number;
  elapsed: number;
  totalTime: number; // 4200ms
  puddleSeeds: Float32Array; // 8 puddles: [dx, dy, rx, ry] * 8 = 32 floats
  bubbleTimers: Float32Array; // 16 bubbles
}

interface ManaBurnEffect {
  active: boolean;
  targetX: number;
  targetY: number;
  elapsed: number;
  suctionTime: number; // 220ms
  totalTime: number; // 580ms
  popped: boolean;
}

interface LightningBranch {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  ptsX: Float32Array;
  ptsY: Float32Array;
  count: number;
}

interface ThunderstormEffect {
  active: boolean;
  elapsed: number;
  totalTime: number; // 260ms
  branches: LightningBranch[];
  branchCount: number;
  strobeTime: number;
}

interface InfernoRingEffect {
  active: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  totalTime: number; // 400ms
  radius: number;
}

interface TimeWarpEffect {
  active: boolean;
  x: number;
  y: number;
  elapsed: number;
  totalTime: number; // 1200ms
}

interface AfterimageGhost {
  active: boolean;
  x: number;
  y: number;
  unitId: number;
  elapsed: number;
  maxTime: number; // 350ms
  tint: number;
  scaleX: number;
  scaleY: number;
}

interface ActiveIronSkin {
  unitId: number;
  elapsed: number;
}

// Procedural atlas sub-texture definitions on 256x256 canvas
const TEX_GLOW = 0;
const TEX_SHARD = 1;
const TEX_SPARK = 2;
const TEX_DROPLET = 5;
const TEX_BUBBLE = 6;
const TEX_SMOKE = 7;

export class VfxSystem {
  readonly groundLayer = new Container();
  readonly airLayer = new Container();
  private readonly groundGfx = new Graphics();
  private readonly airGfx = new Graphics();
  // VFX1: role-separated draw targets — ground (normal), dark pigment mass (normal), additive core/rim/flash.
  private readonly boltGroundGfx = new Graphics();
  private readonly boltMassGfx = new Graphics();
  private readonly boltAddGfx = new Graphics();
  readonly shadowBoltVfx = new ShadowBoltRuntime();
  // VFX2: charge orb/aura role-separated draw targets (same pattern as VFX1).
  private readonly orbGroundGfx = new Graphics();
  private readonly orbMassGfx = new Graphics();
  private readonly orbAddGfx = new Graphics();
  readonly chargeOrbVfx = new ChargeOrbRuntime();
  // VFX3: ground blast role-separated draw targets (same pattern as VFX1/VFX2).
  private readonly blastGroundGfx = new Graphics();
  private readonly blastAddGfx = new Graphics();
  readonly groundBlastVfx = new GroundBlastRuntime();
  private groundParticles: ParticleContainer | null = null;
  private airParticles: ParticleContainer | null = null;

  private atlasTexture: Texture | null = null;
  private subTextures: Texture[] = [];

  // Pools
  private readonly particlePool: VfxParticle[] = [];
  private readonly meteors: MeteorEffect[] = [];
  private readonly blizzards: BlizzardEffect[] = [];
  private readonly acidRains: AcidRainEffect[] = [];
  private readonly manaBurns: ManaBurnEffect[] = [];
  private readonly thunderstorms: ThunderstormEffect[] = [];
  private readonly infernoRings: InfernoRingEffect[] = [];
  private readonly timeWarps: TimeWarpEffect[] = [];
  private readonly afterimages: AfterimageGhost[] = [];
  private readonly fireballBlasts: FireballBlastEffect[] = [];
  private readonly frostNovas: FrostNovaEffect[] = [];
  private readonly fireNovas: FireNovaEffect[] = [];
  private readonly shadowTeleports: ShadowTeleportEffect[] = [];
  private readonly chainLightnings: ChainLightningEffect[] = [];
  private readonly ironSkins: Map<number, ActiveIronSkin> = new Map();
  private readonly timeWarpUnits: Set<number> = new Set();

  private screenFlash = 0; // alpha 0..0.4
  private screenFlashDecay = 0;
  private screenFlashColor = 0xe0f2fe;
  private cameraRumble = 0;
  private reducedMotion = false;
  private quality = 2; // 0 Low, 1 Medium, 2 High
  private bloom: AdvancedBloomFilter | null = null; // PX1: air-layer bloom, quality-gated
  private bloomLoading = false;
  private disposed = false;

  // PX2: shockwave + displacement on the air layer, quality-gated (Low off, Medium reduced, High full)
  private shockwaveTuning = shockwaveTuningForQuality(2);
  private shockFilterLoading = false;
  private readonly shockwaves: ShockwaveSlot[] = [];
  private displacementFilter: DisplacementFilter | null = null;
  private displacementSprite: Sprite | null = null;
  private displacementTexture: Texture | null = null;
  private readonly displacement = { active: false, x: 0, y: 0, elapsed: 0, duration: 0, radius: 0, energy: 1 };

  // PX5: Godray + MotionBlur over the air layer during apex moments (quality-gated, off on Low)
  private godrayFilter: GodrayFilter | null = null;
  private motionBlurFilter: MotionBlurFilter | null = null;
  private apexFilterLoading = false;
  private apexGodrayOn = false;
  private meteorFalling = false;
  private prevMeteorFalling = false;
  private meteorVelX = 0;
  private meteorVelY = 0;
  private readonly filterAreaRect = new Rectangle(0, 0, 0, 0);

  // PX3: erosion bursts — pooled puff containers with a per-burst ErosionFilter
  // (noise dissolve instead of alpha fade for impact smoke / energy).
  private readonly erosionBursts: ErosionBurst[] = [];
  private readonly airFilterChain: Filter[] = [];
  private readonly chainTargetX = new Float32Array(16);
  private readonly chainTargetY = new Float32Array(16);
  private chainVisitedStamp = new Int32Array(0);
  private chainVisitGen = 0;
  private viewZoom = 1;
  private viewCamX = 0;
  private viewCamY = 0;
  private viewW = 0;
  private viewH = 0;

  // Previous projectile alive state to detect projectile hit transitions
  private prevProjAlive = new Uint8Array(256);
  private prevProjS = new Uint8Array(256);
  private prevProjT = new Int32Array(256);
  private prevProjX = new Int32Array(256);
  private prevProjY = new Int32Array(256);

  constructor() {
    this.boltAddGfx.blendMode = 'add';
    this.orbAddGfx.blendMode = 'add';
    this.blastAddGfx.blendMode = 'add';
    this.groundLayer.addChild(this.groundGfx);
    this.groundLayer.addChild(this.boltGroundGfx);
    this.groundLayer.addChild(this.orbGroundGfx);
    this.groundLayer.addChild(this.blastGroundGfx);
    this.airLayer.addChild(this.airGfx);
    this.airLayer.addChild(this.boltMassGfx);
    this.airLayer.addChild(this.boltAddGfx);
    this.airLayer.addChild(this.orbMassGfx);
    this.airLayer.addChild(this.orbAddGfx);
    this.airLayer.addChild(this.blastAddGfx);
    this.initPools();
    this.initShockwavePool();
    this.applyBloomForQuality();
  }

  private initShockwavePool(): void {
    for (let i = 0; i < MAX_SHOCKWAVES; i++) {
      this.shockwaves.push({
        active: false,
        x: 0,
        y: 0,
        elapsed: 0,
        duration: 0.55,
        radius: 120,
        energy: 1,
        filter: null,
      });
    }
    this.ensureShockwaveFilters();
  }

  /** PX2: lazily build the pooled ShockwaveFilter instances once pixi-filters is loaded. */
  private ensureShockwaveFilters(): void {
    if (typeof document === 'undefined' || this.shockFilterLoading) return;
    if (this.shockwaves.length === 0 || this.shockwaves.every((s) => s.filter !== null)) return;
    this.shockFilterLoading = true;
    void loadPixiFilters()
      .then(({ ShockwaveFilter }) => {
        this.shockFilterLoading = false;
        if (this.disposed || this.shockwaves.length === 0) return;
        for (const s of this.shockwaves) {
          if (s.filter) continue;
          const filter = new ShockwaveFilter({
            center: { x: 0, y: 0 },
            speed: 800,
            amplitude: SHOCKWAVE_BASE_AMPLITUDE,
            wavelength: 64,
            brightness: 1,
            radius: 160,
            time: 0,
          });
          // Logical screen pixels for every quality tier (independent of devicePixelRatio).
          filter.resolution = 1;
          s.filter = filter;
        }
        this.refreshAirFilters();
      })
      .catch(() => {
        this.shockFilterLoading = false;
      });
  }

  private initPools(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particlePool.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        drag: 1,
        scale: 1,
        scaleEnd: 1,
        rot: 0,
        vrot: 0,
        alpha: 1,
        alphaEnd: 0,
        color: 0xffffff,
        colorEnd: 0xffffff,
        life: 0,
        maxLife: 1,
        texIdx: 0,
        container: null,
        pixiParticle: null,
      });
    }

    for (let i = 0; i < MAX_METEORS; i++) {
      this.meteors.push({ active: false, targetX: 0, targetY: 0, radiusPx: 96, elapsed: 0, impactTime: 520, totalTime: 2200, rockRot: 0, impacted: false });
    }

    for (let i = 0; i < MAX_BLIZZARDS; i++) {
      this.blizzards.push({ active: false, x: 0, y: 0, radiusPx: 112, elapsed: 0, totalTime: 4000, pulsePhase: 0 });
    }

    for (let i = 0; i < MAX_ACID_RAINS; i++) {
      const puddleSeeds = new Float32Array(32);
      // Pre-seed 8 irregular puddle offsets and radii
      for (let p = 0; p < 8; p++) {
        const ang = (p * Math.PI * 2) / 8 + (Math.sin(p * 2.3) * 0.4);
        const dist = 25 + Math.abs(Math.sin(p * 1.7)) * 55;
        puddleSeeds[p * 4 + 0] = Math.cos(ang) * dist;
        puddleSeeds[p * 4 + 1] = Math.sin(ang) * dist * 0.55;
        puddleSeeds[p * 4 + 2] = 14 + (p % 4) * 4; // rx
        puddleSeeds[p * 4 + 3] = 7 + (p % 3) * 3; // ry
      }
      this.acidRains.push({
        active: false,
        x: 0,
        y: 0,
        radiusPx: 112,
        elapsed: 0,
        totalTime: 4200,
        puddleSeeds,
        bubbleTimers: new Float32Array(16),
      });
    }

    for (let i = 0; i < MAX_MANA_BURNS; i++) {
      this.manaBurns.push({ active: false, targetX: 0, targetY: 0, elapsed: 0, suctionTime: 220, totalTime: 580, popped: false });
    }

    for (let i = 0; i < MAX_THUNDERSTORMS; i++) {
      const branches: LightningBranch[] = [];
      for (let b = 0; b < 6; b++) {
        branches.push({
          x0: 0,
          y0: 0,
          x1: 0,
          y1: 0,
          ptsX: new Float32Array(32),
          ptsY: new Float32Array(32),
          count: 0,
        });
      }
      this.thunderstorms.push({ active: false, elapsed: 0, totalTime: 260, branches, branchCount: 0, strobeTime: 0 });
    }

    for (let i = 0; i < MAX_INFERNO_RINGS; i++) {
      this.infernoRings.push({ active: false, x: 0, y: 0, targetX: 0, targetY: 0, elapsed: 0, totalTime: 380, radius: 14 });
    }

    for (let i = 0; i < MAX_TIME_WARPS; i++) {
      this.timeWarps.push({ active: false, x: 0, y: 0, elapsed: 0, totalTime: 1200 });
    }

    for (let i = 0; i < MAX_AFTERIMAGES; i++) {
      this.afterimages.push({ active: false, x: 0, y: 0, unitId: -1, elapsed: 0, maxTime: 350, tint: 0x00e5ff, scaleX: 1, scaleY: 1 });
    }

    for (let i = 0; i < MAX_FIREBALL_BLASTS; i++) {
      this.fireballBlasts.push({ active: false, x: 0, y: 0, elapsed: 0, totalTime: 450, radius: 48 });
    }

    for (let i = 0; i < MAX_FROST_NOVAS; i++) {
      this.frostNovas.push({ active: false, x: 0, y: 0, elapsed: 0, totalTime: 650, radiusPx: 112 });
    }

    for (let i = 0; i < MAX_FIRE_NOVAS; i++) {
      this.fireNovas.push({ active: false, x: 0, y: 0, elapsed: 0, totalTime: 550, radiusPx: 96 });
    }

    for (let i = 0; i < MAX_SHADOW_TELEPORTS; i++) {
      this.shadowTeleports.push({ active: false, x: 0, y: 0, elapsed: 0, totalTime: 400 });
    }

    for (let i = 0; i < MAX_CHAIN_LIGHTNINGS; i++) {
      const branches: LightningBranch[] = [];
      for (let b = 0; b < 6; b++) {
        branches.push({
          x0: 0,
          y0: 0,
          x1: 0,
          y1: 0,
          ptsX: new Float32Array(32),
          ptsY: new Float32Array(32),
          count: 0,
        });
      }
      this.chainLightnings.push({ active: false, elapsed: 0, totalTime: 280, branches, branchCount: 0 });
    }
  }

  /** Initialize runtime procedural textures and particle containers. Safe to call in browser environments. */
  init(): void {
    if (typeof document === 'undefined') return;

    // Build procedural 256x256 texture atlas
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const g = cv.getContext('2d')!;

    // 0: GLOW (32x32 at 0, 0)
    let rad = g.createRadialGradient(16, 16, 0, 16, 16, 15);
    rad.addColorStop(0, 'rgba(255,255,255,1)');
    rad.addColorStop(0.4, 'rgba(255,255,255,0.7)');
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rad;
    g.fillRect(0, 0, 32, 32);

    // 1: SHARD (32x16 at 32, 0)
    g.save();
    g.translate(32, 0);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(0, 8);
    g.lineTo(16, 2);
    g.lineTo(32, 8);
    g.lineTo(16, 14);
    g.closePath();
    g.fill();
    g.restore();

    // 2: SPARK (32x32 at 64, 0) - 4-pointed sharp star
    g.save();
    g.translate(64, 0);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(16, 0);
    g.lineTo(19, 13);
    g.lineTo(32, 16);
    g.lineTo(19, 19);
    g.lineTo(16, 32);
    g.lineTo(13, 19);
    g.lineTo(0, 16);
    g.lineTo(13, 13);
    g.closePath();
    g.fill();
    g.restore();

    // 3: RING (64x64 at 0, 32) - smooth hollow ring
    g.save();
    g.translate(0, 32);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(32, 32, 24, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    // 4: ROCK (32x32 at 64, 32) - faceted jagged stone
    g.save();
    g.translate(64, 32);
    g.fillStyle = '#e0e0e0';
    g.beginPath();
    g.moveTo(8, 4);
    g.lineTo(24, 2);
    g.lineTo(30, 14);
    g.lineTo(26, 28);
    g.lineTo(12, 30);
    g.lineTo(3, 20);
    g.closePath();
    g.fill();
    // facet shading
    g.fillStyle = '#9e9e9e';
    g.beginPath();
    g.moveTo(16, 14);
    g.lineTo(30, 14);
    g.lineTo(26, 28);
    g.lineTo(12, 30);
    g.closePath();
    g.fill();
    g.restore();

    // 5: DROPLET (16x32 at 96, 0) - teardrop
    g.save();
    g.translate(96, 0);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(8, 2);
    g.quadraticCurveTo(15, 16, 15, 22);
    g.arc(8, 22, 7, 0, Math.PI, false);
    g.quadraticCurveTo(1, 16, 8, 2);
    g.closePath();
    g.fill();
    g.restore();

    // 6: BUBBLE (16x16 at 96, 32) - translucent sphere with highlight
    g.save();
    g.translate(96, 32);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 1.5;
    g.fillStyle = 'rgba(255,255,255,0.2)';
    g.beginPath();
    g.arc(8, 8, 6.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(5.5, 5.5, 1.8, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // 7: SMOKE (32x32 at 0, 96) - soft cloudy puff
    g.save();
    g.translate(0, 96);
    rad = g.createRadialGradient(16, 16, 2, 16, 16, 14);
    rad.addColorStop(0, 'rgba(255,255,255,0.8)');
    rad.addColorStop(0.6, 'rgba(255,255,255,0.3)');
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rad;
    g.beginPath();
    g.arc(16, 16, 14, 0, Math.PI * 2);
    g.fill();
    g.restore();

    this.atlasTexture = Texture.from(cv);

    // Frame rectangles
    const frames = [
      new Rectangle(0, 0, 32, 32),
      new Rectangle(32, 0, 32, 16),
      new Rectangle(64, 0, 32, 32),
      new Rectangle(0, 32, 64, 64),
      new Rectangle(64, 32, 32, 32),
      new Rectangle(96, 0, 16, 32),
      new Rectangle(96, 32, 16, 16),
      new Rectangle(0, 96, 32, 32),
    ];

    this.subTextures = frames.map((f) => new Texture({ source: this.atlasTexture!.source, frame: f }));

    try {
      this.groundParticles = new ParticleContainer({
        dynamicProperties: { position: true, scale: true, rotation: true, color: true, uvs: true },
      });
      this.airParticles = new ParticleContainer({
        dynamicProperties: { position: true, scale: true, rotation: true, color: true, uvs: true },
      });
      this.groundLayer.addChild(this.groundParticles);
      this.airLayer.addChild(this.airParticles);
    } catch {
      // In tests or non-WebGL environments ParticleContainer may fall back
    }
    this.initDisplacementMap();
  }

  /** PX2: procedural radial ring displacement map (RG = outward push, neutral 0.5; B unused). */
  private initDisplacementMap(): void {
    if (typeof document === 'undefined' || this.displacementFilter) return;
    const size = DISPLACEMENT_MAP_SIZE;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const g = cv.getContext('2d');
    if (!g) return;
    const img = g.createImageData(size, size);
    const half = (size - 1) / 2;
    const ringR = 0.62;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - half) / half;
        const dy = (y - half) / half;
        const r = Math.hypot(dx, dy);
        let v = 0;
        if (r > 0.001 && r < 1) {
          const band = (r - ringR) / 0.22;
          const falloff = Math.max(0, 1 - band * band);
          const edgeFade = Math.min(1, (1 - r) / 0.18);
          v = falloff * falloff * edgeFade;
        }
        const nx = r > 0.001 ? dx / r : 0;
        const ny = r > 0.001 ? dy / r : 0;
        const idx = (y * size + x) * 4;
        img.data[idx] = Math.round(127.5 + nx * v * 127.5);
        img.data[idx + 1] = Math.round(127.5 + ny * v * 127.5);
        img.data[idx + 2] = 128;
        img.data[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    this.displacementTexture = Texture.from(cv);
    const sprite = new Sprite(this.displacementTexture);
    sprite.anchor.set(0.5);
    sprite.alpha = 0; // never drawn; only supplies its world transform + map to the filter
    sprite.eventMode = 'none';
    sprite.width = 128;
    sprite.height = 128;
    this.airLayer.addChild(sprite);
    this.displacementSprite = sprite;
    this.displacementFilter = new DisplacementFilter({ sprite, scale: 0, resolution: 1 });
    this.displacementFilter.enabled = false;
    this.refreshAirFilters();
  }

  setQuality(q: number): void {
    this.quality = Math.max(0, Math.min(2, q));
    this.shockwaveTuning = shockwaveTuningForQuality(this.quality);
    this.shadowBoltVfx.setQuality(this.quality);
    this.chargeOrbVfx.setQuality(this.quality);
    this.groundBlastVfx.setQuality(this.quality);
    if (!this.shockwaveTuning.enabled) {
      for (const s of this.shockwaves) s.active = false;
      this.displacement.active = false;
    }
    if (this.quality > 0) this.ensureApexFilters();
    this.applyBloomForQuality();
  }

  /**
   * PX1: AdvancedBloom on the air layer only (spells/projectiles/impacts glow;
   * the ground layer stays unfiltered). Low = off, Medium = reduced strength
   * with a higher threshold, High = full. One cached filter instance; only
   * strength/threshold change per tier so no shader recompiles on switches.
   */
  private applyBloomForQuality(): void {
    // pixi-filters is imported lazily: its top level touches `document`, which
    // breaks the node-side unit tests that import this module without a DOM.
    if (this.quality === 0 || typeof document === 'undefined') {
      this.refreshAirFilters();
      return;
    }
    if (!this.bloom) {
      if (!this.bloomLoading) {
        this.bloomLoading = true;
        void loadPixiFilters()
          .then(({ AdvancedBloomFilter }) => {
            this.bloomLoading = false;
            if (this.disposed) return;
            this.bloom = new AdvancedBloomFilter({ threshold: 0.45, bloomScale: 1.1, brightness: 1, quality: 3 });
            this.applyBloomForQuality();
          })
          .catch(() => {
            this.bloomLoading = false;
          });
      }
      this.refreshAirFilters();
      return;
    }
    if (this.quality === 1) {
      this.bloom.threshold = 0.55;
      this.bloom.bloomScale = 0.7;
    } else {
      this.bloom.threshold = 0.45;
      this.bloom.bloomScale = 1.1;
    }
    this.refreshAirFilters();
  }

  /** PX5: lazily build Godray + MotionBlur instances once pixi-filters is loaded (DOM-guarded like PX1/PX2). */
  private ensureApexFilters(): void {
    if (typeof document === 'undefined' || this.apexFilterLoading) return;
    if (this.godrayFilter && this.motionBlurFilter) return;
    this.apexFilterLoading = true;
    void loadPixiFilters()
      .then(({ GodrayFilter, MotionBlurFilter }) => {
        this.apexFilterLoading = false;
        if (this.disposed) return;
        // RDY2 audit: at game zoom the godray output veils the whole screen
        // black (input layer is mostly transparent); alpha/gain tuned down so
        // rays read as light shafts without hiding the battlefield.
        this.godrayFilter ??= new GodrayFilter({ angle: 35, gain: 0.2, lacunarity: 2.5, time: 0, alpha: 0.15 });
        this.motionBlurFilter ??= new MotionBlurFilter({ velocity: { x: 0, y: 0 }, kernelSize: 5 });
        this.refreshAirFilters();
      })
      .catch(() => {
        this.apexFilterLoading = false;
      });
  }

  /**
   * PX2: rebuild the air-layer filter chain from PX1 bloom + active PX2
   * shockwave rings + displacement. Low keeps the layer unfiltered (null);
   * the ground layer is never filtered.
   */
  private refreshAirFilters(): void {
    if (this.quality === 0) {
      if (this.displacementFilter) this.displacementFilter.enabled = false;
      this.airLayer.filters = null;
      this.airLayer.filterArea = undefined;
      return;
    }
    const chain = this.airFilterChain;
    chain.length = 0;
    const tuning = this.shockwaveTuning;
    if (this.quality > 0 && this.bloom) chain.push(this.bloom);
    if (tuning.enabled) {
      for (const s of this.shockwaves) {
        if (s.active && s.filter && !chain.includes(s.filter)) chain.push(s.filter);
      }
    }
    const dispOn = tuning.enabled && this.displacement.active && this.displacementFilter !== null;
    if (this.displacementFilter) this.displacementFilter.enabled = dispOn;
    if (dispOn && this.displacementFilter) chain.push(this.displacementFilter);
    // PX5: apex-moment godrays + meteor motion blur at the end of the chain (off on Low).
    if (this.quality > 0 && this.apexGodrayOn && this.godrayFilter && !chain.includes(this.godrayFilter)) {
      this.godrayFilter.gain = this.quality === 1 ? 0.12 : 0.2;
      chain.push(this.godrayFilter);
    }
    if (this.quality > 0 && this.meteorFalling && this.motionBlurFilter && !chain.includes(this.motionBlurFilter)) {
      chain.push(this.motionBlurFilter);
    }
    if (chain.length === 0) {
      this.airLayer.filters = null;
      this.airLayer.filterArea = undefined;
      return;
    }
    this.airLayer.filters = chain;
    this.updateFilterArea();
  }

  /** PX2: filter area = visible camera rect in world-local pixels, so shockwave centers map 1:1 to screen px. */
  private updateFilterArea(): void {
    if (this.viewW <= 0 || this.viewH <= 0) return;
    const z = this.viewZoom > 0 ? this.viewZoom : 1;
    this.filterAreaRect.x = this.viewCamX / z;
    this.filterAreaRect.y = this.viewCamY / z;
    this.filterAreaRect.width = this.viewW / z;
    this.filterAreaRect.height = this.viewH / z;
    this.airLayer.filterArea = this.filterAreaRect;
  }

  /** Spawn an individual pooled particle */
  spawnParticle(
    texIdx: number,
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: number,
    scale: number,
    scaleEnd: number,
    maxLife: number,
    alpha = 1,
    alphaEnd = 0,
    rot = 0,
    vrot = 0,
    drag = 1,
    isAir = true,
  ): VfxParticle | null {
    // Quality throttle: Low skips some particles
    if (this.quality === 0 && Math.random() > 0.3) return null;
    if (this.quality === 1 && Math.random() > 0.65) return null;

    let p: VfxParticle | null = null;
    for (let i = 0; i < this.particlePool.length; i++) {
      if (!this.particlePool[i].active) {
        p = this.particlePool[i];
        break;
      }
    }
    if (!p) return null;

    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.ax = 0;
    p.ay = 0;
    p.drag = drag;
    p.scale = scale;
    p.scaleEnd = scaleEnd;
    p.rot = rot;
    p.vrot = vrot;
    p.alpha = alpha;
    p.alphaEnd = alphaEnd;
    p.color = color;
    p.colorEnd = color;
    p.life = 0;
    p.maxLife = maxLife;
    p.texIdx = texIdx;
    p.container = isAir ? this.airParticles : this.groundParticles;

    if (p.container && this.subTextures[texIdx]) {
      if (!p.pixiParticle) {
        p.pixiParticle = new Particle({ texture: this.subTextures[texIdx] });
        p.pixiParticle.anchorX = 0.5;
        p.pixiParticle.anchorY = 0.5;
      } else {
        p.pixiParticle.texture = this.subTextures[texIdx];
      }
      p.pixiParticle.x = x;
      p.pixiParticle.y = y;
      p.pixiParticle.scaleX = scale;
      p.pixiParticle.scaleY = scale;
      p.pixiParticle.rotation = rot;
      p.pixiParticle.tint = color;
      p.pixiParticle.alpha = alpha;
      p.container.addParticle(p.pixiParticle);
    }
    return p;
  }

  // ---- Triggers from Sim events ----

  observeFx(sim: Sim, now: number): void {
    const fx = sim.cb.fx;
    const k = TILE / FP;
    const n = fx.length;

    for (let i = 0; i < n; i++) {
      const e = fx[i];

      // Cast event (type 9): v = spell id, el = school
      if (e.type === 9) {
        const sid = e.v;
        const cx = e.x * k;
        const cy = e.y * k;

        // Ground spells (Meteor 24, Blizzard 26, Acid Rain 29): associate with the immediately following type 5
        if (sid === 24 || sid === 26 || sid === 29) {
          // Look ahead for matching type 5 ground impact in same tick
          let gx = cx, gy = cy, radTiles = 3.5;
          for (let j = i + 1; j < n; j++) {
            if (fx[j].type === 5 && fx[j].el === e.el) {
              gx = fx[j].x * k;
              gy = fx[j].y * k;
              radTiles = fx[j].v / 10;
              break;
            }
          }
          if (sid === 24) this.triggerMeteor(gx, gy, radTiles);
          else if (sid === 26) this.triggerBlizzard(gx, gy, radTiles);
          else if (sid === 29) this.triggerAcidRain(gx, gy, radTiles);
        } else if (sid === 1) {
          // Fireball cast & impact
          let gx = cx, gy = cy;
          for (let j = i + 1; j < n; j++) {
            if (fx[j].type === 5 && fx[j].el === e.el) {
              gx = fx[j].x * k;
              gy = fx[j].y * k;
              break;
            }
          }
          this.triggerFireballImpact(gx, gy);
          // VFX3: ground blast dust ring under the fireball impact.
          this.triggerGroundBlast(gx, gy);
        } else if (sid === 5 || sid === 6) {
          // Frost Nova / Ice Storm
          let gx = cx, gy = cy, radTiles = 3.5;
          for (let j = i + 1; j < n; j++) {
            if (fx[j].type === 5 && fx[j].el === e.el) {
              gx = fx[j].x * k;
              gy = fx[j].y * k;
              radTiles = fx[j].v / 10;
              break;
            }
          }
          this.triggerFrostNova(gx, gy, radTiles);
        } else if (sid === 10 || sid === 9) {
          // Chain Lightning / Lightning
          this.triggerChainLightning(sim, e.x, e.y);
        } else if (sid === 27) {
          // Thunderstorm
          this.triggerThunderstorm(sim, e.x, e.y);
        } else if (sid === 25) {
          // Inferno
          this.triggerInfernoCast(cx, cy);
        } else if (sid === 28) {
          // Iron Skin (self)
          const uid = this.findNearestUnit(sim, e.x, e.y);
          if (uid >= 0) this.triggerIronSkin(uid, cx, cy);
        } else if (sid === 31) {
          // Time Warp (self)
          const uid = this.findNearestUnit(sim, e.x, e.y);
          if (uid >= 0) this.triggerTimeWarp(uid, cx, cy);
        }

        // VFX2: charge orb gathers at the hand on self-buff casts (Meditation/Time Warp).
        if (CHARGE_ORB_SPELLS.has(sid)) {
          this.triggerChargeOrb(cx, cy);
        }

        // VFX1: astral bolt (shadow bolt / energy wave) from the caster's hand to its target.
        if (SHADOW_BOLT_SPELLS.has(sid) && sim.cb.pAlive) {
          let target = -1;
          for (let p = 0; p < sim.cb.pAlive.length; p++) {
            if (!sim.cb.pAlive[p] || sim.cb.pS[p] !== sid + 1) continue;
            if (Math.abs(sim.cb.pX[p] - e.x) < FP * 2 && Math.abs(sim.cb.pY[p] - e.y) < FP * 2) {
              target = sim.cb.pT[p];
              break;
            }
          }
          if (target >= 0 && target < sim.count && sim.cb.hp[target] > 0) {
            this.triggerShadowBolt(cx, cy, sim.x[target] * k, sim.y[target] * k);
          }
        }
      }
      // Area blast / nova events (type 5): e.g. death novas
      else if (e.type === 5) {
        const gx = e.x * k;
        const gy = e.y * k;
        const rad = e.v ? e.v / 10 : 2.5;
        if (e.el === 1) { // Elem.Fire
          this.triggerFireNova(gx, gy, rad);
          // VFX3: ground blast at the fire area contact point.
          this.triggerGroundBlast(gx, gy);
        } else if (e.el === 2) { // Elem.Water
          this.triggerFrostNova(gx, gy, rad);
        } else if (e.el === 4) { // Elem.Earth: ground strike
          this.triggerGroundStrike(gx, gy, rad);
        }
      }
      // Electric sparks from lightning enchanted (type 6, Elem.Air)
      else if (e.type === 6 && e.el === 3) {
        this.triggerLightningSparks(e.x * k, e.y * k, e.v || 4);
      }
      // Teleportation distortion (type 10, v === 4, Elem.Astral)
      else if (e.type === 10 && e.v === 4) {
        this.triggerTeleportDistortion(e.x * k, e.y * k);
      }
    }
  }

  private findNearestUnit(sim: Sim, fx: number, fy: number): number {
    let best = -1;
    let minD2 = 4 * FP * FP;
    for (let j = 0; j < sim.count; j++) {
      const d2 = (sim.x[j] - fx) ** 2 + (sim.y[j] - fy) ** 2;
      if (d2 < minD2) {
        minD2 = d2;
        best = j;
      }
    }
    return best;
  }

  // ---- Spell Specific Triggers ----

  triggerMeteor(gx: number, gy: number, radTiles: number): void {
    if (this.quality > 0) this.ensureApexFilters();
    for (const m of this.meteors) {
      if (!m.active) {
        m.active = true;
        m.targetX = gx;
        m.targetY = gy;
        m.radiusPx = radTiles * TILE;
        m.elapsed = 0;
        m.rockRot = Math.random() * Math.PI * 2;
        m.impacted = false;
        break;
      }
    }
  }

  triggerBlizzard(gx: number, gy: number, radTiles: number): void {
    for (const b of this.blizzards) {
      if (!b.active) {
        b.active = true;
        b.x = gx;
        b.y = gy;
        b.radiusPx = radTiles * TILE;
        b.elapsed = 0;
        b.pulsePhase = 0;
        break;
      }
    }
  }

  triggerAcidRain(gx: number, gy: number, radTiles: number): void {
    for (const a of this.acidRains) {
      if (!a.active) {
        a.active = true;
        a.x = gx;
        a.y = gy;
        a.radiusPx = radTiles * TILE;
        a.elapsed = 0;
        a.bubbleTimers.fill(0);
        break;
      }
    }
  }

  triggerThunderstorm(sim: Sim, casterFx: number, casterFy: number): void {
    if (this.quality > 0) this.ensureApexFilters();
    const k = TILE / FP;
    const cx = casterFx * k;
    const cy = casterFy * k;

    // Screen flash
    this.screenFlash = this.quality === 0 ? 0.18 : 0.38;
    this.screenFlashDecay = 0.0035;

    // Find active thunderstorm slot
    let ts: ThunderstormEffect | null = null;
    for (const t of this.thunderstorms) {
      if (!t.active) {
        ts = t;
        break;
      }
    }
    if (!ts) return;

    ts.active = true;
    ts.elapsed = 0;
    ts.strobeTime = 0;
    ts.branchCount = 0;

    // Collect targets from active projectiles with pS == 28 (sid 27 + 1)
    let targetCount = 0;
    for (let p = 0; p < sim.cb.pAlive.length && targetCount < this.chainTargetX.length; p++) {
      if (sim.cb.pAlive[p] && sim.cb.pS[p] === 28) {
        const tid = sim.cb.pT[p];
        if (tid >= 0 && tid < sim.count) {
          this.chainTargetX[targetCount] = sim.x[tid] * k;
          this.chainTargetY[targetCount] = sim.y[tid] * k - 12;
          targetCount++;
        }
      }
    }

    if (targetCount === 0) {
      // Fallback: pick nearest enemy in radius
      let nearestDist = 8 * FP;
      let targetId = -1;
      for (let j = 0; j < sim.count; j++) {
        if (sim.cb.hp[j] <= 0 || sim.team[j] === 0) continue;
        const d = Math.hypot(sim.x[j] - casterFx, sim.y[j] - casterFy);
        if (d < nearestDist) {
          nearestDist = d;
          targetId = j;
        }
      }
      if (targetId >= 0) {
        this.chainTargetX[0] = sim.x[targetId] * k;
        this.chainTargetY[0] = sim.y[targetId] * k - 12;
        targetCount = 1;
      }
    }

    // Build forked lightning path: Caster -> Target 0, and Target 0 -> Target 1..N
    let prevX = cx;
    let prevY = cy - 16;
    for (let t = 0; t < targetCount && ts.branchCount < ts.branches.length; t++) {
      const tx = this.chainTargetX[t];
      const ty = this.chainTargetY[t];
      this.generateFractalBolt(ts.branches[ts.branchCount], prevX, prevY, tx, ty);
      ts.branchCount++;

      // Spark burst at each target
      for (let s = 0; s < (this.quality === 2 ? 14 : 7); s++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 120;
        this.spawnParticle(TEX_SPARK, tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 0x7dd3fc, 0.8, 0.2, 0.35, 1, 0, 0, 0, 0.92);
      }
      prevX = tx;
      prevY = ty;
    }
  }

  private generateFractalBolt(b: LightningBranch, x0: number, y0: number, x1: number, y1: number): void {
    b.x0 = x0;
    b.y0 = y0;
    b.x1 = x1;
    b.y1 = y1;

    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    // 4 subdivision levels (16 segments)
    const count = 16;
    b.count = count + 1;
    b.ptsX[0] = x0;
    b.ptsY[0] = y0;
    b.ptsX[count] = x1;
    b.ptsY[count] = y1;

    for (let step = 1; step < count; step++) {
      const frac = step / count;
      // Perpendicular jitter with fractal envelope (t * (1-t))
      const env = Math.sin(frac * Math.PI);
      const jitter = (Math.random() - 0.5) * 28 * env;
      b.ptsX[step] = x0 + dx * frac + nx * jitter;
      b.ptsY[step] = y0 + dy * frac + ny * jitter;
    }
  }

  triggerInfernoCast(cx: number, cy: number): void {
    // Flash of flame burst at caster
    for (let i = 0; i < (this.quality === 2 ? 16 : 8); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      this.spawnParticle(TEX_GLOW, cx, cy, Math.cos(ang) * spd, Math.sin(ang) * spd, 0xff7020, 1.2, 0.3, 0.45, 0.9, 0, 0, 0, 0.94);
    }
  }

  triggerInfernoImpact(tx: number, ty: number): void {
    for (const r of this.infernoRings) {
      if (!r.active) {
        r.active = true;
        r.x = tx;
        r.y = ty;
        r.elapsed = 0;
        r.radius = 8;
        break;
      }
    }
    // Fiery spray of embers
    for (let i = 0; i < (this.quality === 2 ? 18 : 9); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 50 + Math.random() * 110;
      this.spawnParticle(TEX_SHARD, tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 0xff9900, 1.0, 0.3, 0.5, 1, 0, ang, (Math.random() - 0.5) * 6, 0.93);
    }
  }

  triggerIronSkin(unitId: number, cx: number, cy: number): void {
    this.ironSkins.set(unitId, { unitId, elapsed: 0 });
    // Metallic impact spark burst
    for (let i = 0; i < (this.quality === 2 ? 20 : 10); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 130;
      this.spawnParticle(TEX_SPARK, cx, cy - 12, Math.cos(ang) * spd, Math.sin(ang) * spd, 0xd4af37, 1.1, 0.2, 0.4, 1, 0, 0, 0, 0.9);
    }
  }

  triggerManaBurnImplosion(tx: number, ty: number): void {
    for (const mb of this.manaBurns) {
      if (!mb.active) {
        mb.active = true;
        mb.targetX = tx;
        mb.targetY = ty;
        mb.elapsed = 0;
        mb.popped = false;

        // Spawn inward rushing streamers from radius 65
        const count = this.quality === 2 ? 28 : this.quality === 1 ? 16 : 8;
        for (let i = 0; i < count; i++) {
          const ang = (i * Math.PI * 2) / count + (Math.random() - 0.5) * 0.3;
          const r = 55 + Math.random() * 25;
          const sx = tx + Math.cos(ang) * r;
          const sy = ty + Math.sin(ang) * r;
          const spd = r / (mb.suctionTime / 1000); // exactly arrive at suctionTime
          const col = i % 2 === 0 ? 0x2979ff : 0xd500f9;
          this.spawnParticle(TEX_SHARD, sx, sy, -Math.cos(ang) * spd, -Math.sin(ang) * spd, col, 1.2, 0.2, mb.suctionTime / 1000, 0.9, 0, ang, 0, 1.0);
        }
        break;
      }
    }
  }

  triggerTimeWarp(unitId: number, cx: number, cy: number): void {
    this.timeWarpUnits.add(unitId);
    for (const tw of this.timeWarps) {
      if (!tw.active) {
        tw.active = true;
        tw.x = cx;
        tw.y = cy;
        tw.elapsed = 0;
        break;
      }
    }
  }

  /** Fireball: Trailing flame embers and smoke, expanding fire blast ring on hit */
  triggerFireballImpact(tx: number, ty: number): void {
    let fb: FireballBlastEffect | null = null;
    for (const f of this.fireballBlasts) {
      if (!f.active) {
        fb = f;
        break;
      }
    }
    if (fb) {
      fb.active = true;
      fb.x = tx;
      fb.y = ty;
      fb.elapsed = 0;
      fb.radius = 46;
    }
    this.triggerShockwave(tx, ty, 104, 0.7, 0.44);
    this.spawnErosionBurst(tx, ty, { tint: 0x2e2520, edgeColor: 0xff8c00, count: 6, lifeMs: 1000 });
    this.screenFlash = Math.max(this.screenFlash, this.quality === 0 ? 0.12 : 0.26);
    this.screenFlashDecay = 0.004;

    const count = this.quality === 0 ? 6 : this.quality === 1 ? 12 : 18;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      this.spawnParticle(TEX_SPARK, tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd * 0.7, 0xff8c00, 0.8, 0.2, 0.45, 1, 0, 0, 0, 0.94);
      // PX3: impact smoke comes from the erosion burst above, not fade particles.
    }
  }

  /** Frost Nova: Concentric expanding ring of jagged ice crystals with cold frost wave, turning hit enemies icy blue */
  triggerFrostNova(gx: number, gy: number, radTiles = 3.5): void {
    let fn: FrostNovaEffect | null = null;
    for (const f of this.frostNovas) {
      if (!f.active) {
        fn = f;
        break;
      }
    }
    if (fn) {
      fn.active = true;
      fn.x = gx;
      fn.y = gy;
      fn.elapsed = 0;
      fn.radiusPx = radTiles * TILE;
    }
    this.triggerShockwave(gx, gy, radTiles * TILE, 0.65, 0.5);
    const count = this.quality === 0 ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = 50 + Math.random() * 70;
      this.spawnParticle(TEX_SHARD, gx, gy, Math.cos(ang) * spd, Math.sin(ang) * (spd * 0.6), 0x7dd3fc, 0.8, 0.2, 0.5, 0.9, 0, 0, 0, 0.95);
    }
  }

  /** Fire Nova: Expanding fiery shockwave with incandescent core and raging flame bursts */
  triggerFireNova(gx: number, gy: number, radTiles = 2.5): void {
    let fn: FireNovaEffect | null = null;
    for (const f of this.fireNovas) {
      if (!f.active) {
        fn = f;
        break;
      }
    }
    if (fn) {
      fn.active = true;
      fn.x = gx;
      fn.y = gy;
      fn.elapsed = 0;
      fn.radiusPx = radTiles * TILE;
    }
    this.triggerShockwave(gx, gy, radTiles * TILE * 1.05, 0.95, 0.58);
    this.spawnErosionBurst(gx, gy, { tint: 0x3d2817, edgeColor: 0xff7700, count: 7, lifeMs: 1150, baseScale: 1.9 });
    this.cameraRumble = Math.max(this.cameraRumble, 3.5);
    this.triggerScreenFlash(0.25, 0.006, 0xffeedd);

    const count = this.quality === 0 ? 10 : 20;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const spd = 60 + Math.random() * 80;
      this.spawnParticle(TEX_SPARK, gx, gy, Math.cos(ang) * spd, Math.sin(ang) * (spd * 0.65), 0xff7700, 0.9, 0.2, 0.45, 1, 0, 0, 0, 0.94);
      // PX3: impact smoke comes from the erosion burst above, not fade particles.
    }
  }

  /**
   * PX2: shockwave ring + refraction displacement at an impact point.
   * `radiusPx` is the wave's reach in world pixels; `energy` scales amplitude.
   * Low quality ignores the call (no filters), Medium reduces it, High is full.
   */
  triggerShockwave(x: number, y: number, radiusPx: number, energy = 1, duration = 0.55): void {
    const tuning = this.shockwaveTuning;
    if (!tuning.enabled) return;
    if (this.shockwaves.some((s) => s.filter === null)) this.ensureShockwaveFilters();
    let slot: ShockwaveSlot | null = null;
    let activeCount = 0;
    for (const s of this.shockwaves) {
      if (s.active) activeCount++;
      else if (!slot) slot = s;
    }
    if (activeCount >= tuning.maxConcurrent) {
      let oldest: ShockwaveSlot | null = null;
      for (const s of this.shockwaves) {
        if (s.active && (!oldest || s.elapsed / s.duration > oldest.elapsed / oldest.duration)) oldest = s;
      }
      slot = oldest;
    }
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.elapsed = 0;
    slot.duration = Math.max(0.12, duration);
    slot.radius = Math.max(24, radiusPx);
    slot.energy = Math.max(0.2, Math.min(1, energy));
    if (slot.filter) slot.filter.time = 0;
    if (this.displacementFilter && this.displacementSprite) {
      const disp = this.displacement;
      disp.active = true;
      disp.x = x;
      disp.y = y;
      disp.elapsed = 0;
      disp.duration = Math.max(0.16, duration * 1.15);
      disp.radius = slot.radius;
      disp.energy = slot.energy;
    }
    this.refreshAirFilters();
  }

  /**
   * PX3: spawn an erosion burst — a small pool of smoke/energy puff sprites in
   * their own filtered container. The burst's ErosionFilter threshold rises
   * over its life so puffs are eaten by noise holes (erosion) instead of
   * fading uniformly. Reusable with different tints/edges via options.
   * No-op without a DOM/atlas (unit tests) or once disposed.
   */
  spawnErosionBurst(
    x: number,
    y: number,
    opts: { tint: number; edgeColor: number; count?: number; lifeMs?: number; baseScale?: number; tintCool?: number },
  ): void {
    if (this.disposed || typeof document === 'undefined') return;
    const smokeTex = this.subTextures[TEX_SMOKE];
    if (!smokeTex) return;
    let burst: ErosionBurst | null = null;
    for (let i = 0; i < this.erosionBursts.length; i++) {
      if (!this.erosionBursts[i].active) {
        burst = this.erosionBursts[i];
        break;
      }
    }
    if (!burst) {
      if (this.erosionBursts.length >= 6) {
        burst = this.erosionBursts[0];
        let maxRatio = burst.elapsed / burst.life;
        for (let i = 1; i < this.erosionBursts.length; i++) {
          const r = this.erosionBursts[i].elapsed / this.erosionBursts[i].life;
          if (r > maxRatio) {
            maxRatio = r;
            burst = this.erosionBursts[i];
          }
        }
      } else {
        burst = { active: false, container: null, filter: null, puffs: [], puffCount: 0, elapsed: 0, life: 1, tintHot: 0xffffff, tintCool: 0x8a7f8c };
        this.erosionBursts.push(burst);
      }
    }
    if (!burst.container) {
      burst.container = new Container();
      burst.filter = new ErosionFilter({ threshold: 0, tint: 0xffffff, edgeWidth: 0.14, scale: 2.5 });
      burst.container.filters = [burst.filter];
      this.airLayer.addChild(burst.container);
    }
    const qScale = this.quality === 0 ? 0.55 : this.quality === 1 ? 0.8 : 1;
    const count = Math.max(3, Math.round((opts.count ?? 6) * qScale));
    const baseScale = opts.baseScale ?? 1.6;
    burst.puffCount = count;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 18;
      const scale0 = baseScale * (0.65 + Math.random() * 0.7);
      const vx = Math.cos(ang) * (14 + Math.random() * 30);
      const vy = Math.sin(ang) * (8 + Math.random() * 14) - 16;
      const rotSpeed = (Math.random() - 0.5) * 1.6;
      let puff = burst.puffs[i];
      if (!puff) {
        const sprite = new Sprite(smokeTex);
        sprite.anchor.set(0.5);
        burst.container.addChild(sprite);
        puff = { sprite, vx, vy, rotSpeed, scale0, scale1: scale0 * 2.3 };
        burst.puffs.push(puff);
      } else {
        puff.sprite.texture = smokeTex;
        puff.sprite.visible = true;
        puff.vx = vx;
        puff.vy = vy;
        puff.rotSpeed = rotSpeed;
        puff.scale0 = scale0;
        puff.scale1 = scale0 * 2.3;
      }
      puff.sprite.tint = opts.tint;
      puff.sprite.position.set(Math.cos(ang) * dist, Math.sin(ang) * dist * 0.6);
      puff.sprite.rotation = Math.random() * Math.PI * 2;
      puff.sprite.scale.set(scale0);
    }
    for (let i = count; i < burst.puffs.length; i++) {
      burst.puffs[i].sprite.visible = false;
    }
    burst.active = true;
    burst.elapsed = 0;
    burst.life = Math.max(0.3, (opts.lifeMs ?? 1100) / 1000);
    burst.tintHot = 0xffffff;
    burst.tintCool = opts.tintCool ?? 0x8a7f8c;
    burst.filter!.setEdgeColor(opts.edgeColor);
    burst.filter!.threshold = 0;
    burst.container.position.set(x, y);
    burst.container.visible = true;
  }

  private updateErosionBursts(dt: number): void {
    for (const burst of this.erosionBursts) {
      if (!burst.active || !burst.container || !burst.filter) continue;
      burst.elapsed += dt;
      const t = burst.elapsed / burst.life;
      if (t >= 1) {
        burst.active = false;
        burst.container.visible = false;
        continue;
      }
      for (let i = 0; i < burst.puffCount; i++) {
        const puff = burst.puffs[i];
        const drag = Math.exp(-2.0 * dt);
        puff.vx *= drag;
        puff.vy = puff.vy * drag - 6 * dt;
        puff.sprite.position.x += puff.vx * dt;
        puff.sprite.position.y += puff.vy * dt;
        puff.sprite.rotation += puff.rotSpeed * dt;
        const s = puff.scale0 + (puff.scale1 - puff.scale0) * (1 - (1 - t) * (1 - t));
        puff.sprite.scale.set(s);
      }
      // Erosion front: intact for the first 15% of life, then eaten to ~0.95.
      const e = Math.max(0, (t - 0.15) / 0.85);
      burst.filter.threshold = Math.pow(Math.min(1, e), 1.25) * 0.95;
      // Cooling tint: hot white → cool smoke tone over the burst life.
      const hot = burst.tintHot;
      const cool = burst.tintCool;
      const r = Math.round(((hot >> 16) & 255) + (((cool >> 16) & 255) - ((hot >> 16) & 255)) * t);
      const g = Math.round(((hot >> 8) & 255) + (((cool >> 8) & 255) - ((hot >> 8) & 255)) * t);
      const b = Math.round((hot & 255) + ((cool & 255) - (hot & 255)) * t);
      burst.filter.setTint((r << 16) | (g << 8) | b);
    }
  }

  /** PX2: earth / ground-strike shockwave (earth novas, slams). */
  triggerGroundStrike(gx: number, gy: number, radTiles = 2.5): void {
    this.triggerShockwave(gx, gy, radTiles * TILE * 1.05, 0.9, 0.56);
  }

  /** Teleport Distortion: Void ripples and shadowy distortion on champion teleport */
  triggerTeleportDistortion(gx: number, gy: number): void {
    let st: ShadowTeleportEffect | null = null;
    for (const s of this.shadowTeleports) {
      if (!s.active) {
        st = s;
        break;
      }
    }
    if (st) {
      st.active = true;
      st.x = gx;
      st.y = gy;
      st.elapsed = 0;
    }
    // PX3: void-energy smoke erodes by noise instead of fading (shards below stay).
    this.spawnErosionBurst(gx, gy - 8, { tint: 0x1f1438, edgeColor: 0xa855f7, count: 6, lifeMs: 900, tintCool: 0x6b5b8f });
    const count = this.quality === 0 ? 8 : 14;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const spd = 30 + Math.random() * 50;
      this.spawnParticle(TEX_SHARD, gx, gy - 8, Math.cos(ang) * (spd * 1.2), Math.sin(ang) * (spd * 0.6), 0xa855f7, 0.8, 0.2, 0.35, 1, 0, ang, 4, 0.95);
    }
  }

  /** Lightning Enchanted: Crackling electric sparks radiating outward when struck */
  triggerLightningSparks(gx: number, gy: number, count = 4): void {
    const num = Math.min(6, Math.max(3, count));
    for (let i = 0; i < num; i++) {
      const ang = (i / num) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 90 + Math.random() * 80;
      this.spawnParticle(TEX_SPARK, gx, gy - 8, Math.cos(ang) * spd, Math.sin(ang) * (spd * 0.7), 0x38bdf8, 1.1, 0.25, 0.35, 1, 0, ang, (Math.random() - 0.5) * 6, 0.92);
      this.spawnParticle(TEX_SHARD, gx, gy - 8, Math.cos(ang) * (spd * 0.7), Math.sin(ang) * (spd * 0.5), 0xffffff, 0.8, 0.15, 0.25, 1, 0, ang, 0, 0.94);
    }
  }

  /** Directional blood spray or spark burst on weapon/crit impact */
  spawnHitSpray(x: number, y: number, dirX: number, dirY: number, isBlood: boolean, isCrit: boolean): void {
    const count = isCrit ? (this.quality === 0 ? 8 : 16) : (this.quality === 0 ? 4 : 8);
    const baseAng = Math.atan2(dirY, dirX);
    const col = isBlood ? (isCrit ? 0x880808 : 0xaa1111) : (isCrit ? 0xffea00 : 0x93c5fd);
    const tex = isBlood ? TEX_DROPLET : TEX_SPARK;

    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * (isCrit ? 1.4 : 0.9);
      const ang = baseAng + spread;
      const spd = (isCrit ? 80 : 50) + Math.random() * (isCrit ? 90 : 50);
      const vx = Math.cos(ang) * spd;
      const vy = Math.sin(ang) * spd * 0.75 - 15;
      const sc = (isCrit ? 0.9 : 0.6) + Math.random() * 0.4;
      const life = 0.25 + Math.random() * 0.3;
      this.spawnParticle(tex, x, y, vx, vy, col, sc, 0.2, life, 1.0, 0, ang, (Math.random() - 0.5) * 4, 0.94);
    }
  }

  /** Chain Lightning: Jagged branching electrical arcs connecting target to target with bright flashes */
  triggerChainLightning(sim: Sim, casterFx: number, casterFy: number): void {
    const k = TILE / FP;
    const cx = casterFx * k;
    const cy = casterFy * k - 14;

    this.screenFlash = this.quality === 0 ? 0.16 : 0.32;
    this.screenFlashDecay = 0.0035;

    let cl: ChainLightningEffect | null = null;
    for (const c of this.chainLightnings) {
      if (!c.active) {
        cl = c;
        break;
      }
    }
    if (!cl) return;

    cl.active = true;
    cl.elapsed = 0;
    cl.branchCount = 0;

    if (this.chainVisitedStamp.length < sim.count) {
      this.chainVisitedStamp = new Int32Array(sim.count);
      this.chainVisitGen = 0;
    }
    this.chainVisitGen++;
    if (this.chainVisitGen >= 0x7fffffff) {
      this.chainVisitedStamp.fill(0);
      this.chainVisitGen = 1;
    }
    const stamp = this.chainVisitGen;
    let targetCount = 0;
    let lastX = casterFx;
    let lastY = casterFy;

    for (let jump = 0; jump < 4; jump++) {
      let nearestDist = 8 * FP;
      let nextId = -1;
      for (let j = 0; j < sim.count; j++) {
        if (sim.cb.hp[j] <= 0 || sim.team[j] === 0 || this.chainVisitedStamp[j] === stamp) continue;
        const d = Math.hypot(sim.x[j] - lastX, sim.y[j] - lastY);
        if (d < nearestDist) {
          nearestDist = d;
          nextId = j;
        }
      }
      if (nextId >= 0) {
        this.chainVisitedStamp[nextId] = stamp;
        lastX = sim.x[nextId];
        lastY = sim.y[nextId];
        this.chainTargetX[targetCount] = sim.x[nextId] * k;
        this.chainTargetY[targetCount] = sim.y[nextId] * k - 12;
        targetCount++;
      } else break;
    }

    let prevX = cx;
    let prevY = cy;
    for (let t = 0; t < targetCount && cl.branchCount < cl.branches.length; t++) {
      const tx = this.chainTargetX[t];
      const ty = this.chainTargetY[t];
      this.generateFractalBolt(cl.branches[cl.branchCount], prevX, prevY, tx, ty);
      cl.branchCount++;

      for (let s = 0; s < (this.quality === 2 ? 10 : 5); s++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 50 + Math.random() * 100;
        this.spawnParticle(TEX_SPARK, tx, ty, Math.cos(ang) * spd, Math.sin(ang) * spd, 0x67e8f9, 0.7, 0.15, 0.35, 1, 0, 0, 0, 0.92);
      }
      prevX = tx;
      prevY = ty;
    }
  }

  // ---- Main Update & Render loop ----

  updateAndDraw(
    sim: Sim,
    now: number,
    dtMs: number,
    zoom: number,
    camX: number,
    camY: number,
    overlayGfx: Graphics,
    viewW: number,
    viewH: number,
  ): void {
    const dt = Math.min(0.1, dtMs / 1000);
    this.viewZoom = zoom > 0 ? zoom : 1;
    this.viewCamX = camX;
    this.viewCamY = camY;
    this.viewW = viewW;
    this.viewH = viewH;

    // Clear graphics frames before arrival bursts draw
    this.groundGfx.clear();
    this.airGfx.clear();
    this.boltGroundGfx.clear();
    this.boltMassGfx.clear();
    this.boltAddGfx.clear();
    this.orbGroundGfx.clear();
    this.orbMassGfx.clear();
    this.orbAddGfx.clear();
    this.blastGroundGfx.clear();
    this.blastAddGfx.clear();

    // Detect projectile arrival transitions
    this.detectProjectileArrivals(sim);

    // 1. Meteors
    this.updateMeteors(dt);

    // 2. Blizzard
    this.updateBlizzards(dt);

    // 3. Acid Rain
    this.updateAcidRains(dt);

    // 4. Mana Burn Implosions
    this.updateManaBurns(dt);

    // 5. Thunderstorm Bolts
    this.updateThunderstorms(dt);

    // 6. Inferno Rings
    this.updateInfernoRings(sim, dt);

    // 7. Iron Skin Shell Shimmer
    this.updateIronSkins(sim, dt);

    // 8. Time Warp Ripples & Afterimages
    this.updateTimeWarps(sim, dt);

    // 9. Fireball Expanding Blasts
    this.updateFireballBlasts(dt);

    // 10. Frost Nova Expanding Ice Rings
    this.updateFrostNovas(dt);

    // 10b. Fire Nova Expanding Fiery Waves
    this.updateFireNovas(dt);

    // 10c. Shadow Teleportation Distortion
    this.updateShadowTeleports(dt);

    // 10d. PX2 Shockwave + Displacement
    this.updateShockwaves(dt);

    // 10e. PX3 Erosion bursts (noise dissolve on impact smoke/energy)
    this.updateErosionBursts(dt);

    // 10f. PX5 apex moments: godrays while meteor/thunderstorm plays, motion blur on the fall
    {
      const apexOn =
        this.meteors.some((m) => m.active) || this.thunderstorms.some((s) => s.active);
      const apexChanged = apexOn !== this.apexGodrayOn;
      const fallingChanged = this.meteorFalling !== this.prevMeteorFalling;
      this.prevMeteorFalling = this.meteorFalling;
      this.apexGodrayOn = apexOn;
      if (this.motionBlurFilter && this.meteorFalling) {
        const s = this.quality === 1 ? 0.6 : 1;
        const v = this.motionBlurFilter.velocity as { x: number; y: number };
        v.x = this.meteorVelX * s;
        v.y = this.meteorVelY * s;
      }
      if (apexChanged || fallingChanged) this.refreshAirFilters();
      if (apexOn && this.godrayFilter) this.godrayFilter.time += dt * 0.7;
    }

    // 11. Chain Lightning Forked Arcs
    this.updateChainLightnings(dt);

    // 12. Update Active Particles in ParticleContainers
    this.updateParticles(dt);

    // 12b. VFX1: pooled shadow bolt / energy wave (data-driven layers, seeded)
    this.updateShadowBolts(dtMs);
    this.updateChargeOrbs(dtMs);
    this.updateGroundBlasts(dtMs);

    // 13. Screen-space Flash on overlay
    this.drawScreenFlash(overlayGfx, viewW, viewH);
  }

  private detectProjectileArrivals(sim: Sim): void {
    const k = TILE / FP;
    const cb = sim.cb;
    for (let p = 0; p < cb.pAlive.length; p++) {
      const alive = cb.pAlive[p];
      const s = cb.pS[p];
      const prevAlive = this.prevProjAlive[p];
      const prevS = this.prevProjS[p];

      // A spell projectile transitioned from alive to dead -> hit!
      if (prevAlive && !alive && prevS > 0) {
        const sid = prevS - 1;
        const tx = this.prevProjX[p] * k;
        const ty = this.prevProjY[p] * k - 12;

        if (sid === 30) {
          // Mana Burn hit
          this.triggerManaBurnImplosion(tx, ty);
        } else if (sid === 25) {
          // Inferno hit
          this.triggerInfernoImpact(tx, ty);
        } else if (sid === 1) {
          // Fireball hit
          this.triggerFireballImpact(tx, ty);
        }
      }

      // Projectile Visual Trails:
      // - fireballs / fire spells: ember trail & burning wake
      // - frost shards / frost spells: ice crystal mist & glint
      // - shadow orbs / astral / dark spells: swirling dark wisps
      if (alive) {
        const el = cb.pEl[p];
        const sid = s > 0 ? s - 1 : -1;
        const isFire = s === 2 || sid === 0 || sid === 1 || sid === 45 || el === 1;
        const isFrost = sid === 4 || sid === 6 || sid === 46 || el === 2;
        const isShadow = sid === 30 || sid === 23 || sid === 51 || el === 5;

        if (isFire || isFrost || isShadow) {
          const px = cb.pX[p] * k;
          const py = cb.pY[p] * k - 12;
          const prevX = (this.prevProjAlive[p] ? this.prevProjX[p] : cb.pX[p]) * k;
          const prevY = (this.prevProjAlive[p] ? this.prevProjY[p] : cb.pY[p]) * k - 12;
          const kind = isFire ? 'fireball' : isFrost ? 'frost' : 'shadow';
          this.emitProjectileTrail(px, py, prevX, prevY, kind, sim.tick + p);
        }
      }

      this.prevProjAlive[p] = alive;
      this.prevProjS[p] = s;
      this.prevProjT[p] = cb.pT[p];
      this.prevProjX[p] = cb.pX[p];
      this.prevProjY[p] = cb.pY[p];
    }
  }

  /**
   * Projectile Visual Trails:
   * - fireballs: ember trail (trailing incandescent sparks, fiery core, smoke)
   * - frost shards: ice crystal mist (spinning ice shards, cold mist, sharp glint)
   * - shadow orbs: dark wisps (swirling ethereal violet wisps, void core)
   */
  emitProjectileTrail(
    px: number,
    py: number,
    prevX: number,
    prevY: number,
    kind: 'fireball' | 'frost' | 'shadow',
    tick = 0,
  ): void {
    const dx = px - prevX;
    const dy = py - prevY;
    const dist = Math.hypot(dx, dy);
    const nx = dist > 0.001 ? -dx / dist : 0;
    const ny = dist > 0.001 ? -dy / dist : 0;

    if (kind === 'fireball') {
      // 1. Fireball Ember Trail
      if (dist > 1) {
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0xff4500, width: 4.5, alpha: 0.65 });
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0xffaa00, width: 2.2, alpha: 0.9 });
        this.airGfx.circle(px, py, 3.2).fill({ color: 0xfff0a0, alpha: 0.95 });
      }

      if (tick % 2 === 0) {
        const emberCol = Math.random() < 0.4 ? 0xfff070 : Math.random() < 0.8 ? 0xff6600 : 0xd50000;
        this.spawnParticle(
          TEX_SPARK,
          px,
          py,
          nx * (25 + Math.random() * 35) + (Math.random() - 0.5) * 16,
          ny * (25 + Math.random() * 35) + (Math.random() - 0.5) * 16 - 6,
          emberCol,
          0.7,
          0.15,
          0.38,
          1,
          0,
          0,
          0,
          0.94,
        );
        this.spawnParticle(
          TEX_SMOKE,
          px,
          py,
          nx * 10 + (Math.random() - 0.5) * 10,
          -10 - Math.random() * 8,
          0x3d2817,
          0.6,
          1.4,
          0.48,
          0.5,
          0,
          0,
          0,
          0.95,
        );
      }
    } else if (kind === 'frost') {
      // 2. Frost Shard Ice Crystal Mist
      if (dist > 1) {
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0x38bdf8, width: 4.2, alpha: 0.6 });
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0xe0f8ff, width: 1.8, alpha: 0.95 });
        this.airGfx.circle(px, py, 2.8).fill({ color: 0xffffff, alpha: 0.95 });
      }

      if (tick % 2 === 0) {
        const shardCol = Math.random() < 0.5 ? 0x7dd3fc : 0xffffff;
        const ang = Math.random() * Math.PI * 2;
        this.spawnParticle(
          TEX_SHARD,
          px,
          py,
          nx * (18 + Math.random() * 24) + (Math.random() - 0.5) * 14,
          ny * (18 + Math.random() * 24) + (Math.random() - 0.5) * 14,
          shardCol,
          0.75,
          0.2,
          0.35,
          0.95,
          0,
          ang,
          (Math.random() - 0.5) * 8,
          0.93,
        );
        this.spawnParticle(
          TEX_GLOW,
          px,
          py,
          nx * 8 + (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          0xb9f2ff,
          0.8,
          1.3,
          0.4,
          0.4,
          0,
          0,
          0,
          0.96,
        );
      }
    } else if (kind === 'shadow') {
      // 3. Shadow Orb Dark Wisps
      if (dist > 1) {
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0x7c3aed, width: 5.0, alpha: 0.65 });
        this.airGfx
          .moveTo(prevX, prevY)
          .lineTo(px, py)
          .stroke({ color: 0x1e0736, width: 2.4, alpha: 0.95 });
        this.airGfx.circle(px, py, 3.5).stroke({ color: 0xc084fc, width: 1.5, alpha: 0.9 });
      }

      if (tick % 2 === 0) {
        const perpX = -ny;
        const perpY = nx;
        const curl = Math.sin(tick * 0.5) * 20;
        const wispCol = Math.random() < 0.6 ? 0x2e0854 : 0x8e24aa;
        this.spawnParticle(
          TEX_SMOKE,
          px,
          py,
          nx * 12 + perpX * curl,
          ny * 12 + perpY * curl,
          wispCol,
          0.75,
          1.5,
          0.45,
          0.75,
          0,
          0,
          0,
          0.94,
        );
        this.spawnParticle(
          TEX_GLOW,
          px,
          py,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 12,
          0xa855f7,
          0.6,
          0.15,
          0.3,
          0.85,
          0,
          0,
          0,
          0.95,
        );
      }
    }
  }

  // --- 1. METEOR ---
  private updateMeteors(dt: number): void {
    const gg = this.groundGfx;
    const ag = this.airGfx;
    this.meteorFalling = false;

    for (const m of this.meteors) {
      if (!m.active) continue;
      m.elapsed += dt * 1000;
      const t = m.elapsed / m.impactTime;

      if (t < 1) {
        // Falling phase
        // Ground shadow growing beneath impact site
        const shadowScale = 0.2 + 0.8 * (t * t);
        const shadowAlpha = 0.15 + 0.65 * t;
        const rx = 32 * shadowScale;
        const ry = 16 * shadowScale;
        gg.ellipse(m.targetX, m.targetY + 2, rx, ry).fill({ color: 0x000000, alpha: shadowAlpha });
        // Ground heat glow
        gg.ellipse(m.targetX, m.targetY + 2, rx * 0.75, ry * 0.75).fill({ color: 0xff4400, alpha: shadowAlpha * 0.5 });

        // Falling flaming rock in the sky
        const rockHeight = 240 * (1 - t * t);
        const rockX = m.targetX + 110 * (1 - t);
        const rockY = m.targetY - rockHeight;
        // PX5: track the first falling meteor's screen velocity for MotionBlur.
        // Fixed 60fps step so blur strength is frame-rate independent.
        if (!this.meteorFalling) {
          this.meteorFalling = true;
          const frameScale = 1000 / 60 / m.impactTime;
          this.meteorVelX = -110 * frameScale;
          this.meteorVelY = Math.min(12, 480 * t * frameScale);
        }
        m.rockRot += dt * 10;

        // Rock core & flame envelope
        ag.circle(rockX, rockY, 14).fill({ color: 0xffe060, alpha: 0.95 });
        ag.circle(rockX, rockY, 19).stroke({ color: 0xff5722, width: 3, alpha: 0.85 });
        ag.circle(rockX, rockY, 24).stroke({ color: 0xd50000, width: 2, alpha: 0.5 });

        // Trailing sparks and smoke
        for (let s = 0; s < 3; s++) {
          const vx = (Math.random() - 0.5) * 40 - 50;
          const vy = (Math.random() - 0.5) * 40 - 80;
          this.spawnParticle(TEX_GLOW, rockX, rockY, vx, vy, 0xff7700, 1.0, 0.2, 0.35, 0.9, 0);
        }
      } else {
        // Impact phase
        const impactAge = (m.elapsed - m.impactTime) / (m.totalTime - m.impactTime);
        if (impactAge >= 1) {
          m.active = false;
          continue;
        }

        // Just impacted (once per cast, even when a slow frame crosses the impact time)
        if (!m.impacted) {
          m.impacted = true;
          // Camera shake
          this.cameraRumble = 4;
          // PX2: meteor ground shockwave + refraction
          this.triggerShockwave(m.targetX, m.targetY, m.radiusPx * 1.05, 1, 0.72);
          // PX3: meteor impact dust/smoke erodes by noise over the crater's life.
          this.spawnErosionBurst(m.targetX, m.targetY, { tint: 0x2a1a12, edgeColor: 0xff6a00, count: 8, lifeMs: 1500, baseScale: 2.1 });
          // Spawn big burst of embers
          const emberCount = this.quality === 2 ? 40 : this.quality === 1 ? 24 : 12;
          for (let e = 0; e < emberCount; e++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 70 + Math.random() * 200;
            const col = e % 3 === 0 ? 0xfff070 : e % 3 === 1 ? 0xff6600 : 0xd50000;
            const p = this.spawnParticle(TEX_SHARD, m.targetX, m.targetY, Math.cos(ang) * spd, Math.sin(ang) * spd - 60, col, 1.2, 0.3, 0.9 + Math.random() * 0.6, 1, 0, ang, (Math.random() - 0.5) * 8, 0.96);
            if (p) p.ay = 220; // gravity
          }
        }

        const fade = 1 - impactAge;

        // Crater flash (first 250ms)
        if (impactAge < 0.2) {
          const flashT = impactAge / 0.2;
          const flashRad = 15 + m.radiusPx * 0.85 * flashT;
          ag.circle(m.targetX, m.targetY, flashRad).fill({ color: 0xffffff, alpha: (1 - flashT) * 0.9 });
          ag.circle(m.targetX, m.targetY, flashRad * 1.15).stroke({ color: 0xff6a00, width: 4, alpha: (1 - flashT) * 0.8 });
        }

        // Crater scorch on ground
        const craterRad = m.radiusPx * 0.65;
        gg.ellipse(m.targetX, m.targetY + 2, craterRad, craterRad * 0.55).fill({ color: 0x1a0800, alpha: fade * 0.75 });
        // Molten cracks
        gg.ellipse(m.targetX, m.targetY + 2, craterRad * 0.65, craterRad * 0.35).stroke({ color: 0xff4400, width: 2, alpha: fade * 0.85 });
      }
    }
  }

  // --- 2. BLIZZARD ---
  private updateBlizzards(dt: number): void {
    const gg = this.groundGfx;

    for (const b of this.blizzards) {
      if (!b.active) continue;
      b.elapsed += dt * 1000;
      if (b.elapsed >= b.totalTime) {
        b.active = false;
        continue;
      }

      const fade = Math.min(1, Math.min(b.elapsed / 400, (b.totalTime - b.elapsed) / 600));
      b.pulsePhase += dt * 2.5;

      // Ground frost decal
      const rx = b.radiusPx;
      const ry = b.radiusPx * 0.55;
      gg.ellipse(b.x, b.y, rx, ry).fill({ color: 0x64b5f6, alpha: fade * 0.18 });
      gg.ellipse(b.x, b.y, rx * 0.8, ry * 0.8).stroke({ color: 0xb3e5fc, width: 2, alpha: fade * 0.5 });
      gg.ellipse(b.x, b.y, rx * 0.45, ry * 0.45).stroke({ color: 0xffffff, width: 1.5, alpha: fade * 0.4 });

      // Spawn swirling snow and ice shards
      const spawnRate = this.quality === 2 ? 4 : this.quality === 1 ? 2 : 1;
      for (let i = 0; i < spawnRate; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * (b.radiusPx - 15);
        const px = b.x + Math.cos(ang) * dist;
        const py = b.y + Math.sin(ang) * dist * 0.55 - 15;
        // Tangential orbital velocity + slight inward suction
        const tangSpeed = 80 + (1 - dist / b.radiusPx) * 120;
        const vx = -Math.sin(ang) * tangSpeed - Math.cos(ang) * 20;
        const vy = Math.cos(ang) * tangSpeed * 0.55 - Math.sin(ang) * 15;
        const isShard = Math.random() > 0.7;
        const tex = isShard ? TEX_SHARD : TEX_GLOW;
        const col = isShard ? 0xe0f7ff : 0x81d4fa;
        this.spawnParticle(tex, px, py, vx, vy, col, isShard ? 0.9 : 0.6, 0.2, 0.65, 0.85, 0, ang, 4);
      }
    }
  }

  // --- 3. ACID RAIN ---
  private updateAcidRains(dt: number): void {
    const gg = this.groundGfx;

    for (const a of this.acidRains) {
      if (!a.active) continue;
      a.elapsed += dt * 1000;
      if (a.elapsed >= a.totalTime) {
        a.active = false;
        continue;
      }

      const fade = Math.min(1, Math.min(a.elapsed / 400, (a.totalTime - a.elapsed) / 600));

      // Draw bubbling caustic puddles
      for (let p = 0; p < 8; p++) {
        const px = a.x + a.puddleSeeds[p * 4 + 0];
        const py = a.y + a.puddleSeeds[p * 4 + 1];
        const prx = a.puddleSeeds[p * 4 + 2];
        const pry = a.puddleSeeds[p * 4 + 3];

        gg.ellipse(px, py, prx, pry).fill({ color: 0x1b5e20, alpha: fade * 0.55 });
        gg.ellipse(px, py, prx * 0.75, pry * 0.75).stroke({ color: 0x76ff03, width: 1.5, alpha: fade * 0.65 });

        // Sizzling bubbles
        a.bubbleTimers[p] += dt * 3.5;
        if (a.bubbleTimers[p] >= 1) {
          a.bubbleTimers[p] = 0;
          const bx = px + (Math.random() - 0.5) * prx * 1.2;
          const by = py + (Math.random() - 0.5) * pry * 1.2;
          this.spawnParticle(TEX_BUBBLE, bx, by, 0, -12, 0xb2ff59, 0.7, 1.2, 0.35, 0.8, 0, 0, 0, 1, false);
        }
      }

      // Falling green droplets
      const dropCount = this.quality === 2 ? 6 : this.quality === 1 ? 3 : 1;
      for (let d = 0; d < dropCount; d++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * a.radiusPx;
        const dropX = a.x + Math.cos(ang) * dist;
        const dropY = a.y + Math.sin(ang) * dist * 0.55;
        // Droplets start in air and fall down at 75-degree angle
        const startX = dropX + 25;
        const startY = dropY - 90;
        this.spawnParticle(TEX_DROPLET, startX, startY, -70, 260, 0x76ff03, 0.85, 0.6, 0.35, 0.9, 0);
      }
    }
  }

  // --- 4. MANA BURN ---
  private updateManaBurns(dt: number): void {
    const ag = this.airGfx;

    for (const mb of this.manaBurns) {
      if (!mb.active) continue;
      mb.elapsed += dt * 1000;

      if (mb.elapsed < mb.suctionTime) {
        // Suction phase: inverted collapsing shockwave
        const t = mb.elapsed / mb.suctionTime;
        const collapseRad = 65 * (1 - t * t);
        ag.circle(mb.targetX, mb.targetY, collapseRad).stroke({ color: 0x7c4dff, width: 2.5, alpha: (1 - t) * 0.85 });
        ag.circle(mb.targetX, mb.targetY, collapseRad * 0.5).stroke({ color: 0x2979ff, width: 2, alpha: (1 - t) });
      } else {
        // Pop phase
        if (!mb.popped) {
          mb.popped = true;
          // Violet pop flash & shattered mana crystal burst
          const shardCount = this.quality === 2 ? 22 : this.quality === 1 ? 14 : 7;
          for (let s = 0; s < shardCount; s++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 60 + Math.random() * 150;
            const col = s % 2 === 0 ? 0xe040fb : 0x7c4dff;
            this.spawnParticle(TEX_SPARK, mb.targetX, mb.targetY, Math.cos(ang) * spd, Math.sin(ang) * spd, col, 1.1, 0.3, 0.45, 1, 0, ang, 4);
          }
        }

        const popAge = (mb.elapsed - mb.suctionTime) / (mb.totalTime - mb.suctionTime);
        if (popAge >= 1) {
          mb.active = false;
          continue;
        }

        const fade = 1 - popAge;
        const burstRad = 10 + 38 * popAge;
        ag.circle(mb.targetX, mb.targetY, burstRad).stroke({ color: 0xd500f9, width: 2, alpha: fade * 0.9 });
        ag.circle(mb.targetX, mb.targetY, burstRad * 0.6).fill({ color: 0xffffff, alpha: fade * 0.6 });
        // Ascending vertical beam of astral energy
        ag.rect(mb.targetX - 3, mb.targetY - 50 * fade, 6, 50 * fade).fill({ color: 0xaa00ff, alpha: fade * 0.4 });
      }
    }
  }

  // --- 5. THUNDERSTORM ---
  private updateThunderstorms(dt: number): void {
    const ag = this.airGfx;

    for (const ts of this.thunderstorms) {
      if (!ts.active) continue;
      ts.elapsed += dt * 1000;
      if (ts.elapsed >= ts.totalTime) {
        ts.active = false;
        continue;
      }

      ts.strobeTime += dt * 1000;
      // Strobe jitter: re-jitter path every 45ms for electric crackle
      if (ts.strobeTime >= 45) {
        ts.strobeTime = 0;
        for (let b = 0; b < ts.branchCount; b++) {
          const br = ts.branches[b];
          this.generateFractalBolt(br, br.x0, br.y0, br.x1, br.y1);
        }
      }

      const fade = 1 - ts.elapsed / ts.totalTime;

      // Draw all active lightning branches
      for (let b = 0; b < ts.branchCount; b++) {
        const br = ts.branches[b];
        if (br.count < 2) continue;

        // Outer electric blue glow pass
        ag.moveTo(br.ptsX[0], br.ptsY[0]);
        for (let p = 1; p < br.count; p++) ag.lineTo(br.ptsX[p], br.ptsY[p]);
        ag.stroke({ color: 0x38bdf8, width: 5.5, alpha: fade * 0.65 });

        // Core blinding white pass
        ag.moveTo(br.ptsX[0], br.ptsY[0]);
        for (let p = 1; p < br.count; p++) ag.lineTo(br.ptsX[p], br.ptsY[p]);
        ag.stroke({ color: 0xffffff, width: 2.2, alpha: fade * 0.95 });

        // Forked sub-branch tendrils
        if (br.count >= 8) {
          const mid = Math.floor(br.count / 2);
          const mx = br.ptsX[mid];
          const my = br.ptsY[mid];
          const forkDx = (Math.random() - 0.5) * 35;
          const forkDy = (Math.random() - 0.5) * 35;
          ag.moveTo(mx, my).lineTo(mx + forkDx, my + forkDy).stroke({ color: 0x7dd3fc, width: 1.5, alpha: fade * 0.7 });
        }
      }
    }
  }

  // --- 6. INFERNO ---
  private updateInfernoRings(sim: Sim, dt: number): void {
    const ag = this.airGfx;
    const k = TILE / FP;

    // Draw active traveling inferno rings on projectiles (pS == 26)
    for (let p = 0; p < sim.cb.pAlive.length; p++) {
      if (!sim.cb.pAlive[p] || sim.cb.pS[p] !== 26) continue;
      const px = sim.cb.pX[p] * k;
      const py = sim.cb.pY[p] * k - 12;

      // Leaping ring of fire
      ag.circle(px, py, 9).stroke({ color: 0xffea00, width: 2 });
      ag.circle(px, py, 14).stroke({ color: 0xff6d00, width: 3, alpha: 0.85 });
      ag.circle(px, py, 18).stroke({ color: 0xd50000, width: 1.5, alpha: 0.5 });

      // Trailing embers
      if (Math.random() > 0.4) {
        this.spawnParticle(TEX_GLOW, px, py, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 0xff9100, 0.9, 0.2, 0.25, 0.9, 0);
      }
    }

    // Expanding fiery toruses on struck targets
    for (const r of this.infernoRings) {
      if (!r.active) continue;
      r.elapsed += dt * 1000;
      if (r.elapsed >= r.totalTime) {
        r.active = false;
        continue;
      }

      const t = r.elapsed / r.totalTime;
      const fade = 1 - t;
      const rad = 8 + 26 * t;

      ag.circle(r.x, r.y, rad).stroke({ color: 0xffea00, width: 2.5, alpha: fade });
      ag.circle(r.x, r.y, rad * 1.25).stroke({ color: 0xff3d00, width: 3, alpha: fade * 0.75 });
      ag.circle(r.x, r.y, rad * 0.7).stroke({ color: 0xffffff, width: 1.5, alpha: fade * 0.9 });
    }
  }

  // --- 7. IRON SKIN ---
  private updateIronSkins(sim: Sim, dt: number): void {
    const ag = this.airGfx;
    const k = TILE / FP;

    for (const [uid, skin] of this.ironSkins.entries()) {
      if (uid < 0 || uid >= sim.count || sim.cb.hp[uid] <= 0 || !(sim.cb.stMask[uid] & (1 << St.Shield))) {
        this.ironSkins.delete(uid);
        continue;
      }

      skin.elapsed += dt * 1000;
      const ux = sim.x[uid] * k;
      const uy = sim.y[uid] * k - 12;

      // Faceted metallic carapace contour
      const hw = 15;
      const hh = 19;
      // Octagonal armor plate contour
      ag.moveTo(ux - hw + 4, uy - hh)
        .lineTo(ux + hw - 4, uy - hh)
        .lineTo(ux + hw, uy - hh + 6)
        .lineTo(ux + hw, uy + hh - 6)
        .lineTo(ux + hw - 4, uy + hh)
        .lineTo(ux - hw + 4, uy + hh)
        .lineTo(ux - hw, uy + hh - 6)
        .lineTo(ux - hw, uy - hh + 6)
        .closePath()
        .stroke({ color: 0xd4af37, width: 2, alpha: 0.9 })
        .stroke({ color: 0xc0c8d8, width: 1, alpha: 0.7 });

      // Specular glint sweep across shell facets every 1.4s
      const cycle = (skin.elapsed % 1400) / 1400;
      if (cycle < 0.35) {
        const glintT = cycle / 0.35;
        const gx0 = ux - hw + glintT * (hw * 2);
        const gy0 = uy - hh;
        const gx1 = gx0 + 12;
        const gy1 = uy + hh;
        ag.moveTo(gx0, gy0).lineTo(gx1, gy1).stroke({ color: 0xffffff, width: 3, alpha: (1 - glintT) * 0.85 });
      }

      // 3 orbiting metallic runes
      for (let r = 0; r < 3; r++) {
        const ang = (skin.elapsed * 0.002) + (r * Math.PI * 2) / 3;
        const rx = ux + Math.cos(ang) * 19;
        const ry = uy + Math.sin(ang) * 9;
        ag.rect(rx - 2, ry - 2, 4, 4).fill({ color: 0xd4af37, alpha: 0.85 }).stroke({ color: 0xffffff, width: 1 });
      }
    }
  }

  // --- 8. TIME WARP ---
  private updateTimeWarps(sim: Sim, dt: number): void {
    const gg = this.groundGfx;
    const ag = this.airGfx;
    const k = TILE / FP;

    // Expanding ethereal clock dial
    for (const tw of this.timeWarps) {
      if (!tw.active) continue;
      tw.elapsed += dt * 1000;
      if (tw.elapsed >= tw.totalTime) {
        tw.active = false;
        continue;
      }

      const t = tw.elapsed / tw.totalTime;
      const fade = 1 - t;
      const dialR = 14 + 40 * Math.sin(t * (Math.PI / 2));

      // Circular ripple waves
      gg.ellipse(tw.x, tw.y + 2, dialR, dialR * 0.55).stroke({ color: 0x00e5ff, width: 2, alpha: fade * 0.8 });
      gg.ellipse(tw.x, tw.y + 2, dialR * 0.65, dialR * 0.35).stroke({ color: 0xffd700, width: 1.5, alpha: fade * 0.6 });

      // Clock hour pips (12 marks around circumference)
      for (let h = 0; h < 12; h++) {
        const ang = (h * Math.PI) / 6;
        const px = tw.x + Math.cos(ang) * dialR;
        const py = tw.y + 2 + Math.sin(ang) * dialR * 0.55;
        gg.circle(px, py, 1.8).fill({ color: h % 3 === 0 ? 0xffd700 : 0x00e5ff, alpha: fade });
      }

      // Fast spinning clock hands
      const handAngle = tw.elapsed * 0.015;
      const handLen = dialR * 0.75;
      gg.moveTo(tw.x, tw.y + 2)
        .lineTo(tw.x + Math.cos(handAngle) * handLen, tw.y + 2 + Math.sin(handAngle) * handLen * 0.55)
        .stroke({ color: 0xffffff, width: 2, alpha: fade * 0.9 });
      gg.moveTo(tw.x, tw.y + 2)
        .lineTo(tw.x + Math.cos(handAngle * 0.1) * (handLen * 0.5), tw.y + 2 + Math.sin(handAngle * 0.1) * (handLen * 0.28))
        .stroke({ color: 0x00e5ff, width: 2.5, alpha: fade });
    }

    // Afterimages for units under Time Warp
    for (const uid of this.timeWarpUnits) {
      if (uid < 0 || uid >= sim.count || sim.cb.hp[uid] <= 0 || !(sim.cb.stMask[uid] & (1 << St.Haste))) {
        this.timeWarpUnits.delete(uid);
        continue;
      }

      const ux = sim.x[uid] * k;
      const uy = sim.y[uid] * k;

      // Spawn an afterimage if moving or every few frames
      if (sim.moving[uid] && Math.random() > 0.5) {
        for (const ai of this.afterimages) {
          if (!ai.active) {
            ai.active = true;
            ai.x = ux;
            ai.y = uy;
            ai.unitId = uid;
            ai.elapsed = 0;
            ai.tint = Math.random() > 0.5 ? 0x00e5ff : 0xe040fb;
            break;
          }
        }
      }
    }

    // Render active afterimages
    for (const ai of this.afterimages) {
      if (!ai.active) continue;
      ai.elapsed += dt * 1000;
      if (ai.elapsed >= ai.maxTime) {
        ai.active = false;
        continue;
      }

      const fade = 1 - ai.elapsed / ai.maxTime;
      // Stylized silhouette ghost
      ag.ellipse(ai.x, ai.y - 14, 9, 14).fill({ color: ai.tint, alpha: fade * 0.35 });
      ag.ellipse(ai.x, ai.y - 28, 5, 5).fill({ color: 0xffffff, alpha: fade * 0.45 });
    }
  }

  // --- 9. PARTICLES UPDATE ---
  private updateParticles(dt: number): void {
    for (let i = 0; i < this.particlePool.length; i++) {
      const p = this.particlePool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        if (p.pixiParticle && p.container) {
          p.container.removeParticle(p.pixiParticle);
        }
        continue;
      }

      const t = p.life / p.maxLife;

      // Physics
      p.vx += p.ax * dt;
      p.vy += p.ay * dt;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      const currentScale = p.scale + (p.scaleEnd - p.scale) * t;
      const currentAlpha = p.alpha + (p.alphaEnd - p.alpha) * t;

      if (p.pixiParticle) {
        p.pixiParticle.x = p.x;
        p.pixiParticle.y = p.y;
        p.pixiParticle.scaleX = currentScale;
        p.pixiParticle.scaleY = currentScale;
        p.pixiParticle.rotation = p.rot;
        p.pixiParticle.alpha = currentAlpha;
      }
    }
  }

  // --- 9. FIREBALL BLASTS ---
  private updateFireballBlasts(dt: number): void {
    const gg = this.groundGfx;
    const ag = this.airGfx;
    for (const fb of this.fireballBlasts) {
      if (!fb.active) continue;
      fb.elapsed += dt * 1000;
      const t = fb.elapsed / fb.totalTime;
      if (t >= 1) {
        fb.active = false;
        continue;
      }
      const curR = fb.radius * (0.2 + 0.8 * Math.sqrt(t));
      const fade = 1 - t;

      // Ground scorch and blast ring
      gg.ellipse(fb.x, fb.y + 2, curR, curR * 0.52).fill({ color: 0x3d1a0e, alpha: 0.55 * fade });
      gg.ellipse(fb.x, fb.y + 2, curR, curR * 0.52).stroke({ color: 0xff4500, width: 3.5 * fade, alpha: 0.85 * fade });
      gg.ellipse(fb.x, fb.y + 2, curR * 0.75, curR * 0.39).stroke({ color: 0xffea00, width: 2 * fade, alpha: 0.95 * fade });

      // Air expanding corona and radial flame bursts
      ag.circle(fb.x, fb.y, curR).stroke({ color: 0xff5500, width: 3 * fade, alpha: 0.8 * fade });
      ag.circle(fb.x, fb.y, curR * 0.6).fill({ color: 0xffe600, alpha: 0.35 * fade });

      for (let a = 0; a < 8; a++) {
        const ang = a * (Math.PI / 4) + t * 0.8;
        const x1 = fb.x + Math.cos(ang) * (curR * 0.6);
        const y1 = fb.y + Math.sin(ang) * (curR * 0.6);
        const x2 = fb.x + Math.cos(ang) * (curR * 1.18);
        const y2 = fb.y + Math.sin(ang) * (curR * 1.18);
        ag.moveTo(x1, y1).lineTo(x2, y2).stroke({ color: 0xffd000, width: 2 * fade, alpha: 0.9 * fade });
      }
    }
  }

  // --- 10. FROST NOVAS ---
  private updateFrostNovas(dt: number): void {
    const gg = this.groundGfx;
    const ag = this.airGfx;
    for (const fn of this.frostNovas) {
      if (!fn.active) continue;
      fn.elapsed += dt * 1000;
      const t = fn.elapsed / fn.totalTime;
      if (t >= 1) {
        fn.active = false;
        continue;
      }
      const curR = fn.radiusPx * (0.2 + 0.8 * Math.sqrt(t));
      const fade = 1 - t;

      // Ground frosty shockwave wave
      gg.ellipse(fn.x, fn.y + 2, curR, curR * 0.5).fill({ color: 0xbae6fd, alpha: 0.22 * fade });
      gg.ellipse(fn.x, fn.y + 2, curR, curR * 0.5).stroke({ color: 0x38bdf8, width: 3 * fade, alpha: 0.85 * fade });
      gg.ellipse(fn.x, fn.y + 2, curR * 0.85, curR * 0.42).stroke({ color: 0xffffff, width: 1.5 * fade, alpha: 0.9 * fade });

      // Air expanding ring of jagged ice crystals
      const crystalCount = 14;
      for (let c = 0; c < crystalCount; c++) {
        const ang = (c / crystalCount) * Math.PI * 2;
        const baseX = fn.x + Math.cos(ang) * (curR * 0.85);
        const baseY = fn.y + Math.sin(ang) * (curR * 0.48);
        const tipX = fn.x + Math.cos(ang) * (curR * 1.18);
        const tipY = fn.y + Math.sin(ang) * (curR * 0.65) - 4;
        const normAng = ang + Math.PI / 2;
        const wX = Math.cos(normAng) * 3;
        const wY = Math.sin(normAng) * 1.8;

        ag.moveTo(baseX - wX, baseY - wY)
          .lineTo(tipX, tipY)
          .lineTo(baseX + wX, baseY + wY)
          .closePath()
          .fill({ color: 0xe0f2fe, alpha: 0.85 * fade })
          .stroke({ color: 0x0284c7, width: 1.2 * fade, alpha: 0.95 * fade });
      }
    }
  }

  // --- 10b. FIRE NOVAS ---
  private updateFireNovas(dt: number): void {
    const gg = this.groundGfx;
    const ag = this.airGfx;
    for (const fn of this.fireNovas) {
      if (!fn.active) continue;
      fn.elapsed += dt * 1000;
      const t = fn.elapsed / fn.totalTime;
      if (t >= 1) {
        fn.active = false;
        continue;
      }
      const curR = fn.radiusPx * (0.2 + 0.8 * Math.sqrt(t));
      const fade = 1 - t;

      // Ground scorched fiery wave
      gg.ellipse(fn.x, fn.y + 2, curR, curR * 0.5).fill({ color: 0x450a0a, alpha: 0.28 * fade });
      gg.ellipse(fn.x, fn.y + 2, curR, curR * 0.5).stroke({ color: 0xea580c, width: 3.5 * fade, alpha: 0.9 * fade });
      gg.ellipse(fn.x, fn.y + 2, curR * 0.82, curR * 0.41).stroke({ color: 0xfef08a, width: 2 * fade, alpha: 0.95 * fade });

      // Air expanding ring of flame bursts
      const flameCount = 12;
      for (let c = 0; c < flameCount; c++) {
        const ang = (c / flameCount) * Math.PI * 2;
        const baseX = fn.x + Math.cos(ang) * (curR * 0.85);
        const baseY = fn.y + Math.sin(ang) * (curR * 0.48);
        const tipX = fn.x + Math.cos(ang) * (curR * 1.15);
        const tipY = fn.y + Math.sin(ang) * (curR * 0.65) - 4;
        const normAng = ang + Math.PI / 2;
        const wX = Math.cos(normAng) * 3.5;
        const wY = Math.sin(normAng) * 2;

        ag.moveTo(baseX - wX, baseY - wY)
          .lineTo(tipX, tipY)
          .lineTo(baseX + wX, baseY + wY)
          .closePath()
          .fill({ color: 0xf97316, alpha: 0.85 * fade })
          .stroke({ color: 0xffedd5, width: 1.2 * fade, alpha: 0.95 * fade });
      }
    }
  }

  // --- 10d. PX2 SHOCKWAVE + DISPLACEMENT ---
  private updateShockwaves(dt: number): void {
    const tuning = this.shockwaveTuning;
    let chainDirty = false;
    if (!tuning.enabled) {
      for (const s of this.shockwaves) {
        if (s.active) {
          s.active = false;
          chainDirty = true;
        }
      }
      if (this.displacement.active) {
        this.displacement.active = false;
        chainDirty = true;
      }
      if (chainDirty) this.refreshAirFilters();
      return;
    }
    const z = this.viewZoom > 0 ? this.viewZoom : 1;
    let anyActive = false;
    for (const s of this.shockwaves) {
      if (!s.active) continue;
      anyActive = true;
      s.elapsed += dt;
      const t = s.elapsed / s.duration;
      if (t >= 1) {
        s.active = false;
        chainDirty = true;
        continue;
      }
      const f = s.filter;
      if (!f) continue;
      const fade = Math.pow(1 - t, 1.25);
      // ShockwaveFilter: uCenter is in filter-texture pixels (resolution 1 = logical screen px).
      f.centerX = s.x * z - this.viewCamX;
      f.centerY = s.y * z - this.viewCamY;
      f.time = s.elapsed;
      f.speed = s.radius / s.duration;
      f.radius = s.radius * 1.15;
      f.wavelength = Math.max(24, s.radius * 0.6);
      f.amplitude = SHOCKWAVE_BASE_AMPLITUDE * (0.55 + 0.45 * s.energy) * fade * tuning.amplitude;
      f.brightness = 1;
      f.enabled = true;
    }
    const disp = this.displacement;
    if (disp.active && this.displacementFilter && this.displacementSprite) {
      anyActive = true;
      disp.elapsed += dt;
      const t = disp.elapsed / disp.duration;
      if (t >= 1) {
        disp.active = false;
        chainDirty = true;
        this.displacementFilter.enabled = false;
      } else {
        const grow = 0.4 + 0.6 * Math.sqrt(t);
        const sp = this.displacementSprite;
        sp.x = disp.x;
        sp.y = disp.y;
        sp.width = disp.radius * 2.2 * grow;
        sp.height = disp.radius * 2.2 * grow;
        const fade = Math.pow(1 - t, 1.5);
        const offset = SHOCKWAVE_BASE_DISPLACEMENT * disp.energy * fade * tuning.displacement;
        this.displacementFilter.scale.x = offset;
        this.displacementFilter.scale.y = offset;
        this.displacementFilter.enabled = true;
      }
    }
    if (chainDirty) this.refreshAirFilters();
    else if (anyActive) this.updateFilterArea();
  }

  // --- 10c. SHADOW TELEPORTS ---
  private updateShadowTeleports(dt: number): void {
    const ag = this.airGfx;
    const gg = this.groundGfx;
    for (const st of this.shadowTeleports) {
      if (!st.active) continue;
      st.elapsed += dt * 1000;
      const t = st.elapsed / st.totalTime;
      if (t >= 1) {
        st.active = false;
        continue;
      }
      const fade = 1 - t;
      const r = 28 * Math.sin(t * Math.PI);
      gg.ellipse(st.x, st.y, r * 1.2, r * 0.6).fill({ color: 0x090514, alpha: 0.45 * fade });
      gg.ellipse(st.x, st.y, r * 1.2, r * 0.6).stroke({ color: 0x9333ea, width: 2.5 * fade, alpha: 0.85 * fade });
      ag.circle(st.x, st.y - 12, r * 0.8).stroke({ color: 0xc084fc, width: 2 * fade, alpha: 0.9 * fade });
    }
  }

  // --- 11. CHAIN LIGHTNING ---
  private updateChainLightnings(dt: number): void {
    const ag = this.airGfx;
    for (const cl of this.chainLightnings) {
      if (!cl.active) continue;
      cl.elapsed += dt * 1000;
      const t = cl.elapsed / cl.totalTime;
      if (t >= 1) {
        cl.active = false;
        continue;
      }
      const fade = 1 - t;

      for (let b = 0; b < cl.branchCount; b++) {
        const branch = cl.branches[b];
        if (branch.count < 2) continue;

        // Outer electric blue aura
        ag.moveTo(branch.ptsX[0], branch.ptsY[0]);
        for (let s = 1; s < branch.count; s++) {
          ag.lineTo(branch.ptsX[s], branch.ptsY[s]);
        }
        ag.stroke({ color: 0x38bdf8, width: 4.5 * fade, alpha: 0.85 * fade });

        // Inner brilliant white core
        ag.moveTo(branch.ptsX[0], branch.ptsY[0]);
        for (let s = 1; s < branch.count; s++) {
          ag.lineTo(branch.ptsX[s], branch.ptsY[s]);
        }
        ag.stroke({ color: 0xffffff, width: 1.8 * fade, alpha: 0.98 * fade });

        // Node flash
        ag.circle(branch.x0, branch.y0, 4 * fade).fill({ color: 0xffffff, alpha: fade });
        ag.circle(branch.x1, branch.y1, 5 * fade).fill({ color: 0xbae6fd, alpha: fade });
      }
    }
  }

  // --- 12. SCREEN FLASH ---
  triggerScreenFlash(alpha = 0.35, decay = 0.008, color = 0xe0f2fe): void {
    if (this.reducedMotion) return;
    this.screenFlash = Math.max(this.screenFlash, alpha);
    this.screenFlashDecay = decay;
    this.screenFlashColor = color;
  }

  drawScreenOverlay(overlayGfx: Graphics, viewW: number, viewH: number): void {
    if (this.reducedMotion || this.screenFlash <= 0) return;
    overlayGfx.rect(0, 0, viewW, viewH).fill({ color: this.screenFlashColor, alpha: this.screenFlash });
    this.screenFlash = Math.max(0, this.screenFlash - this.screenFlashDecay * 60);
  }

  private drawScreenFlash(overlayGfx: Graphics, viewW: number, viewH: number): void {
    this.drawScreenOverlay(overlayGfx, viewW, viewH);
  }

  /** Query active camera rumble jitter (in world pixels) */
  rumbleOffset(): [number, number] {
    const out: [number, number] = [0, 0];
    this.readRumbleOffset(out);
    return out;
  }

  /** Allocation-free variant of {@link rumbleOffset}: writes into a caller-owned pair. */
  readRumbleOffset(out: [number, number]): void {
    if (this.reducedMotion || this.cameraRumble <= 0) {
      out[0] = 0;
      out[1] = 0;
      if (this.reducedMotion) this.cameraRumble = 0;
      return;
    }
    out[0] = (Math.random() - 0.5) * this.cameraRumble * 2;
    out[1] = (Math.random() - 0.5) * this.cameraRumble * 2;
    this.cameraRumble = Math.max(0, this.cameraRumble - 0.4);
  }

  /** True if unit has active Iron Skin */
  hasIronSkin(unitId: number): boolean {
    return this.ironSkins.has(unitId);
  }

  isApexCast(sid: number): boolean {
    return (sid >= 24 && sid <= 31) || sid === 1 || sid === 5 || sid === 6 || sid === 9 || sid === 10;
  }

  reloadTextures(): void {
    this.atlasTexture?.source?.update();
  }

  /** VFX1: shadow bolt / energy wave from caster tile center to target tile center (world px). */
  triggerShadowBolt(ox: number, oy: number, tx: number, ty: number, seed?: number): boolean {
    return this.shadowBoltVfx.trigger(ox, oy, tx, ty, seed);
  }

  /** SKILL §12: accessibility setting to reduce/disable local flashes. */
  setReducedFlash(on: boolean): void {
    this.shadowBoltVfx.setReducedFlash(on);
    this.chargeOrbVfx.setReducedFlash(on);
    this.groundBlastVfx.setReducedFlash(on);
  }

  /** Reduced-effects fallback (prefers-reduced-motion): quieter ground, fewer fragments, no flash/rumble. */
  setReducedMotion(on: boolean): void {
    this.reducedMotion = on;
    if (on) {
      this.cameraRumble = 0;
      this.screenFlash = 0;
    }
    this.shadowBoltVfx.setReducedMotion(on);
    this.chargeOrbVfx.setReducedMotion(on);
    this.groundBlastVfx.setReducedMotion(on);
  }

  /** VFX3: ground blast at a contact point (world px). */
  triggerGroundBlast(gx: number, gy: number, seed?: number): boolean {
    return this.groundBlastVfx.trigger(gx, gy, seed);
  }

  /** VFX3: update + draw pooled ground blast ops into the role-separated graphics. */
  private updateGroundBlasts(dtMs: number): void {
    this.groundBlastVfx.update(dtMs);
    const rt = this.groundBlastVfx;
    for (let i = 0; i < rt.opCount; i++) {
      const op = rt.ops[i];
      if (!op) continue;
      const g = op.group === 'ground' ? this.blastGroundGfx : this.blastAddGfx;
      switch (op.kind) {
        case 'fillCircle':
          g.circle(op.x, op.y, op.r).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeCircle':
          g.circle(op.x, op.y, op.r).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'fillEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'line':
          g.moveTo(op.x0, op.y0).lineTo(op.x1, op.y1).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
      }
    }
  }

  /** VFX2: charge orb gathers at the caster's hand from a tile center (world px). */
  triggerChargeOrb(cx: number, cy: number, seed?: number): boolean {
    return this.chargeOrbVfx.trigger(cx, cy, seed);
  }

  /** VFX2: update + draw pooled charge orb ops into the role-separated graphics. */
  private updateChargeOrbs(dtMs: number): void {
    this.chargeOrbVfx.update(dtMs);
    const rt = this.chargeOrbVfx;
    for (let i = 0; i < rt.opCount; i++) {
      const op = rt.ops[i];
      if (!op) continue;
      const g =
        op.group === 'ground' ? this.orbGroundGfx : op.group === 'mass' ? this.orbMassGfx : this.orbAddGfx;
      switch (op.kind) {
        case 'fillCircle':
          g.circle(op.x, op.y, op.r).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeCircle':
          g.circle(op.x, op.y, op.r).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'fillEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'line':
          g.moveTo(op.x0, op.y0).lineTo(op.x1, op.y1).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
      }
    }
  }

  /** VFX1: update + draw pooled shadow bolt ops into the role-separated graphics. */
  private updateShadowBolts(dtMs: number): void {
    this.shadowBoltVfx.update(dtMs);
    const rt = this.shadowBoltVfx;
    for (let i = 0; i < rt.opCount; i++) {
      const op = rt.ops[i];
      const g =
        op.group === 'ground' ? this.boltGroundGfx : op.group === 'mass' ? this.boltMassGfx : this.boltAddGfx;
      switch (op.kind) {
        case 'fillCircle':
          g.circle(op.x, op.y, op.r).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeCircle':
          g.circle(op.x, op.y, op.r).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'fillEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).fill({ color: op.color, alpha: op.alpha });
          break;
        case 'strokeEllipse':
          g.ellipse(op.x, op.y, op.rx, op.ry).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
        case 'line':
          g.moveTo(op.x0, op.y0).lineTo(op.x1, op.y1).stroke({ color: op.color, width: op.width, alpha: op.alpha });
          break;
      }
    }
  }

  destroy(): void {
    this.disposed = true;
    this.shadowBoltVfx.clear();
    for (const sub of this.subTextures) sub.destroy(false);
    this.subTextures = [];
    this.atlasTexture?.destroy(true);
    this.atlasTexture = null;
    this.groundParticles?.destroy();
    this.airParticles?.destroy();
    this.groundParticles = null;
    this.airParticles = null;
    this.groundGfx.destroy();
    this.airGfx.destroy();
    this.boltGroundGfx.destroy();
    this.boltMassGfx.destroy();
    this.boltAddGfx.destroy();
    this.chargeOrbVfx.clear();
    this.orbGroundGfx.destroy();
    this.orbMassGfx.destroy();
    this.orbAddGfx.destroy();
    this.groundBlastVfx.clear();
    this.blastGroundGfx.destroy();
    this.blastAddGfx.destroy();
    this.bloom?.destroy();
    this.bloom = null;
    this.godrayFilter?.destroy();
    this.godrayFilter = null;
    this.motionBlurFilter?.destroy();
    this.motionBlurFilter = null;
    for (const burst of this.erosionBursts) {
      burst.filter?.destroy();
      burst.filter = null;
      burst.container?.destroy({ children: true });
      burst.container = null;
      burst.puffs = [];
      burst.active = false;
    }
    this.erosionBursts.length = 0;
    this.airLayer.filters = null;
    this.airLayer.filterArea = undefined;
    for (const s of this.shockwaves) s.filter?.destroy();
    this.shockwaves.length = 0;
    this.displacementFilter?.destroy();
    this.displacementFilter = null;
    if (this.displacementSprite) {
      this.airLayer.removeChild(this.displacementSprite);
      this.displacementSprite.destroy();
      this.displacementSprite = null;
    }
    this.displacementTexture?.destroy(true);
    this.displacementTexture = null;
    this.groundLayer.destroy({ children: true });
    this.airLayer.destroy({ children: true });
    this.ironSkins.clear();
    this.timeWarpUnits.clear();
  }
}
