import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { iconForItemDef } from '../src/codex';
import badItemIcons from '../src/data/bad-itemicons.json';
import iconAliases from '../src/data/item-icon-aliases.json';
import ownItemIcons from '../src/own-item-icons.json';
import { Ik, ITEMS } from '../src/sim/items';

interface SheetEntry {
  sheet: number;
  cell: number;
  name: string;
  slug: string;
  key: 'green' | 'magenta';
  kind?: string;
}
interface SheetFixture {
  totalCells: number;
  wiredCount: number;
  gearKeptCount: number;
  wired: SheetEntry[];
  gearKept: SheetEntry[];
}

const fixture = JSON.parse(readFileSync('tests/icons-gemini-sheets-1-5.fixture.json', 'utf8')) as SheetFixture;
const BAD = new Set<string>(badItemIcons);
const OWN = new Set<string>(ownItemIcons);
const ALIASES = iconAliases.aliases as Record<string, string>;
/** Pre-existing CB7 doll-cut staves (sheets 4-5 gear cells only share their slugs; they were not wired). */
const LEGACY_GEAR_OWN_SLUGS = new Set(['oak-staff', 'thorn-staff', 'ash-staff', 'rune-staff', 'star-staff']);
const assets = JSON.parse(readFileSync('assets.json', 'utf8')) as {
  assets: { path: string; license: string; source?: string; note?: string }[];
};
const assetByPath = new Map(assets.assets.map((a) => [a.path, a]));
const wiki = JSON.parse(readFileSync('src/wiki/data/index.json', 'utf8')) as {
  entries: { t: string; n: string; img?: { src: string } }[];
};

/**
 * Gemini 16-per-sheet batch 1-5 (2026-12-19): 5 sheets x 16 cells = 80 painted icons.
 * 58 non-gear cells (8 potions, 10 tomes, 40 scrolls = all 50 spell items) are wired in
 * inventory/shop/wiki/codex. The 22 gear cells (weapons) are NOT wired: gear keeps its
 * existing icon (= doll layer / approved gear art, CB7 rule).
 */
describe('Gemini item icon sheets 1-5 (58 non-gear icons wired, sweeps all 50 spells)', () => {
  it('maps every cell of all 5 sheets exactly once (58 wired + 22 gear kept)', () => {
    expect(fixture.wired).toHaveLength(58);
    expect(fixture.gearKept).toHaveLength(22);
    expect(fixture.wired.length + fixture.gearKept.length).toBe(fixture.totalCells);
    expect(fixture.totalCells).toBe(80);
    const cells = new Set<string>();
    for (const e of [...fixture.wired, ...fixture.gearKept]) {
      expect(e.sheet, e.name).toBeGreaterThanOrEqual(1);
      expect(e.sheet, e.name).toBeLessThanOrEqual(5);
      expect(e.cell, e.name).toBeGreaterThanOrEqual(1);
      expect(e.cell, e.name).toBeLessThanOrEqual(16);
      expect(e.cell, e.name).toBe(((e.cell - 1) % 4) + 1 + 4 * Math.floor((e.cell - 1) / 4));
      const key = `${e.sheet}:${e.cell}`;
      expect(cells.has(key), `duplicate sheet/cell ${key}`).toBe(false);
      cells.add(key);
    }
    expect(cells.size).toBe(80);
    expect(fixture.wired.map((e) => e.name).length).toBe(new Set(fixture.wired.map((e) => e.name)).size);
  });

  it('wires all 58 non-gear cells: own registry, not BAD, runtime/shop/codex icon, wiki icon, provenance', () => {
    for (const e of fixture.wired) {
      const def = ITEMS.find((d) => d.name === e.name);
      expect(def, e.name).toBeDefined();
      expect(def!.kind, e.name).not.toBe(Ik.Gear);
      expect(existsSync(`public/itemicons/${e.slug}.png`), `${e.slug}.png missing`).toBe(true);
      expect(OWN.has(e.slug), `${e.slug} missing from own-item-icons.json`).toBe(true);
      expect(BAD.has(e.slug), `${e.slug} still in bad-itemicons.json`).toBe(false);
      // iconForItemDef drives inventory, shop, tooltips and codex through itemIconEl/iconForItemDef.
      expect(iconForItemDef(def!), e.name).toBe(`itemicons/${e.slug}.png`);
      const wikiEntry = wiki.entries.find((x) => x.t === 'item' && x.n === e.name);
      expect(wikiEntry, `${e.name} missing from wiki data`).toBeDefined();
      expect(wikiEntry!.img?.src, `${e.name} wiki icon`).toBe(`itemicons/${e.slug}.png`);
      const asset = assetByPath.get(`public/itemicons/${e.slug}.png`);
      expect(asset, `${e.slug} provenance missing`).toBeDefined();
      expect(asset!.license, e.slug).toBe('own');
      expect(asset!.source, e.slug).toContain('Gemini item icon sheet');
      expect(asset!.note, e.slug).toContain(`sheet ${e.sheet} cell ${e.cell}: ${e.name}`);
    }
    // All 50 learnable spell items (40 scrolls + 10 tomes) plus 8 potions now have their own art.
    const nonGear = fixture.wired.map((e) => ITEMS.find((d) => d.name === e.name)!);
    expect(nonGear.filter((d) => d.kind === Ik.Potion)).toHaveLength(8);
    expect(fixture.wired.filter((e) => e.slug.startsWith('scroll-of-')).length).toBe(40);
    expect(fixture.wired.filter((e) => e.slug.startsWith('tome-of-')).length).toBe(10);
  });

  it('every wired icon is a 128x128 RGBA PNG with transparent corners, no key-coloured fringe, and alpha', async () => {
    for (const e of fixture.wired) {
      const path = `public/itemicons/${e.slug}.png`;
      const buf = readFileSync(path);
      expect(buf.subarray(1, 4).toString('ascii'), path).toBe('PNG');
      expect(buf.readUInt32BE(16), `${path} width`).toBe(128);
      expect(buf.readUInt32BE(20), `${path} height`).toBe(128);
      expect(buf[25], `${path} colour type`).toBe(6); // RGBA
      const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect(info.channels, path).toBe(4);
      const w = info.width;
      const h = info.height;
      const at = (x: number, y: number, c: number) => data[(y * w + x) * 4 + c]!;
      let transparent = 0;
      let opaque = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const a = at(x, y, 3);
          if (a <= 20) transparent++;
          else opaque++;
        }
      }
      expect(transparent, `${path} transparent background`).toBeGreaterThan(128 * 128 * 0.3);
      expect(opaque, `${path} visible item`).toBeGreaterThan(500);
      // The 8x8 outer corner blocks (the 8 px pad around the bbox-fitted icon) must be transparent.
      for (const [cx, cy] of [[0, 0], [w - 8, 0], [0, h - 8], [w - 8, h - 8]] as const) {
        let cornerOpaque = 0;
        for (let y = cy; y < cy + 8; y++) for (let x = cx; x < cx + 8; x++) if (at(x, y, 3) > 20) cornerOpaque++;
        expect(cornerOpaque, `${path} corner ${cx},${cy}`).toBe(0);
      }
      // Edge band (3 px inside the silhouette) must carry zero key-coloured fringe.
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (at(x, y, 3) <= 20) continue;
          let nearClear = false;
          for (let dy = -2; dy <= 2 && !nearClear; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx < 0 || ny < 0 || nx >= w || ny >= h || at(nx, ny, 3) <= 20) {
                nearClear = true;
                break;
              }
            }
          }
          if (!nearClear) continue;
          const r = at(x, y, 0);
          const g = at(x, y, 1);
          const b = at(x, y, 2);
          // Chroma dominance > 45: a real key-coloured fringe (the lime potion's own glass edge is < 45).
          if (e.key === 'green') expect(g - Math.max(r, b) > 45 && g > 100, `${path} green fringe at ${x},${y}`).toBe(false);
          else expect(Math.min(r, b) - g > 45 && r > 100 && b > 100, `${path} magenta fringe at ${x},${y}`).toBe(false);
        }
      }
      // Global bright key-colour check (elixir-of-agility is a lime potion by design; only a tiny highlight passes).
      let keyPixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        const a = data[i + 3]!;
        if (a <= 20) continue;
        if (e.key === 'green') {
          if (g > 130 && g > r * 1.4 && g > b * 1.4) keyPixels++;
        } else if (r > 130 && b > 130 && g < 0.45 * Math.min(r, b)) keyPixels++;
      }
      expect(keyPixels, `${path} retains ${keyPixels} bright ${e.key} pixels`).toBeLessThanOrEqual(e.slug === 'elixir-of-agility' ? 16 : 0);
    }
  });

  it('does not replace gear icons: weapons in sheets 4-5 keep the existing doll/approved art', () => {
    const gear = fixture.gearKept;
    expect(gear).toHaveLength(22);
    const byName = new Map(ITEMS.map((d) => [d.name, d]));
    // CB7 doll-cut staves stay as their doll-derived icons.
    const staves: Record<string, string> = {
      'Oak Staff': 'itemicons/oak-staff.png',
      'Thorn Staff': 'itemicons/thorn-staff.png',
      'Ash Staff': 'itemicons/ash-staff.png',
      'Rune Staff': 'itemicons/rune-staff.png',
      'Star Staff': 'itemicons/star-staff.png',
    };
    for (const [name, icon] of Object.entries(staves)) {
      const def = byName.get(name);
      expect(def, name).toBeDefined();
      expect(iconForItemDef(def!), name).toBe(icon);
      expect(assetByPath.get(`public/itemicons/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`)?.note, name).not.toContain('Gemini sheet');
    }
    // Other weapon families keep their approved gear icon, and no gear cell was re-provenanced to this batch.
    for (const e of gear) {
      const asset = assetByPath.get(`public/itemicons/${e.slug}.png`);
      expect(asset?.note ?? '', `${e.name} gear png was re-provenanced`).not.toContain('Gemini sheet');
    }
    expect(iconForItemDef(byName.get('Rusty Sword')!)).toBe('itemicons/tvitem-border-picket-broadsword.png');
    expect(iconForItemDef(byName.get('Adamantium Needle')!)).toBe('itemicons/tvitem-canva-dirk.png');
    expect(iconForItemDef(byName.get('Woodcutter Handaxe')!)).toBe('itemicons/tvitem-redmarsh-reavers-cleaver.png');
    expect(iconForItemDef(byName.get('Whispering Dirk of the Fen-Strider')!)).toBe('itemicons/tvitem-canva-dirk.png');
  });

  it('WIRE5: none of the 22 gear cells is wired as a separate icon (no alias, no new own slug, no Gemini provenance)', () => {
    const gear = fixture.gearKept;
    const gearSlugs = new Set(gear.map((e) => e.slug));
    const gearNames = new Set(gear.map((e) => e.name));
    const byName = new Map(ITEMS.map((d) => [d.name, d]));

    // No gear cell from sheets 4-5 is reachable through item-icon-aliases.json (neither as key nor as target).
    for (const [from, to] of Object.entries(ALIASES)) {
      expect(gearNames.has(from), `gear cell ${from} must not have an alias`).toBe(false);
      expect(gearSlugs.has(to), `alias ${from} must not point at gear cell ${to}`).toBe(false);
    }

    for (const e of gear) {
      // Only the 5 pre-existing CB7 doll-cut staves may share a slug with own-item-icons.json.
      if (OWN.has(e.slug)) {
        expect(LEGACY_GEAR_OWN_SLUGS.has(e.slug), `${e.name} gear cell was added to own-item-icons.json`).toBe(true);
        const ownAsset = assetByPath.get(`public/itemicons/${e.slug}.png`);
        expect(ownAsset?.note ?? '', `${e.name} own icon provenance`).toContain('CB7');
        expect(ownAsset?.note ?? '', `${e.name} own icon provenance`).not.toContain('Gemini');
      }
      const def = byName.get(e.name);
      expect(def, e.name).toBeDefined();
      // Whatever icon the gear item resolves to must come from legacy/approved art, never from this sheet batch.
      const icon = iconForItemDef(def!);
      const iconAsset = assetByPath.get(`public/${icon}`);
      const provenance = `${iconAsset?.source ?? ''} ${iconAsset?.note ?? ''}`;
      expect(provenance, `${e.name} now resolves to a Gemini sheet icon (${icon})`).not.toMatch(/item icon sheet|Gemini sheet/i);
    }

    // The Gemini-sheet batch in assets.json is exactly the 58 wired non-gear cells, all from sheets 1-5;
    // nothing from gear cells or the pending sheets 6-12 has been added.
    const geminiAssets = assets.assets.filter((a) => /Gemini sheet/i.test(a.note ?? ''));
    expect(geminiAssets).toHaveLength(58);
    const geminiSlugs = geminiAssets.map((a) => a.path.replace(/^public\/itemicons\//, '').replace(/\.png$/, '')).sort();
    expect(geminiSlugs).toEqual(fixture.wired.map((e) => e.slug).sort());
    for (const a of geminiAssets) {
      const m = /^Gemini sheet (\d+) cell (\d+): (.+)$/.exec(a.note ?? '');
      expect(m, `${a.path} provenance note`).not.toBeNull();
      expect(Number(m![1]), `${a.path} sheet`).toBeGreaterThanOrEqual(1);
      expect(Number(m![1]), `${a.path} sheet`).toBeLessThanOrEqual(5);
      expect(gearNames.has(m![3]!), `${a.path} is a gear cell`).toBe(false);
    }
  });
});
