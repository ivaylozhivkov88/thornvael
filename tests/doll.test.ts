import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildDoll, dollLayerOrder, dollSet, dollSlotOf, GRIP_GLOVE_ORDER, LAYER_ORDER, lookFor, materialFilter, weaponKind, wornDoll } from '../src/doll';

describe('painted figure looks', () => {
  it('picks the fitted weapon layer for existing warrior items', () => {
    const set = dollSet(0, false)!;
    expect(lookFor(set, 0, 1, 'Recurve Bow')).toBe('weapon:Recurve Bow');
    expect(lookFor(set, 0, 1, 'Woodcutter Handaxe')).toBe('weapon:Woodcutter Handaxe');
    expect(lookFor(set, 0, 1, 'Heavy Morningstar')).toBe('weapon:Heavy Morningstar');
    expect(lookFor(set, 0, 1, 'Duelist Poignard')).toBe('weapon:Duelist Poignard');
    expect(lookFor(set, 0, 1, 'Flamberge')).toBe('weapon:Flamberge');
    expect(set.layers['weapon:Woodcutter Handaxe'].file).toBe('melee-hatchet--fit.png');
    expect(set.layers['weapon:Heavy Morningstar'].file).toBe('melee-mace--fit.png');
    expect(set.layers['weapon:Duelist Poignard'].file).toBe('melee-dagger--fit.png');
    expect(set.layers['weapon:Flamberge'].file).toBe('melee-claymore_v2--fit.png');
  });

  it('keeps the staff for mages', () => {
    expect(lookFor(dollSet(1, true)!, 0, 1, 'Amber Focus Wand')).toBe('weapon:Amber Focus Wand');
    expect(weaponKind('Oak Staff')).toBe('staff');
    expect(weaponKind("Boreal Frost-Weaver's Wand")).toBe('wand');
  });

  it('colours non-plate armour by material', () => {
    expect(materialFilter('Leather Jerkin')).not.toBe('');
    expect(materialFilter('Chain Mail')).not.toBe(materialFilter('Leather Jerkin'));
    expect(materialFilter('Plate Armor')).toBe('');
  });

  it('resolves unique paperdoll layers and generic shield/offhand kinds', () => {
    const warM = dollSet(0, false)!;
    const mageF = dollSet(1, true)!;
    expect(lookFor(warM, 3, 4, "Vok's Fissure-Plate")).toBe("armor:Vok's Fissure-Plate");
    expect(lookFor(warM, 4, 4, "Coal-Walker's Sabatons")).toBe("boots:Coal-Walker's Sabatons");
    expect(lookFor(warM, 2, 4, 'Greystone Parapet Helm')).toBe('helm:Greystone Parapet Helm');
    expect(lookFor(warM, 1, 4, 'Cinder-Crown Bulwark')).toBe('shield:Cinder-Crown Bulwark');
    expect(lookFor(warM, 0, 4, "Tollkeeper's Receipt")).toBe("weapon:Tollkeeper's Receipt");
    expect(lookFor(warM, 1, 2, 'Steel Kite Shield')).toBe('shield-kite');
    expect(lookFor(warM, 1, 2, 'Knight Shield')).toBe('shield-heater');
    expect(lookFor(warM, 1, 2, 'Iron Shield')).toBe('shield-round');
    expect(lookFor(mageF, 1, 4, "Tide-Scryer's Sphere")).toBe("offhand-mage:Tide-Scryer's Sphere");
    expect(lookFor(mageF, 1, 2, 'Astral Sphere')).toBe('offhand-mage-orb');
  });

  it('renders both left and right unique glove layers in wornDoll', () => {
    const prevDoc = globalThis.document;
    const created: Array<{ className: string; src: string; alt: string; style: { cssText: string }; children: unknown[]; append: (...n: unknown[]) => void; querySelectorAll: (s: string) => unknown[] }> = [];
    const makeEl = () => {
      const el = {
        className: '',
        src: '',
        alt: '',
        style: { cssText: '' },
        dataset: {} as Record<string, string>,
        children: [] as unknown[],
        append(...n: unknown[]) { el.children.push(...n); },
        querySelectorAll(sel: string) {
          const cls = sel.startsWith('.') ? sel.slice(1) : sel;
          return (el.children as Array<{ className: string }>).filter((c) => c.className === cls);
        },
      };
      created.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const warM = dollSet(0, false)!;
      const doll = wornDoll(warM, (slot) => (slot === 7 ? { name: "Bowyers' Horn Bracer", tier: 4 } : undefined), '/') as unknown as ReturnType<typeof makeEl>;
      const srcs = (doll.querySelectorAll('.doll-layer') as Array<ReturnType<typeof makeEl>>).map((el) => el.src);
      expect(srcs.some((s) => s.includes('gloves--bowyers-horn-bracer-l--warrior-m.png'))).toBe(true);
      expect(srcs.some((s) => s.includes('gloves--bowyers-horn-bracer-r--warrior-m.png'))).toBe(true);
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });

  it('gives every layer an explicit rotation and pivot point', () => {
    const sets = [dollSet(0, false)!, dollSet(0, true)!, dollSet(1, false)!, dollSet(1, true)!];
    const missing: string[] = [];
    for (const set of sets) {
      for (const [key, layer] of Object.entries(set.layers)) {
        if (typeof layer.rot !== 'number') missing.push(`${set.base}:${key} has no rot`);
        if (typeof layer.ox !== 'number' || typeof layer.oy !== 'number') missing.push(`${set.base}:${key} has no pivot`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('applies rotation and pivot to the layer style', () => {
    const prevDoc = globalThis.document;
    const created: Array<{ className: string; style: { cssText: string } }> = [];
    const makeEl = () => {
      const el = { className: '', style: { cssText: '' }, dataset: {}, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      created.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const warM = dollSet(0, false)!;
      const key = Object.keys(warM.layers).find((k) => k.startsWith('weapon:') && warM.layers[k].rot);
      expect(key).toBeDefined();
      buildDoll(warM, [key!], '/');
      const styled = created.filter((el) => el.className === 'doll-layer' && el.style.cssText.includes('rotate'));
      expect(styled.length).toBeGreaterThan(0);
      expect(styled[0].style.cssText).toContain('transform-origin:');
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });
});

/** Every in-game figure, keyed by class and sex, so the layer-order rules are checked on all of them. */
const ALL_SETS = [
  dollSet(0, false)!, dollSet(0, true)!,
  dollSet(1, false)!, dollSet(1, true)!,
  dollSet(2, false)!, dollSet(2, true)!,
  dollSet(3, false)!, dollSet(3, true)!,
];

describe('layer order', () => {
  it('sorts every variant layer at its base slot', () => {
    const cases: Array<[string, string]> = [
      ['shield', 'shield'], ['shield-buckler', 'shield'], ['shield-kite', 'shield'], ['shield-targe', 'shield'], ['shield-tower', 'shield'],
      ['offhand-mage', 'offhand-mage'], ['offhand-mage-orb', 'offhand-mage'], ['offhand-mage-tome', 'offhand-mage'],
      ['offhand-mage-mirror', 'offhand-mage'], ['offhand-mage-focus', 'offhand-mage'],
      ['weapon', 'weapon'], ['weapon-axe', 'weapon'], ['weapon-bow', 'weapon'], ['weapon-dagger', 'weapon'],
      ['weapon-mace', 'weapon'], ['weapon-spear', 'weapon'],
      ['boots', 'boots'], ['boots-l', 'boots'], ['boots-r', 'boots'],
      ['gloves', 'gloves'], ['gloves-l', 'gloves'], ['gloves-r', 'gloves'],
      ['armor', 'armor'], ['helm', 'helm'],
    ];
    for (const [key, slot] of cases) expect([key, dollSlotOf(key)]).toEqual([key, slot]);
    // An item name after the colon never changes the slot, and the same holds for a pair key.
    expect(dollSlotOf('shield-kite:Steel Kite Shield')).toBe('shield');
    expect(dollSlotOf('gloves-r:Ash-Runner Grips')).toBe('gloves');
    expect(dollSlotOf('weapon-axe:Berserker Axe')).toBe('weapon');
  });

  it('refuses keys that have no slot instead of falling back', () => {
    // `back`/`front` cannot be painted: every overlay sits over the base body, so a behind-the-body
    // slot would cover the torso and a front slot would cover the face and the helm.
    for (const key of ['back', 'front', 'cape:Some Cape', 'trinket', 'shieldx']) {
      expect([key, dollSlotOf(key)]).toEqual([key, null]);
    }
    // A key with no slot is still painted last, so a mistake shows instead of hiding under the body.
    expect(dollLayerOrder('cape:Some Cape', 'left')).toBe(GRIP_GLOVE_ORDER);
  });

  it('stacks the slots so nothing covers the wrong thing', () => {
    const L = LAYER_ORDER;
    expect(L.boots!).toBeLessThan(L.armor!);
    expect(L.armor!).toBeLessThan(L.gloves!);
    expect(L.gloves!).toBeLessThan(L.shield!);
    expect(L.gloves!).toBeLessThan(L['offhand-mage']!);
    expect(L.shield!).toBeLessThan(L.helm!);
    expect(L['offhand-mage']!).toBeLessThan(L.helm!);
    expect(L.helm!).toBeLessThan(L.weapon!);
    expect(L.weapon!).toBeLessThan(GRIP_GLOVE_ORDER);
  });

  it('puts the gripping glove over the weapon and the other glove under the shield on every figure', () => {
    for (const set of ALL_SETS) {
      const grip = `gloves-${set.gripHand[0]}:Item`;
      const free = `gloves-${set.gripHand === 'left' ? 'r' : 'l'}:Item`;
      expect([set.base, dollLayerOrder(grip, set.gripHand) > dollLayerOrder('weapon:Item', set.gripHand)]).toEqual([set.base, true]);
      expect([set.base, dollLayerOrder(free, set.gripHand) < dollLayerOrder('shield:Item', set.gripHand)]).toEqual([set.base, true]);
      expect([set.base, dollLayerOrder(free, set.gripHand) < dollLayerOrder('offhand-mage-orb:Item', set.gripHand)]).toEqual([set.base, true]);
    }
    // The mage bodies grip with different hands, so the rule must follow the body, not the side.
    expect(dollSet(1, true)!.gripHand).toBe('right');
    expect(dollSet(0, false)!.gripHand).toBe('left');
  });

  it('paints the gripping glove after the weapon in the rendered stack', () => {
    const prevDoc = globalThis.document;
    const made: Array<{ className: string; src: string }> = [];
    const makeEl = () => {
      const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      for (const set of ALL_SETS) {
        const gripName = "Ash-Runner Grips";
        const weapon = set.layers['weapon'];
        expect(weapon).toBeDefined();
        const glove = set.layers[`gloves-${set.gripHand[0]}:${gripName}`];
        expect([set.base, Boolean(glove)]).toEqual([set.base, true]);
        made.length = 0;
        buildDoll(set, [`gloves-${set.gripHand === 'left' ? 'r' : 'l'}:${gripName}`, `gloves-${set.gripHand[0]}:${gripName}`, 'weapon'], '/');
        const order = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
        const weaponAt = order.findIndex((s) => s.includes('weapon--'));
        const gripAt = order.findIndex((s) => s.includes(`gloves--ash-runner-grips-${set.gripHand[0]}--`));
        const freeAt = order.findIndex((s) => s.includes(`gloves--ash-runner-grips-${set.gripHand === 'left' ? 'r' : 'l'}--`));
        expect([set.base, gripAt > weaponAt]).toEqual([set.base, true]);
        expect([set.base, freeAt < weaponAt]).toEqual([set.base, true]);
      }
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });

  it('draws a Dual-Z bow on the arm-cutout base as arm, then front around the armor', () => {
    const prevDoc = globalThis.document;
    const made: Array<{ className: string; src: string; style: { cssText: string }; dataset: Record<string, string> }> = [];
    const makeEl = () => {
      const el = { className: '', src: '', alt: '', style: { cssText: '' }, dataset: {} as Record<string, string>, children: [] as unknown[], append() {}, querySelectorAll: () => [] };
      made.push(el);
      return el;
    };
    (globalThis as unknown as { document: unknown }).document = { createElement: makeEl };
    try {
      const set = dollSet(0, false)!;
      buildDoll(set, ['weapon:Recurve Bow', 'armor:Plate Armor'], '/');
      // the base image is swapped for the cutout with the old hanging arm removed
      const base = made.find((el) => el.className === '' && el.src.includes('/townart/'))!;
      expect(base.src).toContain('doll-anchored/m/_left_arm_bow_fit_cutout.png');
      // no opaque eraser blob is painted over the scene
      expect(made.some((el) => el.src.includes('_left_arm_eraser.png'))).toBe(false);
      const order = made.filter((el) => el.className === 'doll-layer').map((el) => el.src);
      const armAt = order.findIndex((s) => s.includes('bow-composite-recurved--fit--arm.png'));
      const armorAt = order.findIndex((s) => s.includes('doll-anchored/m/armor--test-plate.png'));
      const frontAt = order.findIndex((s) => s.includes('bow-composite-recurved--fit--front.png'));
      expect(armAt).toBeGreaterThanOrEqual(0);
      expect(armorAt).toBeGreaterThan(armAt);
      expect(frontAt).toBeGreaterThan(armorAt);
      // crossbow (right arm) + shield (left arm) erases both arms -> both-arm cutout
      buildDoll(set, ['weapon:Heavy Arbalest', 'shield-kite'], '/');
      const baseBoth = made.filter((el) => el.className === '' && el.src.includes('cutout')).pop()!;
      expect(baseBoth.src).toContain('doll-anchored/m/_both_arm_cutout.png');
      // shield alone -> left arm cutout
      buildDoll(set, ['shield-kite'], '/');
      const baseLeft = made.filter((el) => el.className === '' && el.src.includes('cutout')).pop()!;
      expect(baseLeft.src).toContain('doll-anchored/m/_left_arm_cutout.png');
    } finally {
      (globalThis as unknown as { document: unknown }).document = prevDoc;
    }
  });

  it('keeps the checker’s slot table equal to the runtime table', () => {
    const src = readFileSync('tools/check-doll-fit.mjs', 'utf8');
    const levels = /export const SLOT_LEVEL = (\{[^}]*\});/.exec(src);
    const grip = /export const GRIP_GLOVE_ORDER = (\d+);/.exec(src);
    expect(levels).not.toBeNull();
    expect(grip).not.toBeNull();
    const table = new Function(`return ${levels![1]}`)() as Record<string, number>;
    expect(table).toEqual({ ...LAYER_ORDER });
    expect(Number(grip![1])).toBe(GRIP_GLOVE_ORDER);
  });
});
