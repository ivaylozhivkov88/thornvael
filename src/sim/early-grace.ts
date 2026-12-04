import type { Sim } from './sim';
import { DEFS, M, MODN } from './combat';

/**
 * Act I opening grace, the way the genre classics ease you in: the first zones have trash that dies in a couple of
 * blows, and the ramp climbs back to the full bestiary by the middle of the act.
 *
 * This is authored as a per-zone factor rather than per-kind numbers, so the same wolf feels weak outside
 * Thornwick and dangerous later without duplicating every monster definition.
 */
export interface GraceFactor {
  /** Multiplier for monster maximum health. */
  hp: number;
  /** Multiplier for the monster damage roll. */
  dmg: number;
}

/** Act I zone order (town excluded), with the ramp back to full strength. */
const GRACE_RAMP: readonly GraceFactor[] = [
  { hp: 0.65, dmg: 0.75 }, // m01-outskirts — the road out of town
  { hp: 0.65, dmg: 0.75 }, // m01-willows
  { hp: 0.8, dmg: 0.88 }, // m01-ford
  { hp: 0.9, dmg: 0.95 }, // m01-granary
];

/** Factor for the zone at `index` (0-based, town excluded). Zones past the ramp fight at full strength. */
export function graceForZoneIndex(index: number): GraceFactor {
  return GRACE_RAMP[index] ?? { hp: 1, dmg: 1 };
}

export interface ZoneBox {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Zones that take part in the ramp: everything but the town, in document order. */
export function graceZones(zones: readonly ZoneBox[]): ZoneBox[] {
  return zones.filter((z) => (z.id ?? '') !== 'town');
}

/** True when the tile lies in the box. Boxes are half-open, like the map's own zone lookups. */
export function inZone(z: ZoneBox, x: number, y: number): boolean {
  return x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h;
}

const FP = 256;

/**
 * Soften Act I's opening zones. Returns how many monsters were adjusted. Only team 1 (monsters) is touched,
 * and only on Act I; later acts keep their full bestiary from the first step.
 *
 * Call after every unit (including procedural respawns) is on the map and before directors snapshot HP.
 */
export function applyEarlyGrace(sim: Sim, zones: readonly ZoneBox[], act = 1): number {
  if (act !== 1 || zones.length === 0) return 0;
  const ramp = graceZones(zones);
  if (ramp.length === 0) return 0;
  const cb = sim.cb;
  let adjusted = 0;
  for (let i = 0; i < sim.count; i++) {
    if (sim.team[i] === 0 || cb.hpMax[i] <= 0) continue;
    const x = sim.x[i] / FP;
    const y = sim.y[i] / FP;
    let index = -1;
    for (let z = 0; z < ramp.length; z++) {
      if (inZone(ramp[z], x, y)) {
        index = z;
        break;
      }
    }
    if (index < 0) continue;
    const f = graceForZoneIndex(index);
    if (f.hp === 1 && f.dmg === 1) continue;
    cb.hpMax[i] = Math.max(1, Math.round(cb.hpMax[i] * f.hp));
    cb.hp[i] = cb.hpMax[i];
    const mo = i * MODN;
    // The damage roll is `DEFS[kind].min/max + mod`; scaling the effective roll keeps every later mechanic
    // (elites, auras, champions, bosses) building on the softened base instead of overriding it.
    cb.mod[mo + M.Min] = Math.round((DEFS[cb.kind[i]].min + cb.mod[mo + M.Min]) * f.dmg) - DEFS[cb.kind[i]].min;
    cb.mod[mo + M.Max] = Math.round((DEFS[cb.kind[i]].max + cb.mod[mo + M.Max]) * f.dmg) - DEFS[cb.kind[i]].max;
    adjusted++;
  }
  return adjusted;
}
