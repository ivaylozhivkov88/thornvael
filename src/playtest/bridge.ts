/**
 * Read/act bridge for a scripted playtest player (opt-in with `?playtest=1`).
 *
 * The game normally exposes nothing on `window`. This module adds two small,
 * read-only helpers to `window.__playtest` so a driver can play honestly:
 * `snapshot()` describes the hero, zone and nearby foes; `act(keys)` presses the
 * same control bits the keyboard writes. There are deliberately no setters for
 * hp/xp/gold — the driver has to play the real game.
 */

import { telemetry } from "./telemetry";

export interface SnapshotHero {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  mana: number;
  level: number;
  xp: number;
  gold: number;
  potions: number;
}

export interface SnapshotEnemy {
  x: number;
  y: number;
  hp: number;
  family: string;
  dist: number;
}

export interface SnapshotPrompt {
  open: boolean;
  title?: string;
}

export interface PlaytestSnapshot {
  hero: SnapshotHero | null;
  zone: { id: string; name: string } | null;
  scene: string;
  enemies: SnapshotEnemy[];
  prompt: SnapshotPrompt;
}

export interface RawSnapshot {
  hero: SnapshotHero | null;
  zone: { id: string; name: string } | null;
  scene: string;
  enemies: Array<{ x: number; y: number; hp: number; family: string }>;
  prompt: SnapshotPrompt;
}

export interface BotInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attack: boolean;
  interact: boolean;
}

export const BOT_KEYS = [
  "up",
  "down",
  "left",
  "right",
  "attack",
  "interact",
] as const;
export const MAX_SNAPSHOT_ENEMIES = 12;
export const SNAPSHOT_RADIUS = 20;

/** The live input bits a driver writes. Shared with the game loop. */
export const botInput: BotInput = {
  up: false,
  down: false,
  left: false,
  right: false,
  attack: false,
  interact: false,
};

export function clearBotInput(target: BotInput = botInput): void {
  for (const key of BOT_KEYS) target[key] = false;
}

/**
 * Merge the given bits into `target`. An empty/undefined call clears every bit
 * (`act({})` is the documented way to let go of the controls). Only known keys
 * are read; anything else is ignored.
 */
export function applyAct(
  keys: Partial<BotInput> | undefined,
  target: BotInput = botInput,
  enabled = true,
): void {
  if (!enabled) return;
  if (!keys) {
    clearBotInput(target);
    return;
  }
  let any = false;
  for (const key of BOT_KEYS) {
    if (keys[key] !== undefined) any = true;
  }
  if (!any) {
    clearBotInput(target);
    return;
  }
  for (const key of BOT_KEYS) {
    const value = keys[key];
    if (value === undefined) continue;
    target[key] = Boolean(value);
  }
}

/** Nearest foes within the radius, capped, with distance measured in tiles. */
export function buildSnapshot(
  raw: RawSnapshot,
  limit = MAX_SNAPSHOT_ENEMIES,
  radius = SNAPSHOT_RADIUS,
): PlaytestSnapshot {
  const hero = raw.hero;
  const enemies: SnapshotEnemy[] = [];
  if (hero) {
    for (const foe of raw.enemies) {
      const dist = Math.hypot(foe.x - hero.x, foe.y - hero.y);
      if (dist > radius) continue;
      enemies.push({
        x: round1(foe.x),
        y: round1(foe.y),
        hp: Math.max(0, Math.round(foe.hp)),
        family: foe.family,
        dist: round1(dist),
      });
    }
    enemies.sort((a, b) => a.dist - b.dist);
  }
  return {
    hero: hero ? { ...hero } : null,
    zone: raw.zone ? { ...raw.zone } : null,
    scene: raw.scene,
    enemies: enemies.slice(0, Math.max(0, limit)),
    prompt:
      raw.prompt.title === undefined
        ? { open: raw.prompt.open }
        : { ...raw.prompt },
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * One live unit as the diagnostic probe sees it. Unlike `enemies`, hidden
 * (dormant / phased-out) units are included so a driver can tell "there is a
 * foe here that the game has not shown yet" apart from "the zone is empty".
 */
export interface PlaytestProbeUnit {
  x: number;
  y: number;
  hp: number;
  hidden: boolean;
  group: number;
  dist: number;
}

export interface PlaytestBridgeHandlers {
  readSnapshot: () => PlaytestSnapshot;
  onAct: (keys: Partial<BotInput> | undefined) => void;
  /** Read-only scan of every live unit of a hostile team near the hero. */
  onProbe?: (radius: number) => PlaytestProbeUnit[];
  /**
   * Click-to-move equivalent: queue a real move order for the hero (the engine
   * paths around props). Same mechanism the WASD bits use; no teleport.
   */
  onMoveTo?: (x: number, y: number) => void;
}

/**
 * Attach `snapshot`, `act` and `moveTo` to the already-installed
 * `window.__playtest`. Inert when telemetry is off, so nothing appears without
 * `?playtest=1`.
 */
export function installPlaytestBridge(
  handlers: PlaytestBridgeHandlers,
  enabled = telemetry.enabled,
): void {
  if (!enabled) return;
  const api = (globalThis as { __playtest?: Record<string, unknown> })
    .__playtest;
  if (!api) return;
  api.snapshot = handlers.readSnapshot;
  api.act = handlers.onAct;
  if (handlers.onMoveTo) api.moveTo = handlers.onMoveTo;
  if (handlers.onProbe) api.probe = handlers.onProbe;
}
