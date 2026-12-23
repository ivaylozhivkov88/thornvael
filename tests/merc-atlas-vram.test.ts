import { afterEach, describe, expect, it, vi } from 'vitest';
import { Container, Graphics, Sprite, Texture, TextureSource } from 'pixi.js';
import { Renderer } from '../src/render';
import { LruVramManager } from '../src/render/vram-manager';
import { FxEngine } from '../src/fx';
import { CombatFeelSystem } from '../src/feel';
import { CombatAnimation } from '../src/sprites/combat-animation';
import { checkSheet, frameName, type UnitSheet } from '../src/sprites/contract';
import { UnitAtlas, UnitSprite, type UnitArt } from '../src/sprites/units';
import { Kind } from '../src/sim/combat';
import { Sim } from '../src/sim/sim';

function makeUnitAtlas(unit: UnitArt): UnitAtlas {
  const counts: Record<string, number> = { stand: 4, walk: 8, attack: 4, cast: 4, hurt: 2, die: 4 };
  const sheet: UnitSheet = {
    frames: {},
    meta: {
      image: `${unit}.png`,
      size: { w: 1024, h: 1024 },
      thornvael: { contract: 1, unit, directions: 16, cell: [48, 48], anims: counts, mask: `${unit}-mask.png` },
    },
  };
  let k = 0;
  for (const [clip, n] of Object.entries(counts)) {
    for (let d = 0; d < 16; d++) {
      for (let f = 0; f < n; f++, k++) {
        sheet.frames[frameName(unit, clip, d, f)] = {
          frame: { x: (k % 21) * 48, y: Math.floor(k / 21) * 48, w: 48, h: 48 },
        };
      }
    }
  }
  expect(checkSheet(sheet)).toEqual([]);
  const texture = new Texture({ source: new TextureSource({ width: 2048, height: 2048 }) });
  return Reflect.construct(UnitAtlas, [unit, texture, sheet]) as UnitAtlas;
}

function makeTestRenderer(mapW = 16, mapH = 16, vramBudgetBytes = 64 * 1024 * 1024) {
  const map = {
    w: mapW,
    h: mapH,
    terrain: new Uint8Array(mapW * mapH),
    height: new Uint8Array(mapW * mapH),
    blocked: new Uint8Array(mapW * mapH),
    objects: [],
    light: new Uint8Array(mapW * mapH),
  };
  const world = new Container();
  const vram = new LruVramManager(vramBudgetBytes);
  const heroAtlas = makeUnitAtlas('hero-warrior-mixamo');
  const renderer = Object.assign(Object.create(Renderer.prototype), {
    map,
    world,
    rings: new Graphics(),
    shots: new Graphics(),
    overlay: new Graphics(),
    sprites: [] as Sprite[],
    baseTint: [] as number[],
    wasAlive: [] as boolean[],
    bursts: [],
    quality: 0,
    fogTick: 0,
    zoom: 1,
    camX: 0,
    camY: 0,
    heroArtId: 'hero-warrior-mixamo' as UnitArt,
    loadedAtlases: [heroAtlas],
    atlasByArt: new Map<string, UnitAtlas>([['hero-warrior-mixamo', heroAtlas]]),
    coreAtlasPromises: new Map(),
    failedCoreAtlases: new Set(),
    extendedAtlases: new Map(),
    extendedAtlasPromises: new Map(),
    failedExtendedAtlases: new Set(),
    activeExtendedArt: new Set(),
    enemyAnimAtlases: new Map(),
    enemyAnimPromises: new Map(),
    failedEnemyAnim: new Set(),
    bossAnimAtlases: new Map(),
    bossAnimPromises: new Map(),
    failedBossAnim: new Set(),
    pendingVramKeys: new Set<string>(),
    preloadPins: [] as string[],
    holdPreloadPins: false,
    backgroundLoadActive: false,
    baselineArtOnly: false,
    artStress: false,
    fallbackUnitTex: Texture.WHITE,
    _vram: vram,
    app: { render: vi.fn(), screen: { width: 512, height: 512 }, renderer: { resolution: 1 } },
    pose: { clip: 'stand', frame: 0, age: 0, finished: false, unresolved: false },
    vfx: null,
    rumbleVec: [0, 0],
    shakeVec: { x: 0, y: 0, trauma: 0 },
    camOffset: { x: 0, y: 0 },
    fxEngine: new FxEngine(),
    feel: new CombatFeelSystem(mapW, mapH),
    updateFog: () => undefined,
    updateLight: () => undefined,
    runFx: () => undefined,
    updateChunks: () => undefined,
    spellVfxLayer: { update: () => undefined, clear: () => undefined },
  }) as unknown as Renderer;

  // Saturate pinned VRAM budget (simulating pinned chunks + extraAtlases + hero atlas)
  vram.register({ key: 'extra:pinned-pool', bytes: vramBudgetBytes, pinned: true, onEvict: () => {} });
  return { renderer, map, vram, world };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Hired mercenary atlas VRAM protection & upgrade', () => {
  it('resolves real core atlases for all Tavern mercenary kinds (Warrior, Archer, Mage, Golem)', () => {
    const { renderer, map } = makeTestRenderer();
    const rPriv = renderer as unknown as { resolveCoreArtId(sim: Sim, i: number): UnitArt | undefined };
    const sim = new Sim(map, 1, [0, 0, 0, 0, 0], {
      kinds: [Kind.Hero, Kind.Warrior, Kind.Archer, Kind.Mage, Kind.Golem],
      combat: true,
    });
    expect(rPriv.resolveCoreArtId(sim, 1)).toBe('warrior');
    expect(rPriv.resolveCoreArtId(sim, 2)).toBe('archer');
    expect(rPriv.resolveCoreArtId(sim, 3)).toBe('mage');
    expect(rPriv.resolveCoreArtId(sim, 4)).toBe('golem');
  });

  it('does not self-evict a newly loaded mercenary atlas under tight VRAM before draw() upgrades from fallbackUnitTex', async () => {
    const { renderer, map, vram, world } = makeTestRenderer();
    const sim = new Sim(map, 1, [0, 0], { kinds: [Kind.Hero, Kind.Warrior], combat: true });
    sim.place(0, 8, 8);
    sim.place(1, 9, 8);
    sim.explored.fill(1);
    sim.visible.fill(1);
    sim.hidden[1] = 1; // dormant tavern mercenary before hire

    const rAny = renderer as unknown as {
      sprites: (Sprite | UnitSprite)[];
      baseTint: number[];
      animation: CombatAnimation;
      atlasByArt: Map<string, UnitAtlas>;
      loadCoreAtlas(id: UnitArt): Promise<UnitAtlas | null>;
    };
    rAny.animation = new CombatAnimation(sim);
    const heroSprite = new UnitSprite(rAny.atlasByArt.get('hero-warrior-mixamo')!);
    const fallbackSprite = new Sprite(Texture.WHITE);
    world.addChild(heroSprite, fallbackSprite);
    rAny.sprites = [heroSprite, fallbackSprite];
    rAny.baseTint = [0xffffff, 0x7ab8ff];

    const warriorAtlas = makeUnitAtlas('warrior');
    const loadSpy = vi.spyOn(UnitAtlas, 'load').mockResolvedValue(warriorAtlas);

    // Simulate hiring the mercenary (unhide) and drawing frames under saturated pinned VRAM.
    sim.hidden[1] = 0;
    const view = { selected: new Set<number>(), hover: null, aim: null, box: null, ping: null };
    renderer.draw(sim, new Int32Array(sim.x), new Int32Array(sim.y), 1, view);

    // draw() triggered loadCoreAtlas('warrior') once; await the async load.
    await vi.waitFor(() => expect(loadSpy).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));

    // Must NOT have self-evicted inside vram.register() before the next draw() upgrades sprites[1].
    expect(rAny.atlasByArt.has('warrior')).toBe(true);
    expect(vram.has('core:warrior')).toBe(true);

    // Next draw() upgrades sprites[1] from fallback Sprite to UnitSprite('warrior') without re-fetching.
    renderer.draw(sim, new Int32Array(sim.x), new Int32Array(sim.y), 1, view);
    expect(rAny.sprites[1]).toBeInstanceOf(UnitSprite);
    expect((rAny.sprites[1] as UnitSprite).atlas.unit).toBe('warrior');
    expect(loadSpy).toHaveBeenCalledTimes(1);

    // Subsequent draw + explicit budget eviction must keep the hired mercenary's atlas alive.
    renderer.draw(sim, new Int32Array(sim.x), new Int32Array(sim.y), 1, view);
    expect(rAny.atlasByArt.has('warrior')).toBe(true);
    expect(vram.has('core:warrior')).toBe(true);
    expect(rAny.sprites[1]).toBeInstanceOf(UnitSprite);
  });

  it('keeps a preloaded tavern mercenary atlas through releasePreloadPins so the hire upgrades with no fallback frame', async () => {
    const { renderer, map, vram, world } = makeTestRenderer();
    const sim = new Sim(map, 1, [0, 0], { kinds: [Kind.Hero, Kind.Warrior], combat: true });
    sim.place(0, 8, 8);
    sim.place(1, 9, 8);
    sim.explored.fill(1);
    sim.visible.fill(1);
    sim.hidden[1] = 1; // Greywood Timber-Feller waiting in the tavern offer list

    const rAny = renderer as unknown as {
      sprites: (Sprite | UnitSprite)[];
      baseTint: number[];
      animation: CombatAnimation;
      atlasByArt: Map<string, UnitAtlas>;
      pendingVramKeys: Set<string>;
      preloadPins: string[];
      holdPreloadPins: boolean;
      lastSim?: Sim;
      loadCoreAtlas(id: UnitArt): Promise<UnitAtlas | null>;
      releasePreloadPins(): void;
    };
    rAny.animation = new CombatAnimation(sim);
    rAny.lastSim = sim;
    const heroSprite = new UnitSprite(rAny.atlasByArt.get('hero-warrior-mixamo')!);
    const fallbackSprite = new Sprite(Texture.WHITE);
    world.addChild(heroSprite, fallbackSprite);
    rAny.sprites = [heroSprite, fallbackSprite];
    rAny.baseTint = [0xffffff, 0x7ab8ff];
    rAny.preloadPins = [];
    rAny.holdPreloadPins = true;

    const warriorAtlas = makeUnitAtlas('warrior');
    const loadSpy = vi.spyOn(UnitAtlas, 'load').mockResolvedValue(warriorAtlas);
    await rAny.loadCoreAtlas('warrior');
    rAny.holdPreloadPins = false;
    rAny.pendingVramKeys.clear(); // cleared at the end of the following draw, long before pins release
    expect(rAny.atlasByArt.has('warrior')).toBe(true);
    expect(rAny.preloadPins).toContain('core:warrior');

    // Loading-screen pins are released 6 s later while the mercenary is still hidden.
    rAny.releasePreloadPins();
    expect(rAny.atlasByArt.has('warrior')).toBe(true);
    expect(vram.has('core:warrior')).toBe(true);

    // Hiring unhides the unit: the very first draw upgrades it with no reload and no fallback.
    sim.hidden[1] = 0;
    const view = { selected: new Set<number>(), hover: null, aim: null, box: null, ping: null };
    renderer.draw(sim, new Int32Array(sim.x), new Int32Array(sim.y), 1, view);
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(rAny.sprites[1]).toBeInstanceOf(UnitSprite);
    expect((rAny.sprites[1] as UnitSprite).atlas.unit).toBe('warrior');
  });
});
