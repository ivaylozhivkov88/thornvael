import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { activeWorldExits, ensureConnectedWorldExits } from '../src/connected-world';
import { loadDoc } from '../src/mapdoc';

/**
 * A-06: Act I is one stitched page, so the roads between missions are the authored zone
 * doors. Synthesised edge exits landed outside every zone (m02 spans x 188..350 of an
 * 844-wide map) and no mission had a walkable way forward.
 */

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const world = loadDoc(
  JSON.parse(readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8')),
).doc;

describe('A-06 stitched act world exits', () => {
  const exits = ensureConnectedWorldExits(world, campaign, 'm02-whispers-in-the-fen');

  it('builds exits from the authored zone doors, not the map edges', () => {
    expect(exits.length).toBeGreaterThan(10);
    expect(exits.every((e) => e.label?.startsWith('Road to '))).toBe(true);
    // The old synthetic exits sat at the map border (x=2 / x=w-3), inside no zone.
    expect(exits.some((e) => e.x === 2 || e.x === world.w - 3)).toBe(false);
  });

  it('m02 -> m03 targets the m03 node and arrives on its reciprocal door', () => {
    const exit = exits.find((e) => e.x === 270 && e.y === 424);
    expect(exit).toBeTruthy();
    expect(exit?.targetMap).toBe('m03-nightfall-at-ravenwatch');
    expect(exit?.targetX).toBe(259);
    expect(exit?.targetY).toBe(424);
  });

  it('m02 -> m01-warcamp leads back to the m01 node', () => {
    const back = exits.find((e) => e.x === 349 && e.y === 424);
    expect(back?.targetMap).toBe('m01-blood-at-the-ford');
  });

  it('the town gate door targets the town node', () => {
    const town = exits.find((e) => e.x === 66 && e.y === 21);
    expect(town?.targetMap).toBe('town-thornwick');
  });

  it('the town node exposes the outbound road at the authored gate', () => {
    const townExits = activeWorldExits(world, campaign, 'town-thornwick');
    expect(townExits.find((e) => e.x === 55 && e.y === 21)).toMatchObject({
      targetMap: 'm01-blood-at-the-ford',
      targetX: 66,
      targetY: 21,
    });
  });

  it('does not override an authored exits list', () => {
    const authored = [{ ...exits[0], targetMap: 'custom' }];
    expect(ensureConnectedWorldExits({ ...world, exits: authored }, campaign, 'm02-whispers-in-the-fen')).toBe(
      authored,
    );
  });

  it('treats an empty authored exits list as unauthored (act1-world ships exits: [])', () => {
    expect(world.exits).toEqual([]);
    expect(activeWorldExits(world, campaign, 'm02-whispers-in-the-fen')).toEqual(exits);
    // A non-empty authored list still wins.
    const authored = [{ ...exits[0], targetMap: 'custom' }];
    expect(activeWorldExits({ ...world, exits: authored }, campaign, 'm02-whispers-in-the-fen')).toBe(
      authored,
    );
  });
});
