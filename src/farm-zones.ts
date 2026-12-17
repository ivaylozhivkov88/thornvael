/**
 * Q23 farm-zone designations for existing skirmish maps (no new maps/systems):
 * three arenas with a measured character, surfaced in the skirmish select
 * screen tags. The measured rates behind each pick live in
 * .planning/q23/REPORT.md and are re-measured by tests/q23-farm-zones.test.ts.
 */
export type FarmRole = 'xp' | 'boss-loot' | 'currency';

export interface FarmZone {
  /** BUILT_IN key of the skirmish map. */
  key: string;
  role: FarmRole;
  /** Tag shown in the skirmish select screen (the promise to the player). */
  tag: string;
}

export const FARM_ZONES: readonly FarmZone[] = [
  { key: 'skirmish-fen-attrition', role: 'xp', tag: 'Farm · XP' },
  { key: 'skirmish-quarry-passes', role: 'currency', tag: 'Farm · Gold' },
  { key: 'skirmish-citadel-crown', role: 'boss-loot', tag: 'Farm · Boss loot' },
];

const BY_KEY = new Map(FARM_ZONES.map((z) => [z.key, z]));

export function farmZoneFor(key: string): FarmZone | undefined {
  return BY_KEY.get(key);
}
