/**
 * Damage aggregation for playtest telemetry (U-03).
 *
 * A melee exchange is a burst of hits inside a few frames. Recording each one
 * floods the ring buffer and says nothing a reader wants; recording a whole
 * second hides which source hurt the hero. So hits are bucketed per source
 * over a short window and reported as one `damage_taken` line each.
 *
 * Pure state: the caller passes the clock, so tests need no timers.
 */

export interface DamageBucket {
  /** Total damage in the window. */
  amount: number;
  /** Hits that went into the total. */
  hits: number;
  /** `melee`, `missile`, `hazard`, … */
  source: string;
  /** Clock value the bucket opened at. */
  firstAt: number;
}

export const DAMAGE_WINDOW_MS = 250;

export class DamageAggregator {
  private readonly pending = new Map<string, DamageBucket>();

  constructor(private readonly windowMs = DAMAGE_WINDOW_MS) {}

  /** Add one hit. Returns windows that closed because of this hit (usually none). */
  add(amount: number, source: string, nowMs: number): DamageBucket[] {
    if (!(amount > 0)) return [];
    const open = this.pending.get(source);
    const closed: DamageBucket[] = [];
    if (open) {
      if (nowMs - open.firstAt < this.windowMs) {
        open.amount += amount;
        open.hits++;
        return [];
      }
      this.pending.delete(source);
      closed.push(open);
    }
    this.pending.set(source, { amount, hits: 1, source, firstAt: nowMs });
    return closed;
  }

  /** Close every window older than the aggregation window. Call once a frame. */
  flush(nowMs: number): DamageBucket[] {
    const closed: DamageBucket[] = [];
    for (const [source, bucket] of this.pending) {
      if (nowMs - bucket.firstAt < this.windowMs) continue;
      this.pending.delete(source);
      closed.push(bucket);
    }
    return closed;
  }

  /** Close every window regardless of age (leaving a zone, page hide). */
  drain(): DamageBucket[] {
    const all = [...this.pending.values()];
    this.pending.clear();
    return all;
  }
}
