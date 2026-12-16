import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const css = readFileSync(resolve(ROOT, 'src/wiki/wiki.css'), 'utf8');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const items = read<{ tags?: { rarity?: string } }[]>('src/wiki/data/items.json');
const uniques = read<{ tags?: { rarity?: string } }[]>('src/wiki/data/uniques.json');
const gems = read<{ tags?: { rarity?: string } }[]>('src/wiki/data/gems.json');
const sets = read<{ tags?: { rarity?: string } }[]>('src/wiki/data/sets.json');

describe('T-042 piece 5: item icons carry a rarity tint for every shipped rarity class', () => {
  it('data uses exactly the tinted rarity classes', () => {
    const rarities = new Set<string>();
    for (const list of [items, uniques, gems, sets]) for (const e of list) if (e.tags?.rarity) rarities.add(e.tags.rarity);
    expect([...rarities].sort()).toEqual(['base', 'common', 'magic', 'normal', 'runeword', 'set', 'socket', 'unique']);
  });

  it('wiki.css tints card media icons and infobox icons for magic, base, normal, socket, runeword plus unique/set', () => {
    for (const r of ['unique', 'set', 'magic', 'base', 'normal', 'socket', 'runeword']) {
      expect(css, `${r} card`).toMatch(new RegExp(`\\.wiki-card\\.rarity-${r}\\b`));
      expect(css, `${r} infobox`).toMatch(new RegExp(`\\.wiki-infobox\\.rarity-${r}\\b`));
    }
    for (const r of ['magic', 'base', 'normal', 'socket', 'runeword']) {
      expect(css, `${r} icon glow`).toMatch(new RegExp(`rarity-${r}[^{]*\\.wiki-img[^{]*\\{[^}]*filter:\\s*drop-shadow`));
    }
  });
});
