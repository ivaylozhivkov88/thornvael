import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { itemId } from '../src/sim/items';
import { zoneBarks } from '../src/zone-barks';
import {
  buildZoneContent,
  type EnemyBark,
  type LoreBook,
  type ZoneEvent,
  type ZoneLocation,
} from '../src/zone-content';

const read = <T>(path: string): T =>
  JSON.parse(readFileSync(resolve(__dirname, '..', path), 'utf8')) as T;

const ZONES = ['m01-outskirts', 'm01-willows', 'm01-ford', 'm01-granary'] as const;
const ELITES = [
  'volt-stalker-krazak',
  'frostquill-skara',
  'bramblefist-oakhulk',
  'pyre-chanter-malgath',
] as const;

const content = buildZoneContent({
  events: read<ZoneEvent[]>('public/data/content/random-events.json'),
  locations: [
    ...read<ZoneLocation[]>('public/data/content/map-locations-2.json'),
    ...read<ZoneLocation[]>('public/data/content/map-locations-3.json'),
  ],
  barks: read<EnemyBark[]>('public/data/content/enemy-barks.json'),
  books: read<LoreBook[]>('public/data/content/lore-books.json'),
});

describe('zone-bound content packs', () => {
  it('binds a random event to every opening zone', () => {
    for (const zone of ZONES) {
      const event = content.events.get(zone);
      expect(event, zone).toBeDefined();
      expect(event!.text.trim().length).toBeGreaterThan(40);
      expect(event!.choices?.length ?? 0).toBeGreaterThanOrEqual(2);
    }
  });

  it('binds a discoverable location to every opening zone', () => {
    for (const zone of ZONES) {
      const locations = content.locations.get(zone) ?? [];
      expect(locations.length, zone).toBeGreaterThan(0);
      expect(locations[0]!.discovered_line?.trim().length ?? 0).toBeGreaterThan(20);
    }
  });

  it('binds a lore book found in every opening zone', () => {
    for (const zone of ZONES) {
      const books = content.books.get(zone) ?? [];
      expect(books.length, zone).toBeGreaterThan(0);
      expect(books[0]!.act).toBe(1);
      expect(books[0]!.text.trim().split(/\s+/).length).toBeGreaterThan(50);
    }
  });

  it('keys the four named elite barks by their super-unique ids', () => {
    for (const elite of ELITES) {
      const bark = content.barks.get(elite);
      expect(bark, elite).toBeDefined();
      expect(bark!.aggro?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(bark!.hurt?.length ?? 0).toBeGreaterThanOrEqual(1);
    }
  });

  it('only uses supported random-event effect keys and real items', () => {
    const allowed = new Set(['gold', 'xp', 'hp', 'item', 'flag']);
    for (const [zone, event] of content.events) {
      for (const choice of event.choices ?? []) {
        expect(choice.effect, `${zone}/${event.id}`).toBeDefined();
        for (const key of Object.keys(choice.effect!)) {
          expect(allowed.has(key), `${zone}/${event.id}: ${key}`).toBe(true);
        }
        if (choice.effect!.item) {
          expect(itemId(choice.effect!.item), choice.effect!.item).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('gives every opening zone two entry bark lines', () => {
    for (const zone of ZONES) {
      const lines = zoneBarks(zone);
      expect(lines.length, zone).toBeGreaterThanOrEqual(2);
      for (const line of lines) expect(line.trim().length).toBeGreaterThan(20);
    }
  });
});
