import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { makeSave, encodeSave, decodeSave, resumeSave, type SaveFile, type SaveState } from '../src/save';
import { createHero, startState } from '../src/sim/hero';
import { itemId } from '../src/sim/items';
import { newCharacter } from '../src/characters';
import { getBeltPotions } from '../src/hud-controller';
import { S } from '../src/strings';

// ---- small transactional IndexedDB double (same shape as tests/savebackup.test.ts) ----
interface IdbControl {
  disk: Map<IDBValidKey, unknown>;
  openCalls: number;
  failWrites: number;
  /** Throw "The database connection is closing." on the first transaction of this many freshly opened connections. */
  closingConnections: number;
  connections: Array<{ closed: boolean; onclose: null | (() => void); onversionchange: null | (() => void) }>;
}
function installIdb(): IdbControl {
  const ctl: IdbControl = { disk: new Map(), openCalls: 0, failWrites: 0, closingConnections: 0, connections: [] };
  const makeDb = (conn: (typeof ctl.connections)[number]) => {
    let firstTx = true;
    return {
      transaction: (_store: string, mode = 'readonly') => {
        if (conn.closed) throw new DOMException('The database connection is closing.', 'InvalidStateError');
        if (firstTx) {
          firstTx = false;
          if (ctl.closingConnections > 0) {
            ctl.closingConnections--;
            conn.closed = true;
            conn.onclose?.();
            throw new DOMException('The database connection is closing.', 'InvalidStateError');
          }
        }
        let pending = new Map(ctl.disk);
        const ops: (() => void)[] = [];
        const tx = { error: null as Error | null, oncomplete: () => {}, onerror: () => {}, onabort: () => {}, objectStore: () => store };
        const request = (fn: () => unknown) => {
          const req = { result: undefined as unknown };
          ops.push(() => {
            req.result = structuredClone(fn());
          });
          return req;
        };
        const store = {
          get: (key: IDBValidKey) => request(() => pending.get(key)),
          getAllKeys: () => request(() => [...pending.keys()].sort()),
          getAll: () => request(() => [...pending.keys()].sort().map((key) => pending.get(key))),
          put: (value: unknown, key: IDBValidKey) =>
            request(() => {
              pending.set(key, structuredClone(value));
              return key;
            }),
          add: (value: unknown, key: IDBValidKey) =>
            request(() => {
              if (pending.has(key)) throw new Error('Duplicate key');
              pending.set(key, structuredClone(value));
              return key;
            }),
          delete: (key: IDBValidKey) =>
            request(() => {
              pending.delete(key);
              return key;
            }),
          openCursor: () => {
            const req = { result: undefined as unknown, onsuccess: () => {} };
            const keys = [...pending.keys()].sort();
            let i = 0;
            const step = (): void => {
              if (i >= keys.length) req.result = null;
              else {
                const k = keys[i++];
                req.result = { key: k, value: structuredClone(pending.get(k)), continue: () => queueMicrotask(step) };
              }
              req.onsuccess();
            };
            queueMicrotask(step);
            return req;
          },
        };
        queueMicrotask(() => {
          try {
            for (const op of ops) op();
            if (mode === 'readwrite') {
              if (ctl.failWrites > 0) {
                ctl.failWrites--;
                throw new Error('Storage full');
              }
              ctl.disk = pending;
            }
            tx.oncomplete();
          } catch (e) {
            tx.error = e as Error;
            tx.onabort();
          }
        });
        return tx;
      },
    };
  };
  vi.stubGlobal('indexedDB', {
    open: () => {
      ctl.openCalls++;
      const req = { result: null as unknown, onsuccess: () => {}, onerror: () => {} };
      const conn = { closed: false, onclose: null as null | (() => void), onversionchange: null as null | (() => void) };
      ctl.connections.push(conn);
      const db = Object.assign(makeDb(conn), { onclose: null, onversionchange: null });
      Object.defineProperty(db, 'onclose', {
        get: () => conn.onclose,
        set: (fn) => {
          conn.onclose = fn;
        },
      });
      Object.defineProperty(db, 'onversionchange', {
        get: () => conn.onversionchange,
        set: (fn) => {
          conn.onversionchange = fn;
        },
      });
      req.result = db;
      queueMicrotask(() => req.onsuccess());
      return req;
    },
  });
  return ctl;
}

function makeState(characterId?: string) {
  const g = createMission(loadDoc(BUILT_IN.fen), 7);
  createHero(g.sim, 0, 1, true, 2);
  g.sim.step(g.ai.commands(g.sim));
  const state = {
    doc: BUILT_IN.fen as MapDoc,
    seed: 7,
    snap: g.sim.snapshot(),
    ai: g.ai.snapshot(),
    ui: { cam: [0, 0, 1], groups: [], slots: [], selected: [0] },
    ...(characterId ? { characterId } : {}),
  } as SaveState;
  return { g, state };
}

function makeAuto(characterId: string | undefined, name: string, gold: number, now: number): SaveFile {
  const { g, state } = makeState(characterId);
  g.sim.cb.gold[0] = gold;
  state.snap = g.sim.snapshot();
  return makeSave(name, `Fen, ${name}`, state, now);
}

let ctl: IdbControl;
beforeEach(() => {
  vi.resetModules();
  ctl = installIdb();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('RDY8 P0 save / continue', () => {
  it('1. continue identity: per-hero autosave slots never load another hero, legacy untagged autosave is refused with a message', async () => {
    const savedb = await import('../src/savedb');
    const flow = await import('../src/continue-flow');
    expect(typeof flow.decideContinue).toBe('function');
    expect(typeof savedb.autoSlotFor).toBe('function');
    const slotA = savedb.autoSlotFor('cA');
    const slotB = savedb.autoSlotFor('cB');
    expect(slotA).not.toBe(slotB);
    const a = makeAuto('cA', 'Hero A', 111, 1000);
    const b = makeAuto('cB', 'Hero B', 222, 2000);
    await savedb.putAutoSave(a);
    await savedb.putAutoSave(b);
    expect((await savedb.getSave(slotA))?.state.characterId).toBe('cA');
    expect((await savedb.getSave(slotB))?.state.characterId).toBe('cB');
    expect((await savedb.getSave(slotA))?.state.snap.cb.gold[0]).toBe(111);
    expect((await savedb.getSave(slotB))?.state.snap.cb.gold[0]).toBe(222);
    const list = await savedb.listSaves();
    expect(list.map((s: { id: string }) => s.id)).toEqual(expect.arrayContaining([slotA, slotB]));
    // A -> Continue loads A, B -> Continue loads B, regardless of which was saved last.
    expect(flow.decideContinue({ activeId: 'cA', auto: await savedb.getSave(slotA), rec: null, legacyAuto: false })).toEqual({ kind: 'auto', slotId: slotA });
    expect(flow.decideContinue({ activeId: 'cB', auto: await savedb.getSave(slotB), rec: null, legacyAuto: false })).toEqual({ kind: 'auto', slotId: slotB });
    // Defensive: if a foreign save were placed in the slot, Continue refuses instead of loading it.
    const wrong = flow.decideContinue({ activeId: 'cA', auto: b, rec: null, legacyAuto: false });
    expect(wrong.kind).toBe('refuse');
    // Legacy untagged autosave (no characterId) is never silently adopted.
    const legacy = makeAuto(undefined, 'Old Save', 333, 3000);
    await savedb.putAutoSave(legacy);
    expect((await savedb.getSave(savedb.AUTO))?.state.characterId).toBeUndefined();
    const legacyDecision = flow.decideContinue({ activeId: 'cA', auto: null, rec: null, legacyAuto: true });
    expect(legacyDecision.kind).toBe('refuse');
    expect(typeof S.save.legacyAuto).toBe('string');
    expect(S.save.legacyAuto.length).toBeGreaterThan(10);
    // A tagged campaign record only resumes for its own hero.
    const recBase = { v: 1, progress: { difficulty: 1, unlocked: [], completed: [], node: 'm02-whispers-in-the-fen', townVisits: 0 }, hero: { cls: 0, female: false }, carry: null, last: null, characterId: 'cB' };
    expect(flow.decideContinue({ activeId: 'cA', auto: null, rec: recBase as never, legacyAuto: false }).kind).toBe('refuse');
    expect(flow.decideContinue({ activeId: 'cB', auto: null, rec: recBase as never, legacyAuto: false })).toEqual({ kind: 'campaign' });
  });

  it('2. level cache: saves refresh the character list level and a missing level never resets the cache to 1', async () => {
    const characters = await import('../src/characters');
    expect(typeof characters.refreshCharacterLevel).toBe('function');
    const ch = newCharacter('Aveline', 1, true, 1, 1000);
    await characters.addCharacter(ch);
    expect((await characters.listCharacters())[0].level).toBe(1);
    await characters.refreshCharacterLevel(ch.id, { level: 2 } as never);
    expect((await characters.listCharacters())[0].level).toBe(2);
    // A hero snapshot with no level field must keep the cached level 2 instead of falling back to 1.
    const noLevel = { ...startState(0, 1, true, 1), level: undefined } as never;
    const updated = characters.applyCharacterUpdate((await characters.listCharacters())[0], { hero: noLevel });
    expect(updated?.level).toBe(2);
    // Manual save path also refreshes the character list cache through SaveUi.onSaved.
    const saveui = await import('../src/saveui');
    const { state } = makeState(ch.id);
    if (state.snap.hero) state.snap.hero = { ...state.snap.hero, level: 3 };
    const root = fakeDocument();
    expect(root).toBeTruthy();
    const toasts: string[] = [];
    const ui = new saveui.SaveUi({
      capture: () => state,
      label: () => 'Fen, Aveline',
      toast: (m: string) => toasts.push(m),
      onOpen: () => {},
      standalone: false,
      ios: false,
      characterId: () => ch.id,
      onSaved: (st: SaveState) => characters.refreshCharacterLevel(ch.id, st.snap.hero),
    } as never);
    expect(await ui.save(null, 'Manual 3')).toBe(true);
    expect(toasts).toContain(S.save.saved);
    expect((await characters.listCharacters())[0].level).toBe(3);
  });

  it('3. IndexedDB closing connection: cached promise is cleared on close and listSaves reopens+retries; list never says "No saves yet" when slots exist', async () => {
    const savedb = await import('../src/savedb');
    ctl.disk.set('manual-1', makeAuto('cA', 'Slot One', 10, 100));
    ctl.disk.set('manual-2', makeAuto('cA', 'Slot Two', 20, 200));
    // The first opened connection dies mid-transaction: savedb must clear it, reopen and retry once.
    ctl.closingConnections = 1;
    const slots = await savedb.listSaves();
    expect(slots.map((s: { id: string }) => s.id)).toEqual(expect.arrayContaining(['manual-1', 'manual-2']));
    expect(ctl.openCalls).toBeGreaterThanOrEqual(2);
    // An explicit onclose also drops the cached connection promise.
    const before = ctl.openCalls;
    ctl.connections[ctl.connections.length - 1].closed = true;
    ctl.connections[ctl.connections.length - 1].onclose?.();
    await savedb.getSave('manual-1');
    expect(ctl.openCalls).toBe(before + 1);
    // SaveUi with slots must render them, and if listing truly errors it must not claim "No saves yet".
    const saveui = await import('../src/saveui');
    const docRoot = fakeDocument();
    const ui = new saveui.SaveUi({
      capture: () => makeState('cA').state,
      label: () => 'Fen',
      toast: () => {},
      onOpen: () => {},
      standalone: false,
      ios: false,
      characterId: () => 'cA',
    } as never);
    await ui.show();
    const textOk = collectText(docRoot);
    expect(textOk).toContain('Slot One');
    expect(textOk).not.toContain(S.save.empty);
    // Permanent transaction failure: error is shown, the empty-list text is not.
    ctl.closingConnections = 99;
    ctl.connections.forEach((c) => (c.closed = true));
    await ui.show();
    const textErr = collectText(docRoot);
    expect(textErr).not.toContain(S.save.empty);
  });

  it('4. autosave retry captures a FRESH state after a transient failure', async () => {
    const savedb = await import('../src/savedb');
    const saveui = await import('../src/saveui');
    fakeDocument();
    let captures = 0;
    const toasts: string[] = [];
    const ui = new saveui.SaveUi({
      capture: () => {
        captures++;
        const { g, state } = makeState('cA');
        g.sim.cb.gold[0] = 100 * captures;
        state.snap = g.sim.snapshot();
        return state;
      },
      label: () => 'Fen',
      toast: (m: string) => toasts.push(m),
      onOpen: () => {},
      standalone: false,
      ios: false,
      characterId: () => 'cA',
    } as never);
    ctl.failWrites = 1; // first autosave write throws "Storage full"
    expect(await ui.autosave()).toBe(true);
    expect(captures).toBe(2);
    expect(toasts).toEqual([]);
    const stored = await savedb.getSave(savedb.autoSlotFor('cA'));
    expect(stored?.state.snap.cb.gold[0]).toBe(200); // the fresh second capture, not the stale first
    // Two failures: returns false and warns exactly once per session.
    ctl.failWrites = 10;
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await ui.autosave()).toBe(false);
    expect(await ui.autosave()).toBe(false);
    expect(toasts).toEqual([S.save.autoFailed]);
  });

  it('5. Saves dialog pauses the simulation even without userPause', async () => {
    const saveui = await import('../src/saveui');
    expect(typeof saveui.simulationPaused).toBe('function');
    expect(saveui.simulationPaused({ hidden: false, userPause: false, savesOpen: true })).toBe(true);
    expect(saveui.simulationPaused({ hidden: false, userPause: false, savesOpen: false })).toBe(false);
    expect(saveui.simulationPaused({ hidden: false, userPause: true, savesOpen: false })).toBe(true);
    expect(saveui.simulationPaused({ hidden: true, userPause: false, savesOpen: false })).toBe(true);
  });

  it('6. resume idempotence: the same envelope twice grants no gold twice (zone event claim guard)', async () => {
    const zoneEvents = await import('../src/zone-events');
    expect(typeof zoneEvents.applyZoneEventChoiceOnce).toBe('function');
    const g = createMission(loadDoc(BUILT_IN.fen), 11);
    createHero(g.sim, 0, 1, true, 1);
    g.sim.cb.gold[0] = 420;
    const flags: Record<string, boolean | string | number> = {};
    const effect = { gold: 300 };
    const apply = (e: { gold?: number }) => {
      g.sim.cb.gold[0] += e.gold ?? 0;
    };
    expect(zoneEvents.applyZoneEventChoiceOnce(flags, 'evt-ledger-crowns', effect, apply)).toBe(true);
    expect(g.sim.cb.gold[0]).toBe(720);
    expect(zoneEvents.applyZoneEventChoiceOnce(flags, 'evt-ledger-crowns', effect, apply)).toBe(false);
    expect(g.sim.cb.gold[0]).toBe(720);
    expect(zoneEvents.isZoneEventShown(flags, 'evt-ledger-crowns', 'claimed')).toBe(true);
    const rec = {
      v: 1 as const,
      progress: { difficulty: 1, unlocked: ['m02-whispers-in-the-fen'], completed: [], node: 'm02-whispers-in-the-fen', townVisits: 0, flags },
      hero: { cls: 0, female: false },
      carry: null,
      last: null,
    };
    const state = {
      doc: BUILT_IN.fen as MapDoc,
      seed: 11,
      snap: g.sim.snapshot(),
      ai: g.ai.snapshot(),
      ui: { cam: [0, 0, 1], groups: [], slots: [], selected: [0] },
      node: 'm02-whispers-in-the-fen',
      campaign: rec,
      characterId: 'cA',
    } as SaveState;
    const envelope = encodeSave(makeSave('Auto', 'Ledger', state, 1));
    const one = resumeSave(decodeSave(envelope));
    const two = resumeSave(decodeSave(envelope));
    expect(one.sim.cb.gold[0]).toBe(720);
    expect(two.sim.cb.gold[0]).toBe(720);
    // Replaying the restored campaign flags never pays the same event again.
    const restoredFlags = decodeSave(envelope).state.campaign?.progress.flags ?? {};
    let paid = 0;
    expect(zoneEvents.applyZoneEventChoiceOnce(restoredFlags, 'evt-ledger-crowns', effect, (e: { gold?: number }) => (paid += e.gold ?? 0))).toBe(false);
    expect(paid).toBe(0);
  });

  it('7. small fixes: Healing Draught does not change the Greater count on hotbar 3', () => {
    const hero = startState(0, 0, false, 1);
    hero.inv = [{ item: itemId('Healing Draught'), n: 3 }];
    const belt = getBeltPotions(hero as never);
    expect(belt.heal.count).toBe(3);
    expect(belt.greater.count).toBe(0);
    expect(belt.greater.id).toBe(-1);
  });
});

// ---- tiny fake DOM for SaveUi render/save (no jsdom dependency in this repo) ----
class FakeElement {
  tag: string;
  children: FakeElement[] = [];
  textContent = '';
  className = '';
  hidden = false;
  attrs: Record<string, string> = {};
  onclick: null | (() => void) = null;
  type = '';
  maxLength = 0;
  value = '';
  disabled = false;
  constructor(tag: string) {
    this.tag = tag;
  }
  append(...nodes: FakeElement[]): void {
    for (const n of nodes) if (n) this.children.push(n);
  }
  replaceChildren(...nodes: FakeElement[]): void {
    this.children = [...nodes];
    this.textContent = '';
  }
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  get classList() {
    return { toggle: () => false, add: () => {}, remove: () => {} };
  }
  get style(): Record<string, string> {
    return {};
  }
}
function fakeDocument(): FakeElement {
  const body = new FakeElement('body');
  vi.stubGlobal('document', {
    createElement: (tag: string) => new FakeElement(tag),
    body,
  });
  vi.stubGlobal('navigator', {
    storage: {
      persist: async () => true,
      persisted: async () => true,
    },
  });
  return body;
}
function collectText(el: FakeElement): string {
  return [el.textContent, ...el.children.map(collectText)].join(' ');
}
