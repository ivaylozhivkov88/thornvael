/** Zone-event popup flags (RDY8): shown/claimed once per hero-campaign, never re-paid on Continue. */
export type ZoneEventFlags = Record<string, boolean | string | number>;
export type ZoneEventFlagKind = 'shown' | 'claimed';
export interface ZoneEventEffect {
  gold?: number;
  xp?: number;
  hp?: number;
  item?: string;
  flag?: string;
}

export const zoneEventFlag = (eventId: string, kind: ZoneEventFlagKind = 'claimed'): string =>
  `zone-event-${kind}:${eventId}`;

/** Reader-facing popup heading; never leaks the raw event slug (e.g. "outskirts-kiln-row"). */
export function zoneEventTitle(eventId: string, zoneName?: string | null): string {
  const slug = eventId.replace(/^evt-/, '');
  const name = zoneName?.trim() || slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  return `A Moment on the Road: ${name}`;
}

/** True when the event has already been recorded with this flag kind in campaign progress flags. */
export function isZoneEventShown(flags: ZoneEventFlags | undefined, eventId: string, kind: ZoneEventFlagKind = 'shown'): boolean {
  return Boolean(flags?.[zoneEventFlag(eventId, kind)]);
}

/** Mark an event shown/claimed. Returns false when the flag was already set. */
export function claimZoneEvent(flags: ZoneEventFlags, eventId: string, kind: ZoneEventFlagKind = 'shown'): boolean {
  const key = zoneEventFlag(eventId, kind);
  if (flags[key]) return false;
  flags[key] = true;
  return true;
}

/**
 * Idempotent event choice: the same event id pays at most once for the same flags object
 * (and therefore for the same save envelope / restored campaign snapshot). Returns true
 * only when the effect was applied now.
 */
export function applyZoneEventChoiceOnce(
  flags: ZoneEventFlags,
  eventId: string,
  effect: ZoneEventEffect | undefined,
  apply: (e: ZoneEventEffect) => void,
): boolean {
  if (!claimZoneEvent(flags, eventId, 'claimed')) return false;
  if (effect) apply(effect);
  return true;
}
