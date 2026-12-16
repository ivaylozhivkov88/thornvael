import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const text = (p: string) => readFileSync(resolve(ROOT, p), 'utf8');
const index = JSON.parse(text('src/wiki/data/index.json')) as {
  entries: { t: string }[];
  counts: Record<string, number>;
};

describe('T-042 piece 6: internal status badge and category counts on the wiki home', () => {
  it('App sidebar marks the wiki as internal and not ready; home lists counts per category', () => {
    const app = text('src/wiki/App.tsx');
    expect(app).toMatch(/Internal wiki · Status: not ready/);
    expect(app).toMatch(/wiki-internal-status/);
    const home = text('src/wiki/HomePage.tsx');
    expect(home).toMatch(/Entries by Category/);
    expect(home).toMatch(/Internal build · Status: not ready/);
    expect(home).toMatch(/wiki-counts-grid/);
    const css = text('src/wiki/wiki.css');
    expect(css).toMatch(/\.wiki-internal-status\b/);
    expect(css).toMatch(/\.wiki-counts-grid\b/);
    expect(css).toMatch(/\.wiki-count-chip\b/);
  });

  it('index counts add up to the indexed entries and cover every entry type', () => {
    const cats = Object.keys(index.counts);
    expect(cats.length).toBeGreaterThanOrEqual(19);
    const sum = Object.values(index.counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(index.entries.length);
    const types = new Set(index.entries.map((e) => e.t));
    const typeToCat: Record<string, string> = {
      achievement: 'achievements',
      affix: 'affixes',
      bestiary: 'bestiary',
      biome: 'biomes',
      city: 'cities',
      class: 'classes',
      gem: 'gems',
      glossary: 'glossary',
      item: 'items',
      lore: 'lore',
      map: 'maps',
      merc: 'mercs',
      mission: 'missions',
      region: 'regions',
      set: 'sets',
      skill: 'skills',
      spell: 'spells',
      tip: 'tips',
      unique: 'uniques',
    };
    for (const t of types) expect(index.counts[typeToCat[t]], t).toBeGreaterThan(0);
  });
});
