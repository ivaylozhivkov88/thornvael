import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** WIRE6 guard: the 17 approved cross-sex mapped hand weapons in public/doll-test.html.
 * The mapping stays on purpose until Ivan generates art for the missing sex; this test
 * pins the exact list, the source-sex file, the absent own art and the valid anchor box. */

const HTML = readFileSync('public/doll-test.html', 'utf8');
const DATA = JSON.parse(/const DATA = (\s*\{.*?\});\r?\n/.exec(HTML)![1]!) as {
  items: Record<string, string[]>;
  bodies: Record<string, Record<string, Layer>>;
};
type Layer = {
  file: string;
  mappedFrom?: 'm' | 'f';
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  scale?: number;
};

/** key -> source sex whose art is reused on the other body. */
export const CROSS_SEX_MAPPED: ReadonlyArray<readonly ['warrior-m' | 'warrior-f', string, 'm' | 'f']> = [
  // female art reused on the male body (male has no own art)
  ['warrior-m', 'short_spear', 'f'],
  ['warrior-m', 'curved_dagger', 'f'],
  ['warrior-m', 'battle_hatchet', 'f'],
  ['warrior-m', 'spiked_mace', 'f'],
  ['warrior-m', 'war_sickle', 'f'],
  ['warrior-m', 'light_sword', 'f'],
  ['warrior-m', 'short_spear_2', 'f'],
  ['warrior-m', 'small_axe', 'f'],
  ['warrior-m', 'light_hammer', 'f'],
  ['warrior-m', 'war_club', 'f'],
  // male art reused on the female body (female has no own art)
  ['warrior-f', 'double_axe', 'm'],
  ['warrior-f', 'war_pick', 'm'],
  ['warrior-f', 'halberd', 'm'],
  ['warrior-f', 'flanged_mace', 'm'],
  ['warrior-f', 'knight_sword', 'm'],
  ['warrior-f', 'heavy_hammer', 'm'],
  ['warrior-f', 'tomahawk', 'm'],
];

const sexOf = (body: string) => (body.endsWith('-f') ? 'f' : 'm');

describe('WIRE6 cross-sex mapped weapons', () => {
  it('public/doll-test.html has exactly the 17 cross-sex mapped hand+weapon entries on the expected body', () => {
    const found: string[] = [];
    for (const [body, layers] of Object.entries(DATA.bodies)) {
      for (const [key, layer] of Object.entries(layers)) {
        if (!layer.mappedFrom) continue;
        found.push(`${body}|${key}|${layer.mappedFrom}`);
      }
    }
    const expected = CROSS_SEX_MAPPED.map(([body, name, from]) => `${body}|handweapon:${name}|${from}`).sort();
    expect(found.sort()).toEqual(expected);
    expect(found).toHaveLength(17);
    // every mapped name is in the approved 60-weapon list
    for (const [, name] of CROSS_SEX_MAPPED) expect(DATA.items.handweapon, name).toContain(name);
  });

  it('each mapping points at the source-sex file, the other sex own art is absent, and the anchor box is valid', () => {
    const bad: string[] = [];
    for (const [body, name, from] of CROSS_SEX_MAPPED) {
      const dstSex = sexOf(body);
      if (from === dstSex) bad.push(`${body} ${name}: mappedFrom equals own sex`);
      const layer = DATA.bodies[body]![`handweapon:${name}`]!;
      const src = `public/townart/doll-probe-limbs/batch-weapons/${from}/${name}.png`;
      const own = `public/townart/doll-probe-limbs/batch-weapons/${dstSex}/${name}.png`;
      if (layer.file !== `townart/doll-probe-limbs/batch-weapons/${from}/${name}.png`) bad.push(`${body} ${name}: file ${layer.file}`);
      if (!existsSync(src)) bad.push(`${body} ${name}: missing source ${src}`);
      if (existsSync(own)) bad.push(`${body} ${name}: own art already exists ${own} - mapping must be removed`);
      if (layer.x < 0 || layer.y < 0 || layer.x + layer.w > 100 || layer.y + layer.h > 100) bad.push(`${body} ${name}: anchor box out of canvas`);
      if (layer.w <= 0 || layer.h <= 0) bad.push(`${body} ${name}: empty size`);
      if ((layer.scale ?? 1) <= 0 || (layer.rot ?? 0) !== 0) bad.push(`${body} ${name}: unexpected scale/rot`);
      // anchored paperdoll art mirror: source sex has it, target sex does not yet
      const anchoredSrc = `public/townart/doll-anchored/${from}/melee-${name}--fit.png`;
      const anchoredOwn = `public/townart/doll-anchored/${dstSex}/melee-${name}--fit.png`;
      if (!existsSync(anchoredSrc)) bad.push(`${body} ${name}: missing anchored source ${anchoredSrc}`);
      if (existsSync(anchoredOwn)) bad.push(`${body} ${name}: anchored own art already exists ${anchoredOwn}`);
    }
    expect(bad).toEqual([]);
  });

  it('live src/doll-layers.json cross-sex anchored entries are only Blood-Drinker\'s Crescent on male layers; Colossus is not cross-sex', () => {
    const layers = JSON.parse(readFileSync('src/doll-layers.json', 'utf8')) as Record<string, Record<string, { dir?: string; file: string }>>;
    const cross: string[] = [];
    for (const [layer, entries] of Object.entries(layers)) {
      const sex = layer.split('-')[1];
      for (const [key, l] of Object.entries(entries)) {
        if (!l.dir?.startsWith('doll-anchored/')) continue;
        if (!l.dir.endsWith(`/${sex}`)) cross.push(`${layer}|${key}|${l.dir}/${l.file}`);
      }
    }
    const names = [...new Set(cross.map((c) => c.split('|')[1]))];
    expect(names).toEqual(["weapon:Blood-Drinker's Crescent"]);
    expect(cross).toHaveLength(4);
    for (const c of cross) {
      const [layer, , rel] = c.split('|');
      expect(layer!.endsWith('-m')).toBe(true);
      expect(rel).toBe('doll-anchored/f/melee-war_sickle--fit.png');
      expect(existsSync(`public/townart/${rel}`)).toBe(true);
      expect(existsSync('public/townart/doll-anchored/m/melee-war_sickle--fit.png')).toBe(false);
    }
    // Colossus uses claymore_v2 art present on both bodies -> not cross-sex
    for (const sex of ['m', 'f']) {
      expect(existsSync(`public/townart/doll-anchored/${sex}/melee-claymore_v2--fit.png`)).toBe(true);
      const l = layers[`warrior-${sex}`]!["weapon:Colossus of the Fallen Dynasty"]!;
      expect(l.dir).toBe(`doll-anchored/${sex}`);
    }
  });
});
