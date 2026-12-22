import type { CampaignRecord } from './flow';
import type { SaveFile } from './save';
import { autoSlotFor } from './savedb';

export type ContinueRefusal = 'legacy-auto' | 'other-hero' | 'legacy-record';

export type ContinueChoice =
  | { kind: 'auto'; slotId: string }
  | { kind: 'campaign' }
  | { kind: 'map' }
  | { kind: 'refuse'; reason: ContinueRefusal };

export interface ContinueCandidate {
  activeId: string | null;
  /** Autosave stored in the active hero's own slot (`auto:<id>`), or null. */
  auto: SaveFile | null;
  /** Campaign record in IndexedDB, or null. */
  rec: CampaignRecord | null;
  /** An untagged legacy `auto` slot exists on this device. */
  legacyAuto: boolean;
}

/**
 * RDY8: Continue must never load another hero's autosave (both directions), and a legacy
 * autosave without `characterId` is never silently adopted — it is refused with a clear
 * message (the Saves list still offers an explicit load). Tagged campaign records follow
 * the same hero identity; legacy untagged records are refused while a hero is selected.
 */
export function decideContinue(c: ContinueCandidate): ContinueChoice {
  const owner = typeof c.auto?.state.characterId === 'string' && c.auto.state.characterId.trim() ? c.auto.state.characterId : null;
  if (c.auto) {
    if (!owner) return { kind: 'refuse', reason: 'legacy-auto' };
    if (!c.activeId) return { kind: 'refuse', reason: 'other-hero' };
    if (owner !== c.activeId) return { kind: 'refuse', reason: 'other-hero' };
    return { kind: 'auto', slotId: autoSlotFor(c.activeId) };
  }
  if (c.rec) {
    if (c.activeId) {
      if (!c.rec.characterId) return { kind: 'refuse', reason: 'legacy-record' };
      if (c.rec.characterId !== c.activeId) return { kind: 'refuse', reason: 'other-hero' };
      return { kind: 'campaign' };
    }
    // No persistent hero picked (bare/legacy shell): a legacy untagged record still resumes.
    if (c.rec.characterId) return { kind: 'refuse', reason: 'other-hero' };
    return { kind: 'campaign' };
  }
  if (c.legacyAuto) return { kind: 'refuse', reason: 'legacy-auto' };
  return { kind: 'map' };
}
