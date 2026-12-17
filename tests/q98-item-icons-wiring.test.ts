import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getGrailCatalog, hasOwnItemIcon, iconForItemDef } from '../src/codex';
import badItemIcons from '../src/data/bad-itemicons.json';
import ownItemIcons from '../src/own-item-icons.json';
import { ITEMS, type ItemDef } from '../src/sim/items';
import fixture from './q98-item-icons-wiring.fixture.json';

const ROOT = resolve(__dirname, '..');
const slug = (s: string) =>
  String(s)
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const iconFiles = new Set(
  readdirSync(resolve(ROOT, 'public/itemicons'))
    .filter((f) => f.endsWith('.png'))
    .map((f) => f.slice(0, -4)),
);
const bad = new Set<string>(badItemIcons);
const own = new Set<string>(ownItemIcons);
const usable = (n: string) => iconFiles.has(n) && !bad.has(n);
const dedicatedFiles = [...iconFiles].filter((n) => !/^tvitem-|^sh-|^(scroll-of|tome-of)/.test(n) && usable(n));

/** Own list entries that were already hidden by BAD_ICONS before Q98 (kept out of the runtime set). */
const LEGACY_OWN_BAD = [
  'gale-rigging-composite',
  'notarized-bone-awl-wand',
  'ruptured-spire-lens',
  'wardens-seal-wand',
  'whispering-dirk-of-the-fen-strider',
];

interface WikiEntryLite {
  t: string;
  id: string;
  n: string;
  img?: { src: string };
}

describe('Q98: approved item icon wiring (runtime + wiki)', () => {
  it('(a) every ITEMS def with a dedicated approved png resolves to exactly that png', () => {
    for (const item of ITEMS as readonly ItemDef[]) {
      const s = slug(item.name);
      if (!usable(s)) continue;
      expect(hasOwnItemIcon(item.name), item.name).toBe(true);
      expect(iconForItemDef(item), item.name).toBe(`itemicons/${s}.png`);
    }
  });

  it('(a2) every catalog unique/set piece with a dedicated approved png resolves to exactly that png', () => {
    const catalog = getGrailCatalog();
    const entries = catalog.filter((c) => c.tome === 'uniques' || c.tome === 'sets');
    for (const entry of entries) {
      const s = slug(entry.name);
      if (!usable(s)) continue;
      expect(entry.icon, entry.name).toBe(`itemicons/${s}.png`);
    }
  });

  it('(b) all matching dedicated pngs are registered in own-item-icons and no runtime icon uses a BAD png', () => {
    const catalog = getGrailCatalog();
    const catalogSlugs = new Set<string>();
    for (const item of ITEMS as readonly ItemDef[]) catalogSlugs.add(slug(item.name));
    for (const entry of catalog) catalogSlugs.add(slug(entry.name));

    const unwired = dedicatedFiles.filter((n) => catalogSlugs.has(n) && !own.has(n));
    expect(unwired).toEqual([]);

    expect([...own].filter((n) => !iconFiles.has(n)), 'own-item-icons entries without a png').toEqual([]);
    expect([...own].filter((n) => bad.has(n)).sort(), 'stale own/bad overlaps').toEqual([...LEGACY_OWN_BAD].sort());

    const badRuntime: string[] = [];
    for (const item of ITEMS as readonly ItemDef[]) {
      const m = /^itemicons\/(.+)\.png$/.exec(iconForItemDef(item));
      if (m && bad.has(m[1]!)) badRuntime.push(`${item.name} -> ${m[0]}`);
    }
    for (const entry of catalog) {
      const m = /^itemicons\/(.+)\.png$/.exec(entry.icon ?? '');
      if (m && bad.has(m[1]!)) badRuntime.push(`${entry.key} -> ${m[0]}`);
      // Q150: non-gear armory rows (potions/scrolls/tomes) draw the code-drawn itemIcon SVG from baseId.
      if (!entry.icon && (entry as { baseId?: number }).baseId !== undefined && entry.key.startsWith('armory:')) continue;
      expect(entry.icon && existsSync(resolve(ROOT, 'public', entry.icon)), `${entry.key} missing icon file`).toBe(true);
    }
    expect(badRuntime).toEqual([]);
  });

  it('(c) wiki data: 0 item/unique/set fallbacks when dedicated art exists, 0 BAD refs, all imgs exist', () => {
    const idx = JSON.parse(readFileSync(resolve(ROOT, 'src/wiki/data/index.json'), 'utf8')) as { entries: WikiEntryLite[] };
    const catalog = getGrailCatalog();
    const piecesBySet = new Map<string, string[]>();
    for (const c of catalog) {
      if (c.tome !== 'sets' || !c.setName) continue;
      const list = piecesBySet.get(c.setName) ?? [];
      list.push(c.name);
      piecesBySet.set(c.setName, list);
    }
    for (const e of idx.entries) {
      expect(e.img?.src, `${e.t}/${e.id} missing img`).toBeTruthy();
      expect(existsSync(resolve(ROOT, 'public', e.img!.src)), `${e.t}/${e.id} missing file ${e.img!.src}`).toBe(true);
      const m = /^itemicons\/(.+)\.png$/.exec(e.img!.src);
      if (m) expect(bad.has(m[1]!), `${e.t}/${e.id} points at BAD icon ${e.img!.src}`).toBe(false);
    }
    for (const e of idx.entries) {
      if (e.t === 'item' || e.t === 'unique') {
        const s = slug(e.n);
        if (usable(s)) expect(e.img?.src, `${e.t}/${e.id}`).toBe(`itemicons/${s}.png`);
      } else if (e.t === 'set') {
        const pieces = piecesBySet.get(e.n) ?? [];
        if (pieces.some((p) => usable(slug(p)))) {
          const m = /^itemicons\/(.+)\.png$/.exec(e.img?.src ?? '');
          expect(m != null && usable(m[1]!), `set/${e.id} should use a dedicated piece png, got ${e.img?.src}`).toBe(true);
        }
      }
    }
  });

  it('(d) truly missing dedicated art is pinned explicitly (not silently growing)', () => {
    const catalog = getGrailCatalog();
    const gearMissing = (ITEMS as readonly ItemDef[])
      .filter((d) => !usable(slug(d.name)))
      .map((d) => d.name)
      .sort();
    const uniqueMissing = catalog
      .filter((c) => c.tome === 'uniques' && !usable(slug(c.name)))
      .map((c) => c.name)
      .sort();
    const setMissing = catalog
      .filter((c) => c.tome === 'sets' && !usable(slug(c.name)))
      .map((c) => c.name)
      .sort();
    const catalogSlugs = new Set<string>([...(ITEMS as readonly ItemDef[]).map((d) => slug(d.name))]);
    for (const entry of catalog) catalogSlugs.add(slug(entry.name));
    const nonItemDedicated = dedicatedFiles.filter((n) => !own.has(n) && !catalogSlugs.has(n)).sort();

    expect(gearMissing).toEqual(fixture.gearMissing);
    expect(uniqueMissing).toEqual(fixture.uniqueMissing);
    expect(setMissing).toEqual(fixture.setMissing);
    expect(nonItemDedicated).toEqual(fixture.nonItemDedicated);

    // Snapshot sizes pinned for readability; changing art requires updating the fixture deliberately.
    expect(gearMissing).toHaveLength(197);
    expect(uniqueMissing).toHaveLength(8);
    expect(setMissing).toHaveLength(44);
    expect(nonItemDedicated).toHaveLength(67);
  });
});
