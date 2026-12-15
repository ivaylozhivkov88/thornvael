// Campaign-wide flag registry (plan-14 item 3, GAP-04): choices made in one act stay readable in every later act.
// Stored in CampaignProgress.flags; parseRecord migrates older saves from storyFlags and the stepped-quest save.
import type { CampaignProgress } from './campaign';

export type FlagValue = boolean | string | number;
export const FLAGS_VERSION = 1;

export interface FlagDef { act: 1 | 2 | 3 | 4; note: string }

/** Known campaign flags. Quest step flags (sets_flag / reward.flag) are free-form and need no entry here. */
export const FLAG_REGISTRY: Readonly<Record<string, FlagDef>> = {
  hasMorvessaRing: { act: 1, note: 'Took Morvessa\'s signet ring from her hand at Ashbrook.' },
  sparedRavenwatchTraitor: { act: 1, note: 'Spared the traitor at Ravenwatch.' },
  donatedGalleryFourSilver: { act: 1, note: 'Paid the gallery toll in silver.' },
  returnedVelenMedallion: { act: 1, note: 'Returned the medallion to its family.' },
  canceledTobinsLien: { act: 1, note: 'Cancelled the lien on the farm.' },
  'act1-cleared': { act: 1, note: 'Every Act I zone is complete; Act II is open.' },
  'm01-rescued-watchman': { act: 1, note: 'Sunken Ford: pulled the wounded watchman from the burning tollhouse first.' },
  'm01-took-strongbox': { act: 1, note: 'Sunken Ford: dragged the burning strongbox out before the watchman.' },
  'm02-treated-bren': { act: 1, note: 'Whispers in the Fen: spent Marta\'s antitoxin on Bren at the causeway.' },
  'm02-forced-march': { act: 1, note: 'Whispers in the Fen: force-marched Bren\'s litter without treatment.' },
  'm04-kept-grimoire': { act: 1, note: 'Sunken Sanctum: kept Mordred\'s grimoire for Marta to decode.' },
  'm04-drowned-grimoire': { act: 1, note: 'Sunken Sanctum: drowned Mordred\'s grimoire in consecrated silver.' },
  'm05-lit-beacon': { act: 1, note: 'Lantern Passage: lit the northeast beacon; the highland watch answers at Greywood.' },
  'm05-kept-beacon-dark': { act: 1, note: 'Lantern Passage: kept the beacon dark and carried Corin\'s dispatches by night.' },
  'm06-saved-iron': { act: 1, note: 'Greywood Supply: saved the stolen imperial iron from Tarn\'s last depot.' },
  'm06-burned-iron': { act: 1, note: 'Greywood Supply: burned Tarn\'s last depot, iron and all.' },
  'm08-lit-oil': { act: 1, note: 'Alder Bridge: ignited the guild oil wagon to stall the third wave (-75 gold levy).' },
  'm08-saved-oil': { act: 1, note: 'Alder Bridge: hauled the guild oil wagon to safety (+150 gold).' },
  'm10-forced-vault': { act: 1, note: 'Undervault Links: forced the dwarven armory vault (+120 gold; late at Ashbrook).' },
  'm10-arrived-early': { act: 1, note: 'Undervault Links: bypassed the vault and reached Ashbrook early.' },
  'm11-saved-wounded': { act: 1, note: 'Ashbrook Retreat: loaded the wounded militia onto the wagons (+2 spearmen at Redmarsh).' },
  'm11-took-gold': { act: 1, note: 'Ashbrook Retreat: loaded the treasury gold instead (+350 gold; column arrives wounded at Redmarsh).' },
  'm18-burned-grain': { act: 2, note: 'Granary Raid: torched the stolen grain and seized the raiders\' coin chests (+150 gold).' },
  'm18-saved-grain': { act: 2, note: 'Granary Raid: loaded the grain for the refugee camps (+2 reserve spearmen at the Deep Quarry).' },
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
  'm04-kept-grimoire': 'Deed: Mordred\'s grimoire was kept for Marta; the coven\'s ledger of names stays open.',
  'm04-drowned-grimoire': 'Deed: Mordred\'s grimoire sank in consecrated silver; two hundred gold in purified metal was weighed out.',
  'm05-lit-beacon': 'Deed: the northeast beacon was lit; every high pass saw the warning.',
  'm05-kept-beacon-dark': 'Deed: the beacon stayed dark; Corin\'s dispatches travelled to Thornwick by night.',
  'm06-saved-iron': 'Deed: the stolen imperial iron was saved; Hobb\'s forge pays honest silver for it.',
  'm06-burned-iron': 'Deed: Tarn\'s last depot burned to its footings, iron and all.',
  'm08-lit-oil': 'Deed: the guild oil wagon burned on the bridge deck; the third wave faltered, and Thornwick pays seventy-five gold in repairs.',
  'm08-saved-oil': 'Deed: the guild oil wagon was hauled clear; its factor paid one hundred fifty gold for the cargo.',
  'm10-forced-vault': 'Deed: the dwarven vault was forced open for its tribute; the company reached Ashbrook hours late and the garrison stood at seventy per cent.',
  'm10-arrived-early': 'Deed: the dwarven vault was left sealed; the company reached Ashbrook early and its defenders stood at full strength.',
  'm11-saved-wounded': 'Deed: the wounded militia were loaded onto the wagons; two veterans march into Redmarsh on their own legs.',
  'm11-took-gold': 'Deed: the treasury chests were loaded instead of the wounded; three hundred fifty gold, and a column that arrives at Redmarsh already hurt.',
  'm18-burned-grain': 'Deed: the granary storehouses burned to the rafters; one hundred fifty gold in raiders\' coin was taken from the chests.',
  'm18-saved-grain': 'Deed: the stolen grain rode north to the refugee camps; two grateful farmhands take up spears at the Deep Quarry.',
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
