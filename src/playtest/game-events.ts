/**
 * Pure mappers from game facts to playtest telemetry lines (U-03).
 *
 * Kept out of `main.ts` so the "exactly one event per action" contract can be
 * tested without a DOM: the caller reads the world, these functions decide what
 * is worth recording and in what payload shape.
 */

import type { DamageBucket } from "./damage-aggregator";
import type { EventFields } from "./telemetry";

export interface GamePos {
  x?: number;
  y?: number;
  zone?: string;
}

export interface TelemetryLine {
  kind: string;
  fields: EventFields;
}

export interface QuestTalkFacts extends GamePos {
  npc: string;
  quest: string;
  title: string;
  /** This conversation handed the quest over (offer and accept happen together). */
  offer?: boolean;
  /** Choices the NPC lays out; an offer is being presented even without a hand-over. */
  options?: number;
  /** The quest is completed on this turn-in. */
  completed?: boolean;
}

const questFields = (f: QuestTalkFacts): EventFields => ({
  npc: f.npc,
  quest: f.quest,
  detail: f.title,
  zone: f.zone,
  x: f.x,
  y: f.y,
});

/**
 * One conversation produces one quest line family. An offer is also the accept
 * in Thornvael, so a hand-over records both, in order and once each.
 */
export function questTalkEvents(f: QuestTalkFacts): TelemetryLine[] {
  const fields = questFields(f);
  if (f.offer) {
    return [
      { kind: "quest_offer", fields },
      { kind: "quest_accept", fields },
    ];
  }
  if ((f.options ?? 0) > 0) {
    return [{ kind: "quest_offer", fields: { ...fields, detail: `${f.title} · choice` } }];
  }
  if (f.completed) return [{ kind: "quest_complete", fields }];
  return [{ kind: "quest_step", fields }];
}

export interface TradeLine {
  id: number;
  price: number;
}

export interface ShopTradeFacts extends GamePos {
  buys: TradeLine[];
  sells: TradeLine[];
}

/** One line per item of a settled trade — the actual gold delta already happened. */
export function shopTradeEvents(f: ShopTradeFacts): TelemetryLine[] {
  const at = { zone: f.zone, x: f.x, y: f.y };
  const out: TelemetryLine[] = [];
  for (const b of f.buys)
    out.push({
      kind: "shop_buy",
      fields: { ...at, value: b.price, detail: `item=${b.id} qty=1 price=${b.price}` },
    });
  for (const s of f.sells)
    out.push({
      kind: "shop_sell",
      fields: { ...at, value: s.price, detail: `item=${s.id} qty=1 price=${s.price}` },
    });
  return out;
}

/** Hero-only damage line, already aggregated per source window. */
export function damageTakenEvent(bucket: DamageBucket, at: GamePos = {}): TelemetryLine {
  return {
    kind: "damage_taken",
    fields: {
      value: bucket.amount,
      detail: `${bucket.source} x${bucket.hits}`,
      zone: at.zone,
      x: at.x,
      y: at.y,
    },
  };
}
