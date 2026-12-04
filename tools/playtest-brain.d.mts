export declare const KEYS: readonly string[];

export interface BotSnapshot {
  hero: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    potions: number;
    [key: string]: unknown;
  } | null;
  enemies?: Array<{ x: number; y: number; hp: number; family: string; dist: number }>;
  prompt?: { open: boolean; title?: string };
  objective?: { x: number; y: number; label?: string; interact?: boolean } | null;
  scene?: string;
  [key: string]: unknown;
}

export type BotKeys = Record<"up" | "down" | "left" | "right" | "attack" | "interact", boolean>;

export declare function emptyKeys(): BotKeys;

export declare function decide(snap: BotSnapshot): {
  keys: BotKeys;
  drink: boolean;
  reason: string;
  distance: number | null;
};
