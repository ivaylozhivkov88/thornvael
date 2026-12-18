import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { iconForItemDef } from '../src/codex';
import generated from '../src/data/generated-item-icons.json';
import bad from '../src/data/bad-itemicons.json';
import { Ik, ITEMS } from '../src/sim/items';

describe('generated item icon fallbacks', () => {
  it('uses a dedicated approved icon when present, otherwise an available generated illustration for every shipped item', () => {
    for (const item of ITEMS) {
      const icon = iconForItemDef(item);
      const slug = item.name.toLowerCase().replace(/['']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const dedicated = existsSync(`public/itemicons/${slug}.png`) && !bad.includes(slug);
      // Non-gear (potions, scrolls, tomes) uses its dedicated approved raster icon when present,
      // otherwise the approved shared fallback — never the code-drawn SVG or a BAD/old placeholder.
      if (item.kind !== Ik.Gear) {
        if (dedicated) expect(icon, item.name).toBe(`itemicons/${slug}.png`);
        else expect(icon, item.name).toBe('itemicons/sh-material.png');
        expect(bad).not.toContain('sh-material');
        expect(existsSync(`public/${icon}`), item.name).toBe(true);
        continue;
      }
      if (dedicated) expect(icon, item.name).toBe(`itemicons/${slug}.png`);
      else expect(icon, item.name).toMatch(/^itemicons\/[a-z0-9-]+\.png$/);
      expect(existsSync(`public/${icon}`), item.name).toBe(true);
    }
  });

  it('covers the bad-icon list and registers all 54 generated images with provenance', () => {
    const assets = JSON.parse(readFileSync('assets.json', 'utf8')) as { assets: { path: string; source?: string; note?: string }[] };
    const registered = new Map(assets.assets.map((asset) => [asset.path, asset]));
    for (const item of ITEMS) {
      const id = item.name.toLowerCase().replace(/['']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (item.kind === Ik.Gear && !bad.includes(id)) continue;
      const icon = iconForItemDef(item);
      expect(icon, item.name).toMatch(/^itemicons\/[a-z0-9-]+\.png$/);
      expect(bad, `${item.name} -> ${icon}`).not.toContain(icon.replace(/^itemicons\/(.+)\.png$/, '$1'));
    }
    expect(Object.keys(generated.byName)).toHaveLength(54);
    for (const file of Object.values(generated.byName)) {
      const asset = registered.get(`public/itemicons/${file}`);
      expect(asset?.source?.toLowerCase(), file).toContain('user-supplied generated');
      expect(asset?.note, file).toContain('tvitems-1125');
      expect(existsSync(`public/itemicons/${file}`), file).toBe(true);
    }
  });

  it('keeps obvious weapon and armor silhouettes out of unrelated fallback pools', () => {
    const unrelated = {
      shield: ['tvitem-customs-tower-steel-arbalest.png'],
      'armor-light': ['tvitem-muster-roll-ring-mail.png'],
      boots: ['tvitem-basalt-splitter-greaves.png', 'tvitem-crown-forged-greaves.png', 'tvitem-iron-wardens-greaves.png'],
      ring: ['tvitem-muster-roll-ring-mail.png'],
      bow: ['tvitem-drowned-belfry-yew-wand.png'],
      hood: ['tvitem-iron-wardens-visor.png'],
      axe: ['tvitem-waxed-fen-yew-bow.png'],
      charm: ['tvitem-insulated-brass-eyelet-gloves.png'],
      dagger: ['tvitem-redmarsh-reavers-cleaver.png'],
      spear: ['tvitem-redmarsh-reavers-cleaver.png'],
    } as const;

    for (const [category, filenames] of Object.entries(unrelated)) {
      for (const filename of filenames) expect((generated.byCategory as Record<string, string[]>)[category], `${category}: ${filename}`).not.toContain(filename);
    }
    expect(generated.byCategory.dagger).toEqual(['tvitem-canva-dirk.png']);
    expect(generated.byCategory.spear).toEqual(['tvitem-galvanic-assaying-staff.png']);
    for (const files of Object.values(generated.byCategory)) {
      for (const file of files) expect(existsSync(`public/itemicons/${file}`), file).toBe(true);
    }
  });

  it('ships keyed transparent 256px icons within the asset budget', async () => {
    let totalBytes = 0;
    for (const file of Object.values(generated.byName)) {
      const path = `public/itemicons/${file}`;
      totalBytes += statSync(path).size;
      const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect(info.width, file).toBeLessThanOrEqual(256);
      expect(info.height, file).toBeLessThanOrEqual(256);
      let keyedPixels = 0;
      let transparentPixels = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        const a = data[i + 3]!;
        if (g > 120 && g > r * 1.2 && g > b * 1.2 && a > 8) keyedPixels++;
        if (a < 8) transparentPixels++;
      }
      expect(keyedPixels, `${file} retains green screen pixels`).toBe(0);
      expect(transparentPixels, `${file} has transparent background`).toBeGreaterThan(0);
    }
    expect(totalBytes).toBeLessThan(6 * 1024 * 1024);
  });
});
