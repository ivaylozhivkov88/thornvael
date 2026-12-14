/**
 * Reddit palette probe (step 3b): per-sprite world tint.
 *
 * Replaces the old global CSS filter on `#game` with a Pixi tint applied only
 * to world sprites: the hero (by class), party mercenaries (ally tint) and
 * enemies (by faction, reusing `enemyTint`). HUD, portrait, minimap, buttons,
 * icons, compass and text are never touched: nothing here writes DOM or CSS.
 *
 * Off (or when the probe is not requested) every lookup returns `null` and
 * callers leave the sprite exactly as the shipped code set it up.
 */
import { enemyFactionOf, enemyTint, multiplyTint } from './enemy-palette';
import { partyMercIds } from './party';
import type { Sim } from './sim/sim';

/** Hero class ids as stored in `HeroState.cls` / `Kind`: 0 warrior, 1 mage, 2 archer, 3 necromancer. */
export const HERO_CLASS_TINTS: readonly number[] = Object.freeze([
  0xffc9a0, // warrior: warm bronze
  0xb8c8ff, // mage: arcane blue
  0xb8f0b0, // archer: forest green
  0xd8b8f0, // necromancer: violet
]);

/** Party mercenaries (team 0, non-hero): one ally tint so they read apart from the hero and the enemy. */
export const MERC_TINT = 0x9fe6d0;

export type WorldRole = 'hero' | 'merc' | 'enemy' | 'none';

export interface WorldTintLookup {
  readonly role: WorldRole;
  /** Hero / merc class id (0..3); ignored for enemies. */
  readonly cls?: number;
  /** Authored family or atlas unit id for enemies. */
  readonly unitId?: string;
}

/**
 * Pure tint decision. Returns a 0xRRGGBB multiply tint, or `null` for
 * "leave untouched" (probe off, unknown role, or unknown enemy faction).
 */
export function worldTintFor(lookup: WorldTintLookup, probeEnabled = false): number | null {
  if (!probeEnabled) return null;
  switch (lookup.role) {
    case 'hero': {
      const idx = Number.isFinite(lookup.cls) ? Math.max(0, Math.min(HERO_CLASS_TINTS.length - 1, Math.floor(lookup.cls!))) : 0;
      return HERO_CLASS_TINTS[idx] ?? HERO_CLASS_TINTS[0]!;
    }
    case 'merc':
      return MERC_TINT;
    case 'enemy': {
      if (!lookup.unitId) return null;
      if (enemyFactionOf(lookup.unitId) === 'unknown') return null;
      const tint = enemyTint(lookup.unitId, true).tint;
      return tint === 0xffffff ? null : tint;
    }
    default:
      return null;
  }
}

/** Applies a probe tint to a list of Pixi-tintable layers and returns their new tints (new array; input untouched). */
export function tintedLayers(baseTints: readonly number[], tint: number | null): number[] {
  if (tint === null) return [...baseTints];
  return baseTints.map((t) => multiplyTint(t, tint));
}

export interface WorldTintApplied {
  readonly slot: number;
  readonly role: WorldRole;
  readonly unitId: string;
  readonly tint: number;
}

/**
 * Per-frame tracker used by the renderer behind the probe flag. Resolves which
 * visible slots are the hero / party mercenaries / enemies and remembers what
 * tint was applied last frame (diagnostics for `window.__redditProbe`).
 */
export class ProbeWorldTint {
  private mercs = new Set<number>();
  private ready = false;
  private applied = new Map<number, WorldTintApplied>();

  constructor(probeEnabled: boolean) {
    if (!probeEnabled) throw new Error('ProbeWorldTint must only be created with the probe on');
    activeWorldTint = this;
  }

  dispose(): void {
    this.applied.clear();
    this.ready = false;
    if (activeWorldTint === this) activeWorldTint = null;
  }

  begin(sim: Sim): void {
    this.mercs = new Set(partyMercIds(sim, false));
    this.ready = true;
    this.applied.clear();
  }

  private ensureMercs(sim: Sim): void {
    if (this.ready) return;
    this.mercs = new Set(partyMercIds(sim, false));
    this.ready = true;
  }

  /** Classify slot `i` as hero / merc / enemy / none. Team-0 non-party bodies are never tinted. */
  lookup(sim: Sim, i: number, isHero: boolean, unitId?: string): WorldTintLookup {
    this.ensureMercs(sim);
    if (isHero) return { role: 'hero', cls: sim.hero?.cls ?? sim.cb.kind[i] };
    if (this.mercs.has(i)) return { role: 'merc', cls: sim.cb.kind[i] };
    if (sim.team[i] !== 0) {
      const id = (sim.cb.family[i] || unitId || '').trim();
      return { role: 'enemy', unitId: id };
    }
    return { role: 'none' };
  }

  /** Tint to multiply into slot `i`'s sprite, or null when untouched. */
  tintFor(sim: Sim, i: number, isHero: boolean, unitId?: string): number | null {
    const lookup = this.lookup(sim, i, isHero, unitId);
    const tint = worldTintFor(lookup, true);
    if (tint !== null) {
      this.applied.set(i, { slot: i, role: lookup.role, unitId: lookup.unitId ?? (lookup.role === 'hero' ? 'hero' : 'merc'), tint });
    }
    return tint;
  }

  /** Records an application on a non-layer sprite (fallback `Sprite` path). */
  noteApplied(sim: Sim, i: number, isHero: boolean, unitId: string | undefined, tint: number): void {
    const lookup = this.lookup(sim, i, isHero, unitId);
    this.applied.set(i, { slot: i, role: lookup.role, unitId: lookup.unitId ?? lookup.role, tint });
  }

  snapshot(): WorldTintApplied[] {
    return [...this.applied.values()].sort((a, b) => a.slot - b.slot);
  }

  get count(): number {
    return this.applied.size;
  }
}

let activeWorldTint: ProbeWorldTint | null = null;

/** Factory used by the renderer hook. Returns null when the probe is off (exact old path). */
export function createProbeWorldTint(probeEnabled: boolean): ProbeWorldTint | null {
  if (!probeEnabled) return null;
  return new ProbeWorldTint(true);
}

/** Last-frame applied tints for `window.__redditProbe`; null when the probe is off. */
export function worldTintDiagnostics(): WorldTintApplied[] | null {
  return activeWorldTint ? activeWorldTint.snapshot() : null;
}
