import { Container, Sprite, Text, type Texture } from 'pixi.js';
import { PropKind, TILE, type GameMap } from '../map';
import { invalidateCachedContainer, setContainerCacheAsTexture } from './chunk-cache';
import type { AdventureObjectDef, WaypointDef } from '../mapdoc';
import type { ExtraAtlases, PackedAtlas } from '../sprites/extra-atlases';
import { bossSpriteDef, UnitSprite, type UnitAtlas } from '../sprites/units';
import { type AnimSprite, isAnimSprite } from '../sprites/anim-sprite';
import { bossTelegraphArt, explicitTelegraphPlacement } from '../sprites/boss-telegraphs';
import { TownFolkPool } from './town-folk';
import { Paket12TownPool, getLoadedPaket12Atlas } from '../sprites/paket12-anim';
import { paket12ActorForNpcId } from '../data/paket12-actors';
import { CITY_BUILDING_SCALE, LEGACY_TOWNNPC_SCALE, TOWNSFOLK_NPC_SCALE } from './scale-constants';
import {
  cellPlacement,
  loadTownArtPack,
  MARKET_PROP_LAYOUT,
  pickTownsfolk,
  plazaTileFor,
  townMarketAnchor,
  type TownArtPack,
} from './town-art-pack';
import {
  buildTownFolkEntries,
  evaluateTownNpcRoutine,
  resolveTownNpcRole,
  TownNpcRoutineCache,
} from './town-npc-motion';
import { FP, type Sim } from '../sim/sim';
import { St } from '../sim/spelldata';
import {
  getTorchFlickerFrame,
  getBonfireFrame,
  getWaterWheelFrame,
  getCauldronFrame,
  getSmokeColumnFrame,
  isDungeonBiome,
} from '../art-wave3';

export type TelegraphBossId = 'morvessa' | 'gorrathul' | 'vesperion' | 'ashkarath';
export type TelegraphShape = 'ring' | 'cone' | 'line' | 'glyph';

export interface RenderBossTelegraph {
  bossId: TelegraphBossId;
  shape: TelegraphShape;
  /** World pixel X. */
  x: number;
  /** World pixel Y. */
  y: number;
  /** Telegraph radius/length in world pixels. */
  radiusPx: number;
  /** Direction angle in radians for cone / line telegraphs. */
  angle?: number;
  /** Progress 0..1 from telegraph start to impact. */
  chargeRatio: number;
}

const CITY_ROLES = ['tavern', 'smithy', 'temple', 'gate', 'watchtower'] as const;
type CityKey = 'thornwick' | 'redmarsh' | 'oakhaven' | 'ironcamp';
type FactionKey = 'thornwatch' | 'ironbound' | 'conclave';

const STATUS_FRAME_KEYS: readonly (readonly [number, string])[] = [
  [St.Burn, 'status/burning'],
  [St.Slow, 'status/frozen'],
  [St.Poison, 'status/poisoned'],
  [St.Stone, 'status/stunned'],
  [St.Shield, 'status/shield'],
  [St.Haste, 'status/haste'],
  [St.Bless, 'school/holy'],
  [St.Weaken, 'school/shadow'],
];

export function resolveCityKey(townName: string, biomeName = ''): CityKey {
  const lower = townName.toLowerCase();
  if (lower.includes('redmarsh') || lower.includes('fen') || lower.includes('marsh')) return 'redmarsh';
  if (lower.includes('oakhaven') || lower.includes('coast') || lower.includes('estuary')) return 'oakhaven';
  if (lower.includes('ironcamp') || lower.includes('caldera') || lower.includes('cinder') || lower.includes('ash')) return 'ironcamp';
  if (lower.includes('thornwick') || lower.includes('ford')) return 'thornwick';
  const b = biomeName.toLowerCase();
  if (b === 'marsh') return 'redmarsh';
  if (b === 'desert') return 'oakhaven';
  if (b === 'caldera' || b === 'volcanic') return 'ironcamp';
  return 'thornwick';
}

export function resolveCityFaction(city: CityKey): FactionKey {
  if (city === 'ironcamp') return 'ironbound';
  if (city === 'redmarsh') return 'conclave';
  return 'thornwatch';
}

export const resolveTownNpcKey = resolveTownNpcRole;

interface SpritePlacement {
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
  tint?: number;
  rotation?: number;
  anchorX?: number;
  anchorY?: number;
  zIndex?: number;
  /** Additive blending for clean telegraph art (black is transparent under `add`). */
  add?: boolean;
}

class SpritePool {
  readonly container = new Container();
  private readonly pool: Sprite[] = [];
  private used = 0;

  constructor(maxPrewarm = 0) {
    this.container.eventMode = 'none';
    for (let i = 0; i < maxPrewarm; i++) {
      const sp = new Sprite();
      sp.visible = false;
      this.pool.push(sp);
      this.container.addChild(sp);
    }
  }

  beginFrame(): void {
    this.used = 0;
  }

  get count(): number {
    return this.used;
  }

  acquire(
    atlas: PackedAtlas,
    key: string,
    x: number,
    y: number,
    opts?: SpritePlacement,
  ): Sprite | null {
    const tex: Texture | undefined = atlas.textures[key];
    if (!tex) return null;
    const anc = atlas.anchors[key];
    return this.place(tex, x, y, opts, anc);
  }

  /** T-016: draw a standalone texture (clean boss telegraph) through the same pooled sprites. */
  acquireTexture(
    tex: Texture,
    x: number,
    y: number,
    opts?: SpritePlacement & { anchorX: number; anchorY: number },
  ): Sprite {
    return this.place(tex, x, y, opts);
  }

  private place(
    tex: Texture,
    x: number,
    y: number,
    opts?: SpritePlacement,
    fallbackAnchor?: { x: number; y: number },
  ): Sprite {
    let sp = this.pool[this.used];
    if (!sp) {
      sp = new Sprite(tex);
      this.pool.push(sp);
      this.container.addChild(sp);
    } else if (sp.texture !== tex) {
      sp.texture = tex;
    }
    this.used++;
    sp.anchor.set(opts?.anchorX ?? fallbackAnchor?.x ?? 0.5, opts?.anchorY ?? fallbackAnchor?.y ?? 0.5);
    sp.position.set(x, y);
    sp.scale.set(opts?.scaleX ?? 1, opts?.scaleY ?? opts?.scaleX ?? 1);
    sp.alpha = opts?.alpha ?? 1;
    sp.tint = opts?.tint ?? 0xffffff;
    sp.rotation = opts?.rotation ?? 0;
    sp.zIndex = opts?.zIndex ?? 0;
    sp.blendMode = opts?.add ? 'add' : 'normal';
    sp.visible = true;
    return sp;
  }

  endFrame(): void {
    for (let i = this.used; i < this.pool.length; i++) {
      if (this.pool[i]!.visible) this.pool[i]!.visible = false;
    }
  }
}

export interface AtlasOverlayRenderParams {
  sim: Sim;
  map: GameMap;
  atlases: ExtraAtlases | null;
  sprites: readonly (Sprite | UnitSprite | AnimSprite)[];
  quality: number;
  reducedMotion: boolean;
  biomeName: string;
  vt: { x0: number; y0: number; x1: number; y1: number };
  telegraphs?: readonly RenderBossTelegraph[];
  adventureObjects?: readonly AdventureObjectDef[];
  waypoints?: readonly WaypointDef[];
  /** Loaded unit atlas by art id, for town people. */
  unitArt?: (art: string) => UnitAtlas | undefined;
  /** Deterministic ambient animation clock in seconds (freezes when paused). */
  ambientTimeSec?: number;
}

export class AtlasOverlayPass {
  readonly groundLayer = new Container();
  readonly overlayLayer = new Container();

  private readonly telegraphPool = new SpritePool(16);
  private readonly propPool = new SpritePool(24);
  private readonly cityPool = new SpritePool(16);
  private readonly envPool = new SpritePool(64);
  private readonly npcPool = new SpritePool(48);
  private readonly groundTilePool = new SpritePool(0);
  private readonly marketPool = new SpritePool(0);
  private readonly folk = new TownFolkPool();
  private readonly p12Folk = new Paket12TownPool();
  private readonly projPool = new SpritePool(24);
  private readonly statusPool = new SpritePool(24);
  private readonly npcMotion = new TownNpcRoutineCache();
  private readonly bubbles: Text[] = [];
  private bubbleUsed = 0;
  private townArt: TownArtPack | null = null;
  private townArtStarted = false;
  private staticTownKey = '';

  constructor() {
    this.groundLayer.eventMode = 'none';
    this.overlayLayer.eventMode = 'none';
    this.npcPool.container.sortableChildren = true;
    this.groundLayer.addChild(
      this.groundTilePool.container,
      this.telegraphPool.container,
      this.cityPool.container,
      this.marketPool.container,
    );
    this.overlayLayer.addChild(
      this.propPool.container,
      this.envPool.container,
      this.npcPool.container,
      this.p12Folk.container,
      this.folk.container,
      this.projPool.container,
      this.statusPool.container,
    );
  }

  /** Phase 5: pooled speech bubbles above routine NPCs (talk lines / post-quest `say`). */
  private beginBubbles(): void {
    this.bubbleUsed = 0;
  }

  private acquireBubble(text: string, px: number, py: number): void {
    if (this.bubbleUsed >= 8) return;
    let t = this.bubbles[this.bubbleUsed];
    if (!t) {
      t = new Text({
        text,
        style: {
          fontFamily: 'Georgia, serif',
          fontSize: 11,
          fontWeight: 'bold',
          fill: 0xfff3d0,
          stroke: { color: 0x1a120b, width: 3 },
          wordWrap: true,
          wordWrapWidth: 150,
          align: 'center',
        },
      });
      t.anchor.set(0.5, 1);
      t.eventMode = 'none';
      this.bubbles.push(t);
      this.overlayLayer.addChild(t);
    }
    this.overlayLayer.addChild(t); // keep on top of pooled sprites
    t.text = text;
    t.position.set(px, py);
    t.visible = true;
    t.alpha = 0.96;
    this.bubbleUsed++;
  }

  /** Diagnostics: the currently visible speech bubbles (text + world position). */
  bubbleDebug(): Array<{ text: string; x: number; y: number; visible: boolean }> {
    return this.bubbles.filter((b) => b.visible).map((b) => ({ text: b.text, x: Math.round(b.x), y: Math.round(b.y), visible: b.visible }));
  }

  private endBubbles(): void {
    for (let i = this.bubbleUsed; i < this.bubbles.length; i++) {
      const t = this.bubbles[i]!;
      if (t.visible) t.visible = false;
    }
  }

  render(p: AtlasOverlayRenderParams): void {
    this.telegraphPool.beginFrame();
    this.propPool.beginFrame();
    this.envPool.beginFrame();
    this.npcPool.beginFrame();
    this.folk.beginFrame();
    this.p12Folk.beginFrame();
    this.projPool.beginFrame();
    this.statusPool.beginFrame();
    this.beginBubbles();
    if (!this.townArtStarted && typeof fetch === 'function' && typeof Image !== 'undefined') {
      this.townArtStarted = true;
      void loadTownArtPack()
        .then((pack) => { this.townArt = pack; })
        .catch(() => { /* keep atlas fallbacks when the look packs are unavailable */ });
    }

    const { sim, map, atlases, sprites, quality, reducedMotion, biomeName, vt } = p;
    if (!atlases) {
      this.resetStaticTownPools();
      this.endAll();
      return;
    }

    const animate = !reducedMotion && quality > 0;
    const frame6 = animate ? ((sim.tick >> 2) % 6) : 0;
    const frame4 = animate ? ((sim.tick >> 2) % 4) : 0;
    const frame2 = animate ? ((sim.tick >> 2) & 1) : 0;
    const mw = map.w;
    const minTx = Math.max(0, Math.floor(vt.x0) - 2);
    const maxTx = Math.min(mw - 1, Math.ceil(vt.x1) + 2);
    const minTy = Math.max(0, Math.floor(vt.y0) - 2);
    const maxTy = Math.min(map.h - 1, Math.ceil(vt.y1) + 2);

    const inViewTile = (tx: number, ty: number): boolean =>
      tx >= minTx && tx <= maxTx && ty >= minTy && ty <= maxTy && !!sim.explored[ty * mw + tx];

    // 1. Boss AoE Telegraphs (ground layer, below unit sprites)
    if (atlases.bossTelegraphs) {
      const sheet = atlases.bossTelegraphs;
      const explicit = p.telegraphs ?? [];
      const simList = (sim as unknown as { activeBossTelegraphs?: readonly RenderBossTelegraph[] }).activeBossTelegraphs ?? [];
      const allTelegraphs = explicit.length && simList.length ? [...explicit, ...simList] : explicit.length ? explicit : simList;
      for (const tg of allTelegraphs) {
        const step = Math.min(3, Math.max(0, Math.floor(tg.chargeRatio * 4)));
        const scale = Math.max(0.25, tg.radiusPx / 58);
        // T-016: prefer the 16 clean cropped telegraphs from public/boss-telegraphs/;
        // the placeholder atlas frame is only a fallback until that PNG has loaded.
        const clean = bossTelegraphArt.get(tg.bossId, tg.shape);
        if (clean) {
          this.telegraphPool.acquireTexture(
            clean.texture,
            tg.x,
            tg.y,
            {
              ...explicitTelegraphPlacement(tg.shape, clean.size, clean.anchor, tg.radiusPx, tg.angle ?? 0, tg.chargeRatio),
              add: true,
            },
          );
          continue;
        }
        if (tg.shape === 'ring') {
          this.telegraphPool.acquire(sheet, `${tg.bossId}/ring`, tg.x, tg.y, { scaleX: scale, scaleY: scale, alpha: 0.9 });
          this.telegraphPool.acquire(sheet, `ring/fill-${step}`, tg.x, tg.y, { scaleX: scale, scaleY: scale, alpha: 0.72 });
        } else if (tg.shape === 'cone') {
          this.telegraphPool.acquire(sheet, `${tg.bossId}/cone`, tg.x, tg.y, {
            scaleX: scale,
            scaleY: scale,
            rotation: tg.angle ?? 0,
            alpha: 0.85,
            anchorX: 0.08,
            anchorY: 0.5,
          });
        } else if (tg.shape === 'line') {
          this.telegraphPool.acquire(sheet, `${tg.bossId}/line`, tg.x, tg.y, {
            scaleX: Math.max(0.4, tg.radiusPx / 180),
            scaleY: 0.9,
            rotation: tg.angle ?? 0,
            alpha: 0.88,
            anchorX: 0.0,
            anchorY: 0.5,
          });
        } else if (tg.shape === 'glyph') {
          this.telegraphPool.acquire(sheet, `${tg.bossId}/glyph`, tg.x, tg.y, { scaleX: scale, scaleY: scale, alpha: 0.92 });
        }
      }
      // Subtle ambient ground glyph under active visible bosses when enraged or charging ability
      for (let i = 0; i < sim.count; i++) {
        if (sim.cb.hp[i] <= 0 || !sprites[i]?.visible) continue;
        const fam = sim.cb.family[i];
        const boss = fam ? bossSpriteDef(fam) : undefined;
        if (!boss) continue;
        const bid = boss.id as TelegraphBossId;
        if (bid === 'morvessa' || bid === 'gorrathul' || bid === 'vesperion' || bid === 'ashkarath') {
          bossTelegraphArt.preloadBoss(bid);
          if (sim.cb.cd[i] > 0 && sim.cb.cd[i] <= 6) {
            const step = Math.min(3, Math.max(0, Math.floor(((6 - sim.cb.cd[i]) / 6) * 4)));
            const cleanGlyph = bossTelegraphArt.get(bid, 'glyph');
            const cleanRing = bossTelegraphArt.get(bid, 'ring');
            if (cleanGlyph && cleanRing) {
              const bx = sprites[i]!.x;
              const by = sprites[i]!.y;
              const gScale = ((0.85 * 96) * (0.9 + step * 0.06)) / Math.max(cleanGlyph.size.w, cleanGlyph.size.h);
              this.telegraphPool.acquireTexture(cleanGlyph.texture, bx, by, {
                scaleX: gScale,
                scaleY: gScale * 0.72,
                alpha: 0.42 + step * 0.05,
                rotation: animate ? ((sim.tick % 240) * 0.004) : 0,
                anchorX: cleanGlyph.anchor.x,
                anchorY: cleanGlyph.anchor.y,
                add: true,
              });
              const rScale = ((0.72 * 128) * (0.9 + step * 0.06)) / Math.max(cleanRing.size.w, cleanRing.size.h);
              this.telegraphPool.acquireTexture(cleanRing.texture, bx, by, {
                scaleX: rScale,
                scaleY: rScale * 0.62,
                alpha: 0.32 + step * 0.04,
                rotation: animate ? -((sim.tick % 300) * 0.003) : 0,
                anchorX: cleanRing.anchor.x,
                anchorY: cleanRing.anchor.y,
                add: true,
              });
            } else {
              this.telegraphPool.acquire(sheet, `${bid}/glyph`, sprites[i]!.x, sprites[i]!.y, { scaleX: 0.85, scaleY: 0.65, alpha: 0.45 });
              this.telegraphPool.acquire(sheet, `ring/fill-${step}`, sprites[i]!.x, sprites[i]!.y, { scaleX: 0.72, scaleY: 0.48, alpha: 0.35 });
            }
          }
        }
      }
    }

    // 2. City Buildings & Animated Town Props
    if (sim.towns?.length) {
      const npcTimeSec = p.ambientTimeSec ?? sim.tick / 25;
      const npcAnimTick = animate ? Math.floor(npcTimeSec * 25) : 0;
      const nextStaticKey = `${minTx},${maxTx},${minTy},${maxTy}:${sim.fogVersion}:${this.townArt ? 1 : 0}:${atlases.cityBuildings ? 1 : 0}:${sim.towns.length}`;
      const rebuildStaticTown = nextStaticKey !== this.staticTownKey;
      if (rebuildStaticTown) {
        this.groundTilePool.beginFrame();
        this.cityPool.beginFrame();
        this.marketPool.beginFrame();
      }
      for (let ti = 0; ti < sim.towns.length; ti++) {
        const town = sim.towns[ti]!;
        const cityKey = resolveCityKey(town.def.name ?? '', biomeName);
        const faction = resolveCityFaction(cityKey);
        const townArt = this.townArt;
        const anchors = rebuildStaticTown && townArt
          ? townMarketAnchor(
              (town.def.npcs ?? []).map((npc) => ({ x: npc.x, y: npc.y })),
              town.centre as ReadonlyArray<readonly [number, number] | null | undefined>,
            )
          : null;
        // Look addendum 6: cobbled market plaza + painted market props around the town's
        // NPC square (only on explored, walkable, in-view tiles; no gameplay collision added).
        if (rebuildStaticTown && townArt && anchors) {
          const rx = 10.5;
          const ry = 7.5;
          const tx0 = Math.max(0, Math.floor(anchors.x - rx));
          const tx1 = Math.min(mw - 1, Math.ceil(anchors.x + rx));
          const ty0 = Math.max(0, Math.floor(anchors.y - ry));
          const ty1 = Math.min(map.h - 1, Math.ceil(anchors.y + ry));
          for (let ty = ty0; ty <= ty1; ty++) {
            for (let tx = tx0; tx <= tx1; tx++) {
              if (tx < minTx || tx > maxTx || ty < minTy || ty > maxTy) continue;
              const idx = ty * mw + tx;
              if (!sim.explored[idx]) continue;
              const kind = map.terrain[idx];
              if (kind === 2 || kind === 3) continue; // keep water and rock
              const d = ((tx + 0.5 - anchors.x) / rx) ** 2 + ((ty + 0.5 - anchors.y) / ry) ** 2;
              if (d > 1) continue;
              const edge = d > 0.72 ? Math.max(0, 1 - (d - 0.72) / 0.28) : 1;
              if (edge < 0.12) continue;
              const tex = townArt.tiles[plazaTileFor(tx, ty)];
              if (!tex) continue;
              const s = TILE / 512;
              this.groundTilePool.acquireTexture(tex, (tx + 0.5) * TILE, (ty + 0.5) * TILE, {
                scaleX: s,
                scaleY: s,
                anchorX: 0.5,
                anchorY: 0.5,
                alpha: 0.94 * edge,
              });
            }
          }
          for (const spot of MARKET_PROP_LAYOUT) {
            const frame = townArt.props[spot.key];
            if (!frame) continue;
            const wx = anchors.x + spot.dx;
            const wy = anchors.y + spot.dy;
            const tx = Math.floor(wx);
            const ty = Math.floor(wy);
            if (tx < minTx || tx > maxTx || ty < minTy || ty > maxTy) continue;
            if (!sim.explored[ty * mw + tx]) continue;
            const kind = map.terrain[ty * mw + tx];
            if (kind === 2 || kind === 3) continue;
            const place = cellPlacement(frame);
            this.marketPool.acquireTexture(frame.texture, wx * TILE, wy * TILE + TILE * 0.6, {
              scaleX: spot.scale,
              scaleY: spot.scale,
              anchorX: place.anchorX,
              anchorY: place.anchorY,
            });
          }
        }
        for (let role = 0; role < town.centre.length; role++) {
          const c = town.centre[role];
          if (!c) continue;
          const tx = Math.floor(c[0]);
          const ty = Math.floor(c[1]);
          if (!inViewTile(tx, ty)) continue;
          const bx = c[0] * TILE;
          const by = c[1] * TILE;

          if (rebuildStaticTown && atlases.cityBuildings) {
            const roleKey = CITY_ROLES[role % CITY_ROLES.length]!;
            this.cityPool.acquire(atlases.cityBuildings, `${cityKey}/${roleKey}`, bx, by + 18, {
              scaleX: CITY_BUILDING_SCALE,
              scaleY: CITY_BUILDING_SCALE,
              alpha: 0.96,
              anchorX: 0.5,
              anchorY: 0.9,
            });
          }

          if (atlases.envAnims) {
            const env = atlases.envAnims;
            this.envPool.acquire(env, `torch-flicker/${frame6}`, bx - 38, by + 20, { scaleX: 0.52, scaleY: 0.52 });
            this.envPool.acquire(env, `torch-flicker/${(frame6 + 3) % 6}`, bx + 38, by + 20, { scaleX: 0.52, scaleY: 0.52 });
            this.envPool.acquire(env, `banner/${faction}/${frame4}`, bx - 50, by + 10, { scaleX: 0.48, scaleY: 0.48 });
            if (role === 0) {
              this.envPool.acquire(env, `bonfire/${frame6}`, bx + 46, by + 18, { scaleX: 0.48, scaleY: 0.48 });
              this.envPool.acquire(env, `smoke-column/${frame6}`, bx + 10, by - 42, { scaleX: 0.55, scaleY: 0.55, alpha: 0.72 });
            } else if (role === 1) {
              this.envPool.acquire(env, `smoke-column/${(frame6 + 2) % 6}`, bx + 26, by - 34, { scaleX: 0.58, scaleY: 0.58, alpha: 0.76 });
            } else if (role === 2) {
              this.envPool.acquire(env, `cauldron/${frame6}`, bx + 42, by + 14, { scaleX: 0.5, scaleY: 0.5 });
            }
          }
        }

        // 3. Town NPCs: story routines (POI schedule + activity clips + talk bubbles) with the
        // legacy anchored/patrol fallback for ambient hub folk and any NPC without a routine.
        const folk = buildTownFolkEntries(town);
        const townKey = `${ti}:${town.def.name ?? ''}`;
        const plans = this.npcMotion.getTownPlans(
          townKey,
          folk.map((e) => e.descriptor),
          map,
        );
        const dayOffset = sim.dayOffset ?? 0;
        const visibleNpcs = folk
          .map((entry, idx) => {
            const sample = evaluateTownNpcRoutine(plans[idx]!, npcTimeSec, dayOffset, reducedMotion);
            return { entry, sample };
          })
          .filter(({ sample }) => inViewTile(Math.floor(sample.x), Math.floor(sample.y)))
          .sort((a, b) => a.sample.y - b.sample.y || a.entry.sourceIndex - b.entry.sourceIndex);

        for (const { entry, sample } of visibleNpcs) {
          const { npc, role, offset, sourceIndex: n } = entry;
          const groundX = sample.x * TILE;
          const groundY = sample.y * TILE;
          const drawY = groundY + sample.stepBobPx;
          // Phase 3: individual 16-dir paket12/paket13/15 NPC sheets (town + field NPCs) take
          // priority over the shared painted townsfolk/generic role sprites once decoded.
          const p12Actor = paket12ActorForNpcId(npc.id);
          const p12Atlas = p12Actor ? getLoadedPaket12Atlas(p12Actor.unit) : undefined;
          if (p12Atlas) {
            const clip =
              !sample.moving && (sample.anim === 'attack' || sample.anim === 'special')
                ? sample.anim
                : 'idle';
            this.p12Folk.draw(p12Atlas, groundX, drawY, npcTimeSec, sample.moving, sample.dir16, {
              zIndex: groundY + 4,
              clip,
            });
            if (sample.bubble) this.acquireBubble(sample.bubble, groundX, drawY - 64);
            continue;
          }
          // Look addendum 5: painted townsfolk sprites (public/art/sprites/townsfolk-npcs)
          // replace the grey placeholders as the primary town art; the older 32px atlas
          // and the unit-sprite folk pool remain only as fallbacks.
          if (townArt) {
            const label = `${npc.name ?? ''} ${'text' in npc ? (npc.text ?? '') : ''}`;
            const key = pickTownsfolk(role, label, n);
            const frame = townArt.npcs[key];
            if (frame) {
              const place = cellPlacement(frame);
              this.npcPool.acquireTexture(frame.texture, groundX, drawY + 4, {
                scaleX: TOWNSFOLK_NPC_SCALE * sample.facingX * sample.breathScaleX,
                scaleY: TOWNSFOLK_NPC_SCALE * sample.breathScaleY,
                anchorX: place.anchorX,
                anchorY: place.anchorY,
                zIndex: groundY + 4,
              });
              continue;
            }
          }
          // New painted townfolk sprites (public/townnpcs) come first; the old tinted unit
          // body sprites remain only as a fallback when the townfolk atlas has no frame.
          if (atlases.townnpcs) {
            const animFrame = animate ? ((npcAnimTick >> 2) + offset) % 4 : 0;
            const key = `${role === 'villager' ? `villager-${'abcdef'[n % 6]}` : role}/idle/${animFrame}`;
            if (atlases.townnpcs.textures[key]) {
              this.npcPool.acquire(atlases.townnpcs, key, groundX, drawY, {
                scaleX: LEGACY_TOWNNPC_SCALE * sample.facingX * sample.breathScaleX,
                scaleY: LEGACY_TOWNNPC_SCALE * sample.breathScaleY,
                anchorX: 0.5,
                anchorY: 0.88,
                zIndex: groundY,
              });
              continue;
            }
          }
          if (
            p.unitArt &&
            this.folk.draw(role, groundX, drawY, animate ? npcAnimTick + offset * 10 : 0, p.unitArt, n, {
              moving: sample.moving,
              dir16: sample.dir16,
              scaleXMult: sample.breathScaleX,
              scaleYMult: sample.breathScaleY,
              zIndex: groundY,
            })
          ) {
            continue;
          }
        }
        this.p12Folk.endFrame();
      }
      if (rebuildStaticTown) {
        this.groundTilePool.endFrame();
        this.cityPool.endFrame();
        this.marketPool.endFrame();
        const safeBounds = maxTx - minTx <= 64 && maxTy - minTy <= 64;
        setContainerCacheAsTexture(this.groundTilePool.container, safeBounds && this.groundTilePool.count >= 2);
        setContainerCacheAsTexture(this.cityPool.container, safeBounds && this.cityPool.count >= 2);
        setContainerCacheAsTexture(this.marketPool.container, safeBounds && this.marketPool.count >= 2);
        this.staticTownKey = nextStaticKey;
      }
    } else if (this.staticTownKey !== '') {
      this.resetStaticTownPools();
    }

    // 4. Shrines, Adventure Objects, Waypoints, Dungeons (props-wave2 & env-anims)
    if (atlases.propsWave2) {
      const props = atlases.propsWave2;
      for (let n = 0; n < sim.shrines.length; n++) {
        const shDef = sim.shrines[n]!;
        if (!inViewTile(shDef.x, shDef.y)) continue;
        const ready = sim.shrineCd[n] === 0;
        const sKey = shDef.kind === 'healing' ? 'shrines/healing' : shDef.kind === 'mana' ? 'shrines/mana' : 'shrines/war';
        this.propPool.acquire(props, sKey, (shDef.x + 0.5) * TILE, (shDef.y + 0.65) * TILE, {
          scaleX: 0.64,
          scaleY: 0.64,
          alpha: ready ? 1 : 0.62,
          tint: ready ? 0xffffff : 0x9e9a94,
        });
      }

      if (p.adventureObjects?.length) {
        for (const obj of p.adventureObjects) {
          if (!inViewTile(obj.x, obj.y)) continue;
          const px = (obj.x + 0.5) * TILE;
          const py = (obj.y + 0.6) * TILE;
          if (obj.kind === 'magic_well' || obj.kind === 'fountain_of_youth') {
            this.propPool.acquire(props, 'props/well', px, py, { scaleX: 0.65, scaleY: 0.65, tint: obj.visited ? 0xa8a49c : 0xffffff });
          } else if (obj.kind === 'creature_bank') {
            this.propPool.acquire(props, obj.visited ? 'chests/rare-open' : 'props/cave-mouth', px, py, { scaleX: 0.68, scaleY: 0.68 });
            if (atlases.envAnims) {
              this.envPool.acquire(atlases.envAnims, getBonfireFrame(sim.tick, 1, animate), px - 22, py + 12, { scaleX: 0.5, scaleY: 0.5 });
              this.envPool.acquire(atlases.envAnims, getCauldronFrame(sim.tick, 2, animate), px + 22, py + 10, { scaleX: 0.48, scaleY: 0.48 });
              this.envPool.acquire(atlases.envAnims, getSmokeColumnFrame(sim.tick, 0, animate), px - 22, py - 18, { scaleX: 0.5, scaleY: 0.5, alpha: 0.7 });
            }
          } else {
            this.propPool.acquire(props, obj.visited ? 'chests/common-open' : 'chests/common-closed', px, py, { scaleX: 0.68, scaleY: 0.68 });
            if (atlases.envAnims && obj.kind === 'watermill') {
              this.envPool.acquire(atlases.envAnims, getWaterWheelFrame(sim.tick, 0, animate), px + 14, py - 4, { scaleX: 0.56, scaleY: 0.56 });
            }
          }
        }
      }

      if (p.waypoints?.length) {
        for (const wp of p.waypoints) {
          if (!inViewTile(Math.floor(wp.x), Math.floor(wp.y))) continue;
          this.propPool.acquire(props, 'lights/waystone', (wp.x + 0.5) * TILE, (wp.y + 0.65) * TILE, {
            scaleX: 0.66,
            scaleY: 0.66,
          });
          if (atlases.envAnims) {
            this.envPool.acquire(atlases.envAnims, getTorchFlickerFrame(sim.tick, Math.floor(wp.x), animate), (wp.x + 0.5) * TILE, (wp.y + 0.2) * TILE, {
              scaleX: 0.45,
              scaleY: 0.45,
            });
          }
        }
      }
    }

    // 4b. Subterranean & Dungeon wall torches / ritual cauldrons
    if (atlases.envAnims && isDungeonBiome(biomeName)) {
      for (const obj of map.objects) {
        if (obj.destroyed || !inViewTile(obj.x, obj.y)) continue;
        const ox = (obj.x + 0.5) * TILE;
        const oy = (obj.y + 0.5) * TILE;
        if (obj.kind === PropKind.Sarcophagus) {
          this.envPool.acquire(atlases.envAnims, getTorchFlickerFrame(sim.tick, obj.x, animate), ox - 20, oy - 12, { scaleX: 0.48, scaleY: 0.48 });
          this.envPool.acquire(atlases.envAnims, getTorchFlickerFrame(sim.tick, obj.x + 3, animate), ox + 20, oy - 12, { scaleX: 0.48, scaleY: 0.48 });
        } else if (obj.kind === PropKind.Urn && (obj.x + obj.y) % 3 === 0) {
          this.envPool.acquire(atlases.envAnims, getCauldronFrame(sim.tick, obj.y, animate), ox, oy - 4, { scaleX: 0.45, scaleY: 0.45 });
        }
      }
    }

    // 5. Projectiles & Trails (projectiles atlas)
    if (atlases.projectiles && quality > 0) {
      const sheet = atlases.projectiles;
      const cb = sim.cb;
      const k = TILE / FP;
      for (let pIdx = 0; pIdx < cb.pAlive.length; pIdx++) {
        if (!cb.pAlive[pIdx]) continue;
        const tx = Math.floor(cb.pX[pIdx] / FP);
        const ty = Math.floor(cb.pY[pIdx] / FP);
        if (!inViewTile(tx, ty)) continue;
        const sid = cb.pS[pIdx] - 1;
        if (sid >= 24 && sid <= 31) continue; // aura/field visuals use vector overlay

        const wx = cb.pX[pIdx] * k;
        const wy = cb.pY[pIdx] * k - 14;
        const tgt = cb.pT[pIdx];
        const dx = tgt >= 0 && tgt < sim.count ? sim.x[tgt] - cb.pX[pIdx] : 1;
        const dy = tgt >= 0 && tgt < sim.count ? sim.y[tgt] - cb.pY[pIdx] : 0;
        const angle = Math.atan2(dy, dx);
        const el = cb.pEl[pIdx];

        let projKey = 'arrow/0';
        let trailKey = 'arrow/trail-0';
        if (el === 1) {
          projKey = `fireball/${frame2}`;
          trailKey = `fireball/trail-${frame2}`;
        } else if (el === 2 || el === 3) {
          projKey = `frost-shard/${frame2}`;
          trailKey = `frost-shard/trail-${frame2}`;
        } else if (el === 5) {
          projKey = `shadow-orb/${frame2}`;
          trailKey = `shadow-orb/trail-${frame2}`;
        } else if (el === 4) {
          projKey = `thrown-axe/${frame4}`;
          trailKey = 'thrown-axe/trail-0';
        } else if (cb.pS[pIdx] > 0) {
          projKey = 'bolt/0';
          trailKey = 'bolt/trail-0';
        }

        const backX = wx - Math.cos(angle) * 10;
        const backY = wy - Math.sin(angle) * 10;
        this.projPool.acquire(sheet, trailKey, backX, backY, { rotation: angle, scaleX: 0.72, scaleY: 0.72, alpha: 0.78 });
        this.projPool.acquire(sheet, projKey, wx, wy, { rotation: angle, scaleX: 0.8, scaleY: 0.8 });
      }
    }

    // 6. Status Icons over units (spellicons status/*)
    if (atlases.spellicons && quality > 0) {
      const sheet = atlases.spellicons;
      const cb = sim.cb;
      for (let i = 0; i < sim.count; i++) {
        const s = sprites[i];
        if (!s || !s.visible || cb.hp[i] <= 0) continue;
        const mask = cb.stMask[i];
        if (!mask) continue;
        const y = s.y - (isAnimSprite(s) ? s.headOffsetY : (s instanceof UnitSprite ? 52 : 36) * s.scale.y) - 12;
        let drawn = 0;
        for (const [bit, key] of STATUS_FRAME_KEYS) {
          if (!(mask & (1 << bit))) continue;
          this.statusPool.acquire(sheet, key, s.x - 10 + drawn * 11, y, { scaleX: 0.23, scaleY: 0.23, anchorX: 0.5, anchorY: 0.5 });
          drawn++;
          if (drawn >= 4) break;
        }
      }
    }

    this.endAll();
  }

  invalidateStaticCaches(): void {
    this.staticTownKey = '';
    invalidateCachedContainer(this.groundTilePool.container);
    invalidateCachedContainer(this.cityPool.container);
    invalidateCachedContainer(this.marketPool.container);
  }

  private resetStaticTownPools(): void {
    this.staticTownKey = '';
    this.groundTilePool.beginFrame();
    this.cityPool.beginFrame();
    this.marketPool.beginFrame();
    this.groundTilePool.endFrame();
    this.cityPool.endFrame();
    this.marketPool.endFrame();
    setContainerCacheAsTexture(this.groundTilePool.container, false);
    setContainerCacheAsTexture(this.cityPool.container, false);
    setContainerCacheAsTexture(this.marketPool.container, false);
  }

  private endAll(): void {
    this.telegraphPool.endFrame();
    this.propPool.endFrame();
    this.envPool.endFrame();
    this.npcPool.endFrame();
    this.folk.endFrame();
    this.endBubbles();
    this.projPool.endFrame();
    this.statusPool.endFrame();
  }

  destroy(): void {
    setContainerCacheAsTexture(this.groundTilePool.container, false);
    setContainerCacheAsTexture(this.cityPool.container, false);
    setContainerCacheAsTexture(this.marketPool.container, false);
    this.groundLayer.destroy({ children: true });
    this.overlayLayer.destroy({ children: true });
  }
}
