/**
 * Text-only atmosphere barks for the four opening Act I wilderness zones.
 *
 * The continuous world announces each zone with a banner (`src/zonebanner.ts`).
 * We append these lines to that banner once per zone per run, so the entry
 * reads like the place rather than a bare name card. Mid-fight barks for the
 * named elites live in `enemy-barks.json` and are triggered by `main.ts` when
 * the elite aggros or drops below half health.
 */
export interface ZoneBark {
  zone: string;
  /** Bark lines appended to the zone banner, in order. */
  lines: readonly string[];
}

export const ZONE_BARKS: readonly ZoneBark[] = [
  {
    zone: "m01-outskirts",
    lines: [
      "Briar-hounds have been at the toll-road cairns again; the stones are scored with fresh claw-marks.",
      "Watchman Joren's whistle carries from the gate, thin and tired, counting the wagons that did not come back.",
    ],
  },
  {
    zone: "m01-willows",
    lines: [
      "The willows lean over the plank-walk and drip, though there has been no rain since the thaw.",
      "Somewhere past the third bend a bog-herbalist's lantern bobs, then goes out all at once.",
    ],
  },
  {
    zone: "m01-ford",
    lines: [
      "The broad river runs red with silt and ash; the ford stakes stand crooked where the last flood took them.",
      "A ferry chain clinks somewhere upstream, though the punt has not run since the tollhouse burned.",
    ],
  },
  {
    zone: "m01-granary",
    lines: [
      "The burned granary leans over its own shadow, rafters black and ticking in the wind.",
      "Turnip rows have gone to seed between the farmsteads, and the silence where the threshing should be is absolute.",
    ],
  },
];

/** Entry lines for a zone, or an empty array for everywhere else. */
export function zoneBarks(zoneId: string): readonly string[] {
  return ZONE_BARKS.find((bark) => bark.zone === zoneId)?.lines ?? [];
}
