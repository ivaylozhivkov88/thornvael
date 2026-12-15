// Campaign-wide flag registry (plan-14 item 3, GAP-04): choices made in one act stay readable in every later act.
// Stored in CampaignProgress.flags; parseRecord migrates older saves from storyFlags and the stepped-quest save.
import type { CampaignProgress } from './campaign';

export type FlagValue = boolean | string | number;
export const FLAGS_VERSION = 1;

export interface FlagDef { act: 1 | 2 | 3 | 4; note: string }

/** Known campaign flags. Quest step flags (sets_flag / reward.flag) are free-form and need no entry here. */
export const FLAG_REGISTRY: Readonly<Record<string, FlagDef>> = {
  hasMorvessaRing: { act: 1, note: 'Took the ring from the Undervault.' },
  sparedRavenwatchTraitor: { act: 1, note: 'Spared the traitor at Ravenwatch.' },
  donatedGalleryFourSilver: { act: 1, note: 'Paid the gallery toll in silver.' },
  returnedVelenMedallion: { act: 1, note: 'Returned the medallion to its family.' },
  canceledTobinsLien: { act: 1, note: 'Cancelled the lien on the farm.' },
  'act1-cleared': { act: 1, note: 'Every Act I zone is complete; Act II is open.' },
  'm01-rescued-watchman': { act: 1, note: 'Sunken Ford: pulled the wounded watchman from the burning tollhouse first.' },
  'm01-took-strongbox': { act: 1, note: 'Sunken Ford: dragged the burning strongbox out before the watchman.' },
  'm02-treated-bren': { act: 1, note: 'Whispers in the Fen: spent Marta\'s antitoxin on Bren at the causeway.' },
  'm02-forced-march': { act: 1, note: 'Whispers in the Fen: force-marched Bren\'s litter without treatment.' },
  'town-thornwick-arrival': { act: 1, note: 'First return to Thornwick after Sunken Ford.' },
  cleansedQuartzWardstones: { act: 2, note: 'Cleansed the quartz wardstones.' },
  evacuatedQuarryMiners: { act: 2, note: 'Evacuated the quarry miners.' },
  redeemedThirdDynastyDebt: { act: 2, note: 'Redeemed the old dynasty debt.' },
  rescuedTidalShipwrights: { act: 3, note: 'Rescued the tidal shipwrights.' },
  executedMutineerCaptain: { act: 3, note: 'Executed the mutineer captain.' },
  allEvacuationShipsSailed: { act: 3, note: 'Every evacuation ship sailed.' },
  chosenBranch: { act: 4, note: 'Final branch: order or ember.' },
};

/** Visible deed shown on the victory result the first time a flag is raised. */
const DEED_LINES: Readonly<Record<string, string>> = {
  sparedRavenwatchTraitor: 'Deed: the Ravenwatch traitor was taken alive; his confession follows the company south.',
  donatedGalleryFourSilver: 'Deed: four silver paid at the gallery toll; the vault wardens remember your name.',
  returnedVelenMedallion: "Deed: Velen's medallion was returned to his family; Ashbrook will not forget it.",
  canceledTobinsLien: "Deed: the lien on Tobin's farm was cancelled; the fen folk owe you a favour.",
  'm01-rescued-watchman': 'Deed: the wounded watchman was pulled clear; a veteran spearman took your banner.',
  'm01-took-strongbox': 'Deed: the strongbox was dragged from the fire first; the garrison remembers the order.',
  'm02-treated-bren': "Deed: Marta's last antitoxin steadied Bren; his eyes are clear for the caches ahead.",
  'm02-forced-march': 'Deed: Bren was force-marched through the fever; his nerve and sight are dimmed.',
};

/** Deed lines for flags that this result raised for the first time. */
export function raisedDeedLines(
  before: Pick<CampaignProgress, 'flags'>,
  after: Pick<CampaignProgress, 'flags'>,
): string[] {
  return Object.entries(DEED_LINES)
    .filter(([id]) => !hasFlag(before, id) && hasFlag(after, id))
    .map(([, line]) => line);
}

export const getFlag = (p: Pick<CampaignProgress, 'flags'>, id: string): FlagValue | undefined => p.flags?.[id];
export const hasFlag = (p: Pick<CampaignProgress, 'flags'>, id: string): boolean => {
  const v = p.flags?.[id];
  return v !== undefined && v !== false && v !== '' && v !== 0;
};

/** Pure setter: returns a new progress object. */
export function setFlag(p: CampaignProgress, id: string, value: FlagValue = true): CampaignProgress {
  return { ...p, flags: { ...(p.flags ?? {}), [id]: value }, flagsV: FLAGS_VERSION };
}

/** Copies truthy flags of a stepped-quest runtime (Record<string, boolean>) into the registry. */
export function mergeQuestFlags(p: CampaignProgress, questFlags: Readonly<Record<string, boolean>>): CampaignProgress {
  let out = p;
  for (const [k, v] of Object.entries(questFlags)) if (v && !hasFlag(out, k)) out = setFlag(out, k, true);
  return out;
}

/** Brings any older progress record to the current flag shape. Idempotent; never drops a flag that is already set. */
export function migrateFlags(p: CampaignProgress): CampaignProgress {
  if (p.flagsV === FLAGS_VERSION && p.flags) return p;
  const flags: Record<string, FlagValue> = { ...(p.flags ?? {}) };
  for (const [k, v] of Object.entries(p.storyFlags ?? {})) if (v && flags[k] === undefined) flags[k] = v as FlagValue;
  const q = p.quests as { flags?: Record<string, boolean> } | null | undefined;
  for (const [k, v] of Object.entries(q?.flags ?? {})) if (v && flags[k] === undefined) flags[k] = true;
  return { ...p, flags, flagsV: FLAGS_VERSION };
}
