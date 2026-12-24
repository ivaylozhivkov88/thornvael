import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { createCampaignLifecycle } from '../src/campaign-lifecycle';
import { newRecord } from '../src/flow';
import { DEFAULT_KEYBINDS, KeybindManager } from '../src/keybinds';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { DEFAULT_DAY_OFFSET } from '../src/sim/daynight';
import { createHero, takeItem } from '../src/sim/hero';
import { getItemDef, Ik, itemId } from '../src/sim/items';
import { FP } from '../src/sim/sim';
import { Role, isUnlimited, priceOf, rollStock, type TownCommand } from '../src/sim/town';

const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);

function shopGame(seed = 1, cls = 0) {
  const g = createMission(loadDoc(BUILT_IN.market), seed, { dayOffset: DEFAULT_DAY_OFFSET });
  createHero(g.sim, 0, cls, false, 1);
  return g;
}
const put = (sim: ReturnType<typeof shopGame>['sim'], u: number, x: number, y: number): void => {
  sim.x[u] = sim.tx[u] = Math.round((x + 0.5) * FP);
  sim.y[u] = sim.ty[u] = Math.round((y + 0.5) * FP);
};
const cmd = (op: TownCommand['op'], v?: number, list?: number[]): TownCommand => ({
  type: 'town',
  op,
  town: 0,
  v,
  list,
});

describe('TP1 Variant A: Scroll of Town Portal', () => {
  it('is a SPECIAL_ITEMS consumable with a defined price and is sold on the Thornwick shop shelf (fixed, unlimited)', () => {
    const scrollId = itemId('Scroll of Town Portal');
    expect(scrollId).toBeGreaterThanOrEqual(500);
    expect(getItemDef(scrollId)?.kind).toBe(Ik.Portal);
    expect(priceOf(scrollId)).toBe(50);
    expect(isUnlimited(scrollId)).toBe(true);

    const { sim } = shopGame();
    for (let t = 0; t < 2; t++) sim.step(); // briefing purse
    const [dx, dy] = sim.towns[0].door[Role.Shop]!;
    put(sim, 0, dx, dy);
    sim.now(cmd('enter', Role.Shop));
    const shelf = sim.town.stock[0];
    expect(shelf[2]).toBe(scrollId);
    // Random gear still fills the rest of the shelf and tiers are untouched.
    rollStock(sim, 0);
    expect(sim.town.stock[0][2]).toBe(scrollId);

    // Buy it through the real town command: gold is spent, the scroll enters the pack, shelf keeps it (unlimited).
    const gold = sim.cb.gold[0];
    expect(gold).toBeGreaterThanOrEqual(50);
    sim.now(cmd('buy', undefined, [2]));
    expect(sim.cb.gold[0]).toBe(gold - 50);
    expect(sim.hero!.inv.some((s) => s.item === scrollId && s.n === 1)).toBe(true);
    expect(sim.town.stock[0][2]).toBe(scrollId);
    sim.now(cmd('buy', undefined, [2]));
    expect(sim.hero!.inv.find((s) => s.item === scrollId)?.n).toBe(2);
  });

  it('has a free default keybind (K) that matches the KeybindManager', () => {
    const row = DEFAULT_KEYBINDS.find((k) => k.id === 'townPortal');
    expect(row).toBeDefined();
    expect(row?.defaultKey).toBe('K');
    expect(row?.defaultCode).toBe('KeyK');
    const taken = DEFAULT_KEYBINDS.filter((k) => k.id !== 'townPortal').map((k) => k.defaultCode);
    expect(taken).not.toContain('KeyK');
    // K must not collide with the classic/WASD order keys (H stays Hold, G guard, P pickup, ...).
    const input = readFileSync(new URL('../src/input-controller.ts', import.meta.url), 'utf8');
    expect(input).toContain("h: 'hold'");
    expect(input).not.toMatch(/^\s*k:/m);
    const mgr = new KeybindManager();
    expect(mgr.matches('townPortal', 'KeyK', 'k')).toBe(true);
    // The input controller wires the keybind to the town portal action and the HUD has a button.
    expect(input).toContain("keybindManager.matches('townPortal', e.code, e.key)");
    expect(input).toContain('ctx.townPortalAction()');
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    expect(html).toContain('id="btn-town-portal"');
  });

  it('cast spends a scroll, records the exact tile and warps to town; return puts the hero back on that tile', async () => {
    const { sim } = createMission(loadDoc(BUILT_IN['act1-world']), 7);
    createHero(sim, 0, 0, false, 1);
    const scrollId = itemId('Scroll of Town Portal');
    sim.hero!.inv.push({ item: scrollId, n: 1 });
    sim.place(0, 60, 25);
    expect(Math.floor(sim.x[0] / FP)).toBe(60);
    expect(Math.floor(sim.y[0] / FP)).toBe(25);

    let rec = newRecord(campaign, { cls: 0, female: false }, 1);
    rec.progress.node = 'm01-blood-at-the-ford';
    let isTown = false;
    const toasts: string[] = [];
    const doc = loadDoc(BUILT_IN['act1-world']).doc;
    const lifecycle = createCampaignLifecycle({
      getSim: () => sim,
      getOutcome: () => null,
      getCampaign: () => campaign,
      getCampaignId: () => 'm01-blood-at-the-ford',
      getCrec: () => rec,
      setCrec: (next) => {
        rec = next;
      },
      getActiveChar: () => null,
      getLoadedMission: () => ({ doc, mission: doc.name }) as never,
      getMissionName: () => doc.name,
      getIsTownNode: () => isTown,
      getSlots: () => [],
      alive: (id) => sim.cb.hp[id] > 0,
      army: () => [0, 0],
      setUserPause: () => {},
      toast: (m) => toasts.push(m),
      playSfx: () => {},
      closeAllOverlays: () => {},
      closeTownUi: () => {},
      persistChar: async () => true,
      saveRecord: async () => undefined,
      suppressAutosave: () => {},
    });

    expect(sim.hero!.inv.some((s) => s.item === scrollId)).toBe(true);
    await lifecycle.castTownPortal();
    // Scroll consumed, exact point stored, hero is in Thornwick (same stitched world, no reload).
    expect(sim.hero!.inv.some((s) => s.item === scrollId)).toBe(false);
    expect(rec.progress.townPortal).toEqual({
      zoneNodeId: 'm01-blood-at-the-ford',
      map: doc.name,
      x: 60,
      y: 25,
    });
    expect(rec.progress.node).toBe('town-thornwick');
    expect(isTown).toBe(false); // the ctx flag is main's business; lifecycle used the record + campaign nodes
    expect(Math.abs(sim.x[0] / FP - 28.5) < 3).toBe(true);
    expect(toasts.some((t) => t.includes('Press [K] to return'))).toBe(true);

    // In town without an open portal and without a scroll: clear message, nothing breaks.
    isTown = true;
    // Return through the open portal instead, since the record still holds it.
    await lifecycle.returnThroughTownPortal();
    expect(rec.progress.townPortal).toBeNull();
    expect(rec.progress.node).toBe('m01-blood-at-the-ford');
    expect(sim.x[0] / FP).toBe(60.5);
    expect(sim.y[0] / FP).toBe(25.5);

    // Now in town with no portal and no scroll: cast refuses cleanly and consumes nothing.
    rec.progress.node = 'town-thornwick';
    toasts.length = 0;
    await lifecycle.castTownPortal();
    expect(toasts.at(-1)).toBe('No active Town Portal to return through.');
    expect(rec.progress.townPortal).toBeNull();
    // Field without a scroll: requires a scroll, does not warp.
    isTown = false;
    rec.progress.node = 'm01-blood-at-the-ford';
    toasts.length = 0;
    sim.place(0, 61, 26);
    await lifecycle.castTownPortal();
    expect(toasts.at(-1)).toBe('A Scroll of Town Portal is required!');
    expect(sim.x[0] / FP).toBe(61.5);
    expect(sim.y[0] / FP).toBe(26.5);
    expect(rec.progress.townPortal).toBeNull();

    // With a scroll held, casting in town must not burn it: the town guard runs first.
    sim.hero!.inv.push({ item: scrollId, n: 1 });
    isTown = true;
    rec.progress.node = 'town-thornwick';
    await lifecycle.castTownPortal();
    expect(sim.hero!.inv.find((s) => s.item === scrollId)?.n).toBe(1);
    takeItem(sim.hero!, scrollId);
  });
});
