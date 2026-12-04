/**
 * Pure decision helper for the scripted playtest player.
 *
 * Shared by `tools/playtest-drive.mjs` and its unit tests: given a snapshot
 * (hero, nearby foes, open prompt, current goal) it returns the control bits to
 * press plus what it decided to do. No DOM, no timers, no hidden state — the
 * caller keeps the goal and the "stuck" clock.
 */

export const KEYS = ["up", "down", "left", "right", "attack", "interact"];

export function emptyKeys() {
  return { up: false, down: false, left: false, right: false, attack: false, interact: false };
}

const ATTACK_RANGE = 2.4;
const ENGAGE_RANGE = 8;
const ARRIVE_RANGE = 1.6;

function moveToward(keys, hero, x, y, deadzone = 0.9) {
  const dx = x - hero.x;
  const dy = y - hero.y;
  if (dx > deadzone) keys.right = true;
  else if (dx < -deadzone) keys.left = true;
  if (dy > deadzone) keys.down = true;
  else if (dy < -deadzone) keys.up = true;
  return Math.hypot(dx, dy);
}

/**
 * @param {{
 *   hero: {x:number,y:number,hp:number,maxHp:number,potions:number}|null,
 *   enemies?: Array<{x:number,y:number,hp:number,family:string,dist:number}>,
 *   prompt?: {open:boolean,title?:string},
 *   objective?: {x:number,y:number,label?:string,interact?:boolean}|null,
 *   scene?: string,
 * }} snap
 * @returns {{keys: Record<string, boolean>, drink: boolean, reason: string, distance: number|null}}
 */
export function decide(snap) {
  const keys = emptyKeys();
  if (!snap || !snap.hero) {
    return { keys, drink: false, reason: "no-hero", distance: null };
  }
  // Something is open: confirm/close it before anything else (dialogue, shop).
  if (snap.prompt && snap.prompt.open) {
    keys.interact = true;
    return { keys, drink: false, reason: "prompt", distance: null };
  }

  const hero = snap.hero;
  const enemies = Array.isArray(snap.enemies) ? snap.enemies : [];
  const lowHp = hero.maxHp > 0 && hero.hp / hero.maxHp < 0.45;
  const drink = lowHp && (hero.potions ?? 0) > 0;

  // Fight only what is already close; never chase across the map mid-quest.
  const enemy = enemies.find((e) => Number.isFinite(e.x) && Number.isFinite(e.y)) ?? null;
  if (enemy) {
    const distance = Math.hypot(enemy.x - hero.x, enemy.y - hero.y);
    if (distance <= ENGAGE_RANGE) {
      const stop = distance <= 1.5 ? 0 : 0.9;
      moveToward(keys, hero, enemy.x, enemy.y, stop);
      if (distance <= ATTACK_RANGE) keys.attack = true;
      return { keys, drink, reason: "fight", distance };
    }
  }

  const objective = snap.objective;
  if (objective && Number.isFinite(objective.x) && Number.isFinite(objective.y)) {
    const distance = moveToward(keys, hero, objective.x, objective.y);
    if (distance <= ARRIVE_RANGE && objective.interact) {
      keys.interact = true;
      return { keys, drink, reason: "arrive", distance };
    }
    return { keys, drink, reason: "objective", distance };
  }

  return { keys, drink, reason: "idle", distance: null };
}
