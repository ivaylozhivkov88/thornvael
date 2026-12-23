/** Town people drawn with our own unit sprites (standing, facing the viewer), dressed by role. */
import { Container } from 'pixi.js';
import { UnitSprite, type UnitAtlas } from '../sprites/units';
import { TOWN_FOLK_ROLE_SCALES } from './scale-constants';

export type TownRole = 'smith' | 'innkeeper' | 'mage' | 'priest' | 'guard' | 'villager';

interface TownLook {
  art: string;
  /** Tints of the cloth, metal and accent layers. */
  tints: readonly [number, number, number];
  scale: number;
}

export const TOWN_LOOKS: Record<TownRole, TownLook> = {
  smith: { art: 'hero', tints: [0x7a4a28, 0x6b6f75, 0xd9772b], scale: TOWN_FOLK_ROLE_SCALES.smith },
  innkeeper: { art: 'archer', tints: [0x8c2f2f, 0xa8885c, 0xe0b45a], scale: TOWN_FOLK_ROLE_SCALES.innkeeper },
  mage: { art: 'mage', tints: [0x4338ca, 0x9aa4c8, 0x67e8f9], scale: TOWN_FOLK_ROLE_SCALES.mage },
  priest: { art: 'mage', tints: [0xe5dcc0, 0xd8d2bc, 0xf2c14e], scale: TOWN_FOLK_ROLE_SCALES.priest },
  guard: { art: 'warrior', tints: [0x1e40af, 0xa9afb9, 0xf59e0b], scale: TOWN_FOLK_ROLE_SCALES.guard },
  villager: { art: 'archer', tints: [0x5f6b3c, 0x8a7458, 0xb89a6a], scale: TOWN_FOLK_ROLE_SCALES.villager },
};

/** Cloth, metal and accent colours so that neighbouring villagers do not look like copies. */
const VILLAGER_VARIANTS: ReadonlyArray<{ tints: readonly [number, number, number]; scale: number }> = [
  { tints: [0x5f6b3c, 0x8a7458, 0xb89a6a], scale: 1.08 },
  { tints: [0x8a4b32, 0x6e6258, 0xd7c08a], scale: 1.12 },
  { tints: [0x3f5a78, 0x9a8f80, 0xc9a27a], scale: 1.02 },
  { tints: [0x6d4a6e, 0x7d6a52, 0xa9b87a], scale: 1.1 },
  { tints: [0xa88a5a, 0x55483c, 0x7a9a9a], scale: 0.98 },
];

/** Sim direction shown as sheet direction 00 (towards the viewer). */
const FACING_VIEWER = 4;

export interface TownFolkDrawOpts {
  moving?: boolean;
  dir16?: number;
  scaleXMult?: number;
  scaleYMult?: number;
  zIndex?: number;
}

export class TownFolkPool {
  readonly container = new Container();
  private pool: UnitSprite[] = [];
  private used = 0;

  constructor() {
    this.container.eventMode = 'none';
    this.container.sortableChildren = true;
  }

  beginFrame(): void {
    this.used = 0;
  }

  /** False when the atlas is not loaded, so the caller can draw something else. */
  draw(
    role: string,
    x: number,
    y: number,
    tick: number,
    atlasOf: (art: string) => UnitAtlas | undefined,
    variant = 0,
    opts?: TownFolkDrawOpts,
  ): boolean {
    const base = TOWN_LOOKS[role as TownRole] ?? TOWN_LOOKS.villager;
    const look = base === TOWN_LOOKS.villager ? { ...base, ...VILLAGER_VARIANTS[variant % VILLAGER_VARIANTS.length]! } : base;
    const atlas = atlasOf(look.art);
    if (!atlas) return false;
    let s = this.pool[this.used];
    if (!s || s.atlas !== atlas) {
      s?.destroy({ children: true });
      s = new UnitSprite(atlas);
      this.pool[this.used] = s;
      this.container.addChildAt(s, Math.min(this.used, this.container.children.length));
    }
    this.used++;
    const dir = opts?.dir16 ?? FACING_VIEWER;
    const moving = opts?.moving ?? false;
    s.update(tick, moving, dir, 0, 0, 1, false);
    look.tints.forEach((tint, i) => {
      s.layers[i + 1]!.tint = tint;
    });
    s.position.set(x, y);
    s.scale.set(look.scale * (opts?.scaleXMult ?? 1), look.scale * (opts?.scaleYMult ?? 1));
    s.zIndex = opts?.zIndex ?? y;
    s.visible = true;
    atlas.gpuUploaded = true;
    return true;
  }

  endFrame(): void {
    for (let i = this.used; i < this.pool.length; i++) this.pool[i]!.visible = false;
  }
}
