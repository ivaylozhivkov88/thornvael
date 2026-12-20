import { describe, expect, it } from 'vitest';
import { OverheadNameplateLayer, getUnitPlateData } from '../src/nameplate';
import { Kind } from '../src/sim/combat';
import { Sim } from '../src/sim/sim';

const mockMap = {
  w: 16,
  h: 16,
  terrain: new Uint8Array(256),
  blocked: new Uint8Array(256),
  height: new Uint8Array(256),
  light: new Uint8Array(256),
} as any;

function makeSim() {
  // 0 = hero, 1 = elite, 2 = trash, 3 = champion
  const sim = new Sim(mockMap, 1, [0, 1, 1, 1], {
    kinds: [Kind.Hero, Kind.Gnoll, Kind.Gnoll, Kind.Gnoll],
  });
  sim.hero = { id: 0, cls: 0 } as any;
  for (let i = 0; i < 4; i++) {
    sim.cb.hpMax[i] = 100;
    sim.cb.hp[i] = 100;
  }
  (sim.cb.family as string[])[1] = 'hollow-knight';
  (sim.cb.bossMods as string[][])[1] = ['extra_strong', 'magic_resistant'];
  (sim.cb.family as string[])[2] = 'briar-hound';
  (sim.cb.family as string[])[3] = 'thorn-boar';
  (sim.cb.bossMods as string[][])[3] = ['extra_fast', 'champion'];
  return sim;
}

function mockSprites(xs: number[]) {
  return xs.map((x) => ({ visible: true, x, y: 300, scale: { x: 1, y: 1 } })) as any;
}

describe('PROP4 — elite and champion nameplates read before combat in the wild', () => {
  it('auto-shows a visible elite plate with no hover, target or selection', () => {
    const sim = makeSim();
    const sprites = mockSprites([100, 400, 500, 600]);
    const layer = new OverheadNameplateLayer(8);

    layer.update(sim, sprites, 1, 0, 0, 1280, 720, {
      hoverUnit: null,
      hover: null,
      selected: new Set(),
    });

    expect(layer.hasPlate(1)).toBe(true); // elite auto-plate
    expect(layer.hasPlate(3)).toBe(true); // champion auto-plate
    expect(layer.hasPlate(2)).toBe(false); // trash stays unlabeled
    expect(layer.hasPlate(0)).toBe(false); // hero not auto-plated
    layer.destroy();
  });

  it('auto-shown elite plate carries its name, gold/blue colour and modifier text', () => {
    const sim = makeSim();
    const elite = getUnitPlateData(sim, 1);
    expect(elite.isElite).toBe(true);
    expect(elite.nameColor).toBe(0xf5c042);
    expect(elite.affixes).toBe('Extra Strong · Magic Resistant');
    expect(elite.affixColor).toBe(0x5ce6f8);

    const champ = getUnitPlateData(sim, 3);
    expect(champ.isChampion).toBe(true);
    expect(champ.nameColor).toBe(0x48a0ff);
    expect(champ.name).toContain('Champion');
    expect(champ.affixes).toBe('Extra Fast');
  });

  it('does not auto-plate off-screen, dead or invisible elites', () => {
    const sim = makeSim();
    const sprites = mockSprites([100, 5000, 400, 600]);
    sprites[1].visible = false;
    const layer = new OverheadNameplateLayer(8);

    layer.update(sim, sprites, 1, 0, 0, 1280, 720, {
      hoverUnit: null,
      hover: null,
      selected: new Set(),
    });

    expect(layer.hasPlate(1)).toBe(false); // invisible
    expect(layer.hasPlate(3)).toBe(true); // on-screen champion

    sim.cb.hp[3] = 0;
    layer.update(sim, sprites, 1, 0, 0, 1280, 720, {
      hoverUnit: null,
      hover: null,
      selected: new Set(),
    });
    expect(layer.hasPlate(3)).toBe(false); // dead
    layer.destroy();
  });

  it('caps auto-plates at the pool size and keeps the nearest elites to the hero', () => {
    const sim = new Sim(mockMap, 1, [0, 1, 1, 1], {
      kinds: [Kind.Hero, Kind.Gnoll, Kind.Gnoll, Kind.Gnoll],
    });
    sim.hero = { id: 0, cls: 0 } as any;
    sim.x[0] = 0;
    sim.y[0] = 0;
    const fams = ['hollow-knight', 'flintback', 'bog-leech'];
    for (let i = 1; i <= 3; i++) {
      sim.cb.hpMax[i] = 100;
      sim.cb.hp[i] = 100;
      sim.x[i] = i * 2 * 256;
      sim.y[i] = 0;
      (sim.cb.family as string[])[i] = fams[i - 1];
      (sim.cb.bossMods as string[][])[i] = ['extra_fast', 'stone_skin'];
    }
    const sprites = mockSprites([400, 600, 700]);
    const layer = new OverheadNameplateLayer(2);

    layer.update(sim, sprites, 1, 0, 0, 1280, 720, {
      hoverUnit: null,
      hover: null,
      selected: new Set(),
    });

    expect(layer.hasPlate(1)).toBe(true);
    expect(layer.hasPlate(2)).toBe(true);
    expect(layer.hasPlate(3)).toBe(false);
    layer.destroy();
  });
});
