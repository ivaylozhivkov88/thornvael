/**
 * Text-only barks on entering Nightfall at Ravenwatch (`m03`), driven by the
 * three Thornwick city quests (`sq59`–`sq61`).
 *
 * The flags are written by the quest step reward `flag` field
 * (`src/data/content/side-quests-3.json`) and merged into the campaign flag
 * registry by `mergeQuestFlags` (`src/campaign-flags.ts`). Nothing else reads
 * them; this module is the place the ACT1-CLOSE-PLAN reserved for the m03 barks.
 *
 * The Act I world already announces a zone with a banner (`src/zonebanner.ts`,
 * text key `zone.m03`). We append one flag-specific line to that banner instead
 * of inventing a new dialogue system, and keep everything text-only.
 */
export interface CityQuestBark {
  /** Quest step reward flag (`Reward.flag`). */
  flag: string;
  /** One line appended to the m03 zone banner. */
  line: string;
}

/** The zone that gets the city-quest barks: Ravenwatch, `m03-nightfall-at-ravenwatch`. */
export const CITY_QUEST_BARK_ZONE = "m03";

export const CITY_QUEST_BARKS: readonly CityQuestBark[] = [
  {
    flag: "flag_toll_restored",
    line: "The outer-gate toll ledger has closed clean; the levymen wave you through without a second look.",
  },
  {
    flag: "flag_refugees_paid",
    line: "The ford-refugees on the gate steps raise a hand as you pass — their purse bought bread, not a bailiff's rope.",
  },
  {
    flag: "flag_toll_kept",
    line: "The tollhouse door stays barred, and the bailiff's clerk marks your face in the audit book as you enter.",
  },
  {
    flag: "flag_hobb_paid",
    line: "Hobb's strapping holds the mustered pikes straight; the iron in the yard rings true when the watch stamps.",
  },
  {
    flag: "flag_bailiff_robbed",
    line: "The audit store stands broken. Ravenwatch patrols have your description, and their eyes follow you down the lane.",
  },
  {
    flag: "flag_hobb_favour",
    line: "Hobb's marker is still in the ledger; the smith expects first pick of your next salvage.",
  },
  {
    flag: "flag_ferry_rights",
    line: "Fenwick's punt waits at the weir, the crossing already paid — no toll for you tonight.",
  },
];

/**
 * The bark lines whose flags are set, in fixed priority order. Only the m03
 * zone answers; every other zone returns an empty list, so the caller can append
 * the result to any zone banner without branching further.
 */
export function cityQuestBarks(
  flags: Readonly<Record<string, unknown>> | undefined,
  zoneId: string,
): CityQuestBark[] {
  if (zoneId !== CITY_QUEST_BARK_ZONE || !flags) return [];
  return CITY_QUEST_BARKS.filter((bark) => Boolean(flags[bark.flag]));
}
