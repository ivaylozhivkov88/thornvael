import type { UnitDef } from './mapdoc';

/**
 * What a zone asks the player to do before it counts as cleared.
 *
 * Owner decision (2026-12-06): clearing a zone is never „kill everything“. Each campaign zone carries
 * one authored objective, the way classic ARPGs mix fetch quests, elite drops, named Super-Unique
 * hunts and act bosses. Random champions, elites and scattered ambience are loot, never a clear
 * condition.
 */
export type ZoneObjectiveKind = 'fetch' | 'take' | 'su' | 'boss';

export interface ZoneObjective {
  kind: ZoneObjectiveKind;
  /** Tracker line shown instead of „clear the zone“. */
  label: string;
  /** Quest item carried by the hero once the objective is done (`fetch` / `take`). Id or catalog name. */
  item?: number | string;
  /** Where the quest item lies for a `fetch` objective (spawn tile). */
  x?: number;
  y?: number;
  /** World unit index the objective needs dead (`take` / `su` / `boss`). */
  unit?: number;
  /** Super-Unique id, for authoring checks and the telemetry line. */
  su?: string;
}

/** Live facts a clear check needs about one zone objective. */
export interface ZoneObjectiveState {
  kind: ZoneObjectiveKind;
  /** Whether the marked unit (`take`/`su`/`boss`) still stands. */
  unitAlive?: boolean;
  /** Whether the hero carries the objective's quest item. */
  itemHeld?: boolean;
}

/** Unit definition fields an objective marker sits on. */
export type ObjectiveUnit = Pick<UnitDef, 'family' | 'vip' | 'bossMods'>;

/**
 * The one rule: a zone is done when its objective is done. `fetch` needs only the item (0 kills is a
 * valid clear); `take` needs the elite dead *and* its drop picked up; `su`/`boss` need the unit dead.
 */
export function objectiveComplete(
  objective: ZoneObjective,
  state: ZoneObjectiveState,
): boolean {
  switch (objective.kind) {
    case 'fetch':
      return state.itemHeld === true;
    case 'take':
      return state.unitAlive === false && state.itemHeld === true;
    case 'su':
    case 'boss':
      return state.unitAlive === false;
  }
}

/** Human line for the quest tracker: the authored label, or a readable default per kind. */
export function objectiveLine(objective: ZoneObjective | undefined): string | null {
  if (!objective) return null;
  if (objective.label) return objective.label;
  switch (objective.kind) {
    case 'fetch':
      return 'Recover the quest item';
    case 'take':
      return 'Slay the marked elite and take its prize';
    case 'su':
      return 'Slay the zone’s named Super-Unique';
    case 'boss':
      return 'Slay the zone boss';
  }
}
