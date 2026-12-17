import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Q28: the boss-telegraph art group was the only tracked non-doll art class a
 * naive corpus scan flagged as unreferenced — it is wired through
 * public/boss-telegraphs/index.json + the loader in src/sprites/boss-telegraphs.ts
 * (fetch index, then one <img> per entry). This guard pins both directions:
 * every index entry exists on disk, and every PNG under a boss directory is
 * listed in the index (no silent orphans either way). The full Q28 inventory
 * (1367 tracked non-doll files, all wired; doll layers excluded) is in
 * .planning/q28/REPORT.md.
 */

const ROOT = resolve(__dirname, '..');
const TELE_DIR = resolve(ROOT, 'public/boss-telegraphs');

interface TelegraphIndex {
  bosses: Record<string, Record<string, { image: string }>>;
}

function loadIndex(): TelegraphIndex {
  return JSON.parse(readFileSync(resolve(TELE_DIR, 'index.json'), 'utf8')) as TelegraphIndex;
}

describe('Q28: boss telegraph art is wired through index + loader', () => {
  it('every index entry points at a real file', () => {
    const index = loadIndex();
    const failures: string[] = [];
    for (const [boss, shapes] of Object.entries(index.bosses)) {
      for (const [shape, entry] of Object.entries(shapes)) {
        if (!existsSync(resolve(TELE_DIR, entry.image))) failures.push(`${boss}/${shape}: ${entry.image} missing on disk`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('every PNG under a boss directory is listed in the index (no orphans)', () => {
    const index = loadIndex();
    const listed = new Set(Object.values(index.bosses).flatMap((shapes) => Object.values(shapes).map((e) => e.image)));
    const failures: string[] = [];
    for (const boss of readdirSync(TELE_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
      for (const file of readdirSync(resolve(TELE_DIR, boss))) {
        if (!file.endsWith('.png')) continue;
        if (!listed.has(`${boss}/${file}`)) failures.push(`${boss}/${file}: on disk but not in index.json`);
      }
    }
    expect(failures).toEqual([]);
    // The four act bosses × four shapes from the inventory finding stay complete.
    expect(Object.keys(index.bosses).sort()).toEqual(['ashkarath', 'gorrathul', 'morvessa', 'vesperion']);
    for (const boss of Object.keys(index.bosses)) {
      expect(Object.keys(index.bosses[boss]).sort()).toEqual(['cone', 'glyph', 'line', 'ring']);
    }
  });

  it('the runtime loader consumes the index (source pin)', () => {
    const loader = readFileSync(resolve(ROOT, 'src/sprites/boss-telegraphs.ts'), 'utf8');
    expect(loader).toContain('boss-telegraphs/index.json');
    expect(loader).toContain('boss-telegraphs/${entry.image}');
    const overlay = readFileSync(resolve(ROOT, 'src/render/atlas-overlays.ts'), 'utf8');
    expect(overlay).toContain('bossTelegraphArt');
  });
});
