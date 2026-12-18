import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { sceneryShadowKind } from '../src/terrain';

const root = resolve(__dirname, '..');

/** Magenta chroma-key residue: both red and blue far above green. */
async function magentaPixels(rel: string): Promise<number> {
  const { data, info } = await sharp(resolve(root, rel))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!;
    const g = data[i + 1]!;
    const b = data[i + 2]!;
    const a = data[i + 3]!;
    if (a > 20 && Math.min(r, b) - g > 30) n++;
  }
  void info;
  return n;
}

describe('Q171 world atlas despill', () => {
  const atlases = [
    'public/objects/nature-props.png',
    'public/props-story/props-story.png',
    'public/objects/wave3-objects.png',
    'public/objects/objects.png',
    'public/art-wave3/city-buildings.png',
    'public/props-wave2/props-wave2.png',
  ];
  for (const atlas of atlases) {
    it(`${atlas} has no magenta fringe pixels`, async () => {
      expect(await magentaPixels(atlas)).toBe(0);
    });
  }
});

describe('Q171 scenery cast shadows', () => {
  it('only real buildings get a building shadow/AO', () => {
    expect(sceneryShadowKind('camp/canvas-tent')).toBe('building');
    expect(sceneryShadowKind('ruins/crumbled-wall')).toBe('building');
    expect(sceneryShadowKind('story/granary')).toBe('building');
    expect(sceneryShadowKind('house/0')).toBe('building');
  });
  it('trees use their atlas-baked contact shadow (no detached procedural oval)', () => {
    expect(sceneryShadowKind('nature/oak')).toBeNull();
    expect(sceneryShadowKind('nature/pine')).toBeNull();
    expect(sceneryShadowKind('nature/dead-tree')).toBeNull();
    expect(sceneryShadowKind('desert/palm-a')).toBeNull();
    expect(sceneryShadowKind('tree/0')).toBeNull();
  });
  it('small story props, rocks, camp clutter and ground decor cast no giant ovals', () => {
    for (const frame of [
      'story/cairn',
      'story/ledger',
      'story/strongbox',
      'story/well',
      'story/bone-totem',
      'story/boundary-obelisk',
      'nature/bush',
      'nature/campfire',
      'nature/rock',
      'rocks/mossy-crag',
      'rocks/granite-boulder',
      'ruins/altar-slab',
      'bones/ribcage',
      'props/fence-wood',
      'camp/supply-crates',
    ]) {
      expect(sceneryShadowKind(frame)).toBeNull();
    }
  });
});

describe('Q171 unit shadows only under visible units', () => {
  it('skips sim.hidden units (no detached black ovals on empty grass)', () => {
    const src = readFileSync(resolve(root, 'src/unit-shadows.ts'), 'utf8');
    expect(src).toMatch(/sim\.cb\.hp\[i\] <= 0 \|\| sim\.hidden\[i\]/);
  });
});

describe('Q171 champion select cutouts', () => {
  const portraits = [
    'portrait-warrior-m.png',
    'portrait-warrior-f.png',
    'portrait-mage-m.png',
    'portrait-mage-f.png',
    'portrait-archer-m.png',
    'portrait-archer-f.png',
    'portrait-necromancer.png',
    'portrait-necromancer-f.png',
  ];
  for (const file of portraits) {
    it(`${file} is a transparent cutout (not a gray rectangle)`, async () => {
      const path = resolve(root, 'public/townart', file);
      expect(existsSync(path)).toBe(true);
      const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let transparent = 0;
      let total = 0;
      for (let i = 0; i < data.length; i += 4) {
        total++;
        if (data[i + 3]! < 20) transparent++;
      }
      expect(transparent / total).toBeGreaterThan(0.4);
      // all four corners fully transparent
      const corner = (x: number, y: number): number => data[(y * info.width + x) * 4 + 3]!;
      expect(corner(0, 0)).toBe(0);
      expect(corner(info.width - 1, 0)).toBe(0);
      expect(corner(0, info.height - 1)).toBe(0);
      expect(corner(info.width - 1, info.height - 1)).toBe(0);
    });
  }
});

describe('Q171 UI layering and cutscene art', () => {
  const css = readFileSync(resolve(root, 'src/style.css'), 'utf8');
  it('hides the narrator dialogue overlay and dispatch subtitle strip while the inventory/stats sheet is open', () => {
    expect(css).toMatch(/body:has\(#sheet:not\(\[hidden\]\)\)\s+#gothic-dialogue/);
    expect(css).toMatch(/body:has\(#sheet:not\(\[hidden\]\)\)\s+#mission-dispatch/);
    const sheetRule = css.slice(css.indexOf('body:has(#sheet:not([hidden])) #gothic-dialogue'));
    expect(sheetRule).toMatch(/visibility:\s*hidden/);
    // #mission-dispatch is appended with inline z-index 34; the sheet is 16, so it must be hidden.
    const missionUi = readFileSync(resolve(root, 'src/missionui.ts'), 'utf8');
    expect(missionUi).toContain('z-index:34');
  });
  it('cutscene art uses the full modern slide (no 190px max-height letterbox)', () => {
    const artBlock = css.slice(css.indexOf('#shell .sh-slideshow-art svg'));
    const imgBlock = artBlock.slice(0, artBlock.indexOf('}', artBlock.indexOf('.sh-slideshow-img')));
    expect(imgBlock).not.toMatch(/max-height:\s*190px/);
  });
  it('loading scenes all point at modern slide art that exists', () => {
    const src = readFileSync(resolve(root, 'src/loadingscreen.ts'), 'utf8');
    const paths = [...src.matchAll(/src:\s*'([^']+)'/g)].map((m) => m[1]!);
    expect(paths.length).toBeGreaterThanOrEqual(12);
    for (const rel of paths) {
      expect(rel.startsWith('art/slides/slide_')).toBe(true);
      expect(existsSync(resolve(root, 'public', rel))).toBe(true);
    }
  });
});
