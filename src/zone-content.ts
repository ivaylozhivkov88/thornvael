/**
 * Runtime loader for content packs that are bound to a world zone.
 *
 * Three shipped packs previously had no consumer: `random-events.json`,
 * `map-locations-*.json` and `enemy-barks.json`. This module fetches them once
 * at boot and indexes the small subset that carries a `zone` field, so the
 * continuous Act I world can surface them on zone entry / elite aggro.
 *
 * Only records that author a `zone` are reachable; records without one are
 * ignored, so the packs stay data-compatible with their wiki/tooling readers.
 */

export interface ZoneEventEffect {
  gold?: number;
  xp?: number;
  hp?: number;
  item?: string;
  flag?: string;
}

export interface ZoneEventChoice {
  label: string;
  outcome: string;
  effect?: ZoneEventEffect;
}

export interface ZoneEvent {
  id: string;
  act?: number;
  /** Zone id this event is bound to (e.g. `m01-ford`). */
  zone?: string;
  trigger?: string;
  text: string;
  choices?: ZoneEventChoice[];
}

export interface ZoneLocation {
  id: string;
  name: string;
  act?: number;
  /** Zone id this location is bound to. */
  zone?: string;
  region_hint?: string;
  blurb?: string;
  discovered_line?: string;
}

export interface EnemyBark {
  enemy: string;
  aggro?: string[];
  hurt?: string[];
  death?: string[];
}

export interface LoreBook {
  id: string;
  title: string;
  author?: string;
  act?: number;
  text: string;
  /** Zone id (or mission/location id) where the book is found. */
  found_in?: string;
}

export interface ZoneContent {
  /** First bound event per zone. */
  events: Map<string, ZoneEvent>;
  /** Bound locations per zone. */
  locations: Map<string, ZoneLocation[]>;
  /** Bark lines keyed by the unit family / super-unique id. */
  barks: Map<string, EnemyBark>;
  /** Lore books keyed by `found_in`. */
  books: Map<string, LoreBook[]>;
}

export interface ZoneContentPacks {
  events?: readonly ZoneEvent[];
  locations?: readonly ZoneLocation[];
  barks?: readonly EnemyBark[];
  books?: readonly LoreBook[];
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Build the zone index. Pure so tests can feed packs without the network. */
export function buildZoneContent(packs: ZoneContentPacks): ZoneContent {
  const events = new Map<string, ZoneEvent>();
  for (const event of packs.events ?? []) {
    if (!event.zone || events.has(event.zone)) continue;
    events.set(event.zone, event);
  }
  const locations = new Map<string, ZoneLocation[]>();
  for (const location of packs.locations ?? []) {
    if (!location.zone) continue;
    push(locations, location.zone, location);
  }
  const barks = new Map<string, EnemyBark>();
  for (const bark of packs.barks ?? []) {
    if (!bark.enemy) continue;
    barks.set(bark.enemy, bark);
  }
  const books = new Map<string, LoreBook[]>();
  for (const book of packs.books ?? []) {
    if (!book.found_in) continue;
    push(books, book.found_in, book);
  }
  return { events, locations, barks, books };
}

const EMPTY: ZoneContent = buildZoneContent({});

async function fetchPack<T>(base: string, file: string): Promise<T[]> {
  try {
    const r = await fetch(`${base}data/content/${file}`);
    if (!r.ok) return [];
    const data = (await r.json()) as unknown;
    return Array.isArray(data) ? (data as T[]) : [];
  } catch {
    return [];
  }
}

/** Fetch and index the zone-bound content packs. Never throws. */
export async function loadZoneContent(base: string): Promise<ZoneContent> {
  const [events, locations2, locations3, barks, books] = await Promise.all([
    fetchPack<ZoneEvent>(base, "random-events.json"),
    fetchPack<ZoneLocation>(base, "map-locations-2.json"),
    fetchPack<ZoneLocation>(base, "map-locations-3.json"),
    fetchPack<EnemyBark>(base, "enemy-barks.json"),
    fetchPack<LoreBook>(base, "lore-books.json"),
  ]);
  return buildZoneContent({
    events,
    locations: [...locations2, ...locations3],
    barks,
    books,
  });
}

/** The loaded zone content, or an empty index before boot finishes. */
let current: ZoneContent = EMPTY;
export const getZoneContent = (): ZoneContent => current;
export function setZoneContent(next: ZoneContent): void {
  current = next;
}
