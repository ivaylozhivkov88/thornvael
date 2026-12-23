import type { DiscoveryResult } from '../codex';

export interface GrailFeedLine {
  readonly kind: 'new' | 'upgrade';
  readonly text: string;
}

type GrailFeedResult = Pick<DiscoveryResult, 'isNew' | 'isRollUpgrade' | 'newPct' | 'prevPct' | 'entry'>;

/**
 * Bottom feed copy for a Grail discovery. Only the rare tomes (uniques, sets,
 * runewords/runes, trophies) announce; the armory tome is ordinary bases,
 * potions and gems and must never print "NEW GRAIL!". Repeat drops without a
 * higher roll return null so nothing is duplicated or spammed.
 */
export function grailFeedLine(res: GrailFeedResult): GrailFeedLine | null {
  const entry = res.entry;
  if (!entry || entry.tome === 'armory') return null;
  if (res.isNew) {
    return { kind: 'new', text: `NEW GRAIL: ${entry.name}` };
  }
  if (res.isRollUpgrade) {
    const prev = Math.round(res.prevPct ?? 0);
    const next = Math.round(res.newPct ?? entry.rollPerfectionPct);
    return { kind: 'upgrade', text: `GRAIL UPGRADE: ${entry.name} ${prev}% → ${next}%` };
  }
  return null;
}
