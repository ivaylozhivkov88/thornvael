import { DAY_TICKS, TICKS_PER_HOUR } from './daynight';

/**
 * Paket 18 claim 3 (paket18-025 §4, paket18-020 §2.1): town opening hours on the
 * 20-minute day. Tick 0 is 06:00, so 07:00 sits 1 hour (1 250 ticks) after the
 * cycle start and 19:00 sits 13 hours (16 250 ticks) after it.
 */
export const SHOP_OPEN_HOUR = 7;
export const SHOP_CLOSE_HOUR = 19;
export const DAWN_HOUR = 6;
/** Clock offset (ticks into the 30 000-tick day) of 07:00: one hour after tick 0 = 06:00. */
export const SHOP_OPEN_OFFSET = (SHOP_OPEN_HOUR - DAWN_HOUR) * TICKS_PER_HOUR;
export const SHOP_CLOSE_OFFSET = (SHOP_CLOSE_HOUR - DAWN_HOUR) * TICKS_PER_HOUR;

/** English player-facing text (game UI strings are English). */
export const SHOP_CLOSED_TEXT = 'The shop is closed. It opens at dawn (07:00).';
export const TAVERN_REST_LABEL = 'Rest until dawn';
export const TAVERN_REST_TOAST = 'You wake at dawn.';
/** Human-readable hours for docs/UI. */
export const SHOP_HOURS_TEXT = '07:00–19:00';

function modDay(tick: number): number {
  return ((tick % DAY_TICKS) + DAY_TICKS) % DAY_TICKS;
}

/**
 * Shop hours: open 07:00–19:00 (from dawn's end through the day to sunset).
 * Closed [19:00, 07:00). `clockTick` is `sim.tick + sim.dayOffset`.
 */
export function isShopOpen(clockTick: number): boolean {
  const pos = modDay(Math.floor(clockTick));
  return pos >= SHOP_OPEN_OFFSET && pos < SHOP_CLOSE_OFFSET;
}

/**
 * Ticks to add to `dayOffset` so the clock reads the next 06:00 (tick position 0).
 * From 20:00 → next 06:00 (10 h); from 03:00 → same day's 06:00 (3 h);
 * exactly 06:00 → the following day (24 h). Works for any tick/dayOffset pair.
 */
export function nextDawnOffset(tick: number, dayOffset: number): number {
  const now = modDay(tick + dayOffset);
  return now === 0 ? DAY_TICKS : DAY_TICKS - now;
}
