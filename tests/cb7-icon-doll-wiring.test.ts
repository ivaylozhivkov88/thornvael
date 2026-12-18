import './setup';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { iconForItemDef } from '../src/codex';
import { ITEMS } from '../src/sim/items';
import ownItemIcons from '../src/own-item-icons.json';
import badItemIcons from '../src/data/bad-itemicons.json';

type Cut = { item: string; slug: string; icon: string; source: string; sourceSha256: string; method: string; aliasBefore: string | null };
const fixture = JSON.parse(readFileSync('tests/cb7-icon-doll-wiring.fixture.json', 'utf8')) as Cut[];
const OWN = new Set<string>(ownItemIcons as string[]);
const BAD = new Set<string>(badItemIcons as string[]);

describe('CB7 gear icons are cut from the doll layers (icon = portrait item)', () => {
  it('fixture is the 23 cut icons', () => {
    expect(fixture).toHaveLength(23);
  });

  it('every cut icon resolves through iconForItemDef as itemicons/<slug>.png', () => {
    for (const c of fixture) {
      const def = ITEMS.find((d) => d.name === c.item);
      expect(def, c.item).toBeDefined();
      expect(iconForItemDef(def!), `${c.item} icon`).toBe(c.icon);
      expect(OWN.has(c.slug), `${c.slug} in own icons`).toBe(true);
      expect(BAD.has(c.slug), `${c.slug} not in bad icons`).toBe(false);
    }
  });

  it('every source doll layer exists and is byte-unchanged (read-only source)', () => {
    for (const c of fixture) {
      expect(existsSync(c.source), c.source).toBe(true);
      const sha = createHash('sha256').update(readFileSync(c.source)).digest('hex');
      expect(sha, `${c.item} source`).toBe(c.sourceSha256);
    }
  });

  it('every cut icon is a real 128x128 PNG', () => {
    for (const c of fixture) {
      const buf = readFileSync(`public/${c.icon}`);
      expect(buf.subarray(1, 4).toString('ascii'), c.icon).toBe('PNG');
      expect(buf.readUInt32BE(16), `${c.icon} width`).toBe(128);
      expect(buf.readUInt32BE(20), `${c.icon} height`).toBe(128);
    }
  });
});
