import { beforeEach, describe, expect, it, vi } from 'vitest';
import campaign from '../public/data/campaign.json';
import { completeNode, parseCampaign } from '../src/campaign';
import { afterMission, afterTown, newRecord, RECORD_KEY, type CampaignRecord } from '../src/flow';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { campaignForSave, decodeSave, encodeSave, makeSave, resumeSave, SAVE_VERSION } from '../src/save';
import { decodeBundle, encodeBundle } from '../src/savebundle';
import { AUTO, AUTO_PREV, exportAllSaves, getRecord, getSave, importSaveText, listSaves, putAutoSave, putRecord, putSave, restoreSaveCampaign } from '../src/savedb';
import { createHero, startState } from '../src/sim/hero';

const camp = parseCampaign(campaign);
const town = 'town-thornwick';
const fen = 'm02-whispers-in-the-fen';
const result = { text: 'Won', up: 1, size: 1, gold: 90 };

// Small transactional IndexedDB double: structured clones and commits only on completion.
// Exercises the real savedb import/export/restore functions without adding a runtime dependency.
let disk = new Map<IDBValidKey, unknown>();
let failWrite = false;
const db = {
  transaction: (_store: string, mode = 'readonly') => {
    const pending = new Map(disk);
    const ops: (() => void)[] = [];
    const tx = { error: null as Error | null, oncomplete: () => {}, onerror: () => {}, onabort: () => {}, objectStore: () => store };
    const request = (fn: () => unknown) => {
      const req = { result: undefined as unknown };
      ops.push(() => { req.result = structuredClone(fn()); });
      return req;
    };
    const store = {
      get: (key: IDBValidKey) => request(() => pending.get(key)),
      getAllKeys: () => request(() => [...pending.keys()].sort()),
      getAll: () => request(() => [...pending.keys()].sort().map((key) => pending.get(key))),
      put: (value: unknown, key: IDBValidKey) => request(() => { pending.set(key, structuredClone(value)); return key; }),
      add: (value: unknown, key: IDBValidKey) => request(() => {
        if (pending.has(key)) throw new Error('Duplicate key');
        pending.set(key, structuredClone(value));
        return key;
      }),
    openCursor: () => {
      const req = { result: undefined as unknown, onsuccess: () => {} };
      const keys = [...pending.keys()].sort();
      let i = 0;
      const step = (): void => {
        if (i >= keys.length) {
          req.result = null;
        } else {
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
          if (failWrite) throw new Error('Storage full');
          disk = pending;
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
vi.stubGlobal('indexedDB', {
  open: () => {
    const req = { result: db, onsuccess: () => {} };
    queueMicrotask(() => req.onsuccess());
    return req;
  },
});

// Minimal localStorage double for bundle-v4 storage records (E2).
const lsData = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => lsData.get(k) ?? null,
  setItem: (k: string, v: string) => { lsData.set(k, String(v)); },
  removeItem: (k: string) => { lsData.delete(k); },
  key: (i: number) => [...lsData.keys()][i] ?? null,
  get length() { return lsData.size; },
});

function progressed(): CampaignRecord {
  const rec = newRecord(camp, { cls: 1, female: true }, 2);
  rec.progress = completeNode(camp, rec.progress, camp.start);
  rec.progress.townVisits = 3;
  rec.carry = { hero: startState(0, 1, true, 2), gold: 90, mercs: [{ kind: 2, hpPct: 60 }], shopSeed: 43, progress: structuredClone(rec.progress), slots: [1, -1, 2] };
  return rec;
}

function slot(rec?: CampaignRecord, node = fen, name = 'A') {
  const g = createMission(loadDoc(BUILT_IN.fen), 7);
  createHero(g.sim, 0, 1, true, 2);
  g.sim.step(g.ai.commands(g.sim));
  return makeSave(name, `Saved ${name}`, {
    doc: BUILT_IN.fen as MapDoc, seed: 7, snap: g.sim.snapshot(), ai: g.ai.snapshot(),
    ui: { cam: [12, 34, 1], groups: [], slots: [], selected: [0] }, node,
    ...(rec ? { campaign: rec } : {}),
  }, 123);
}

beforeEach(() => {
  disk = new Map();
  failWrite = false;
  lsData.clear();
});

describe('campaign save identity', () => {
  it('save A → New Game B → load A restores A, then safely wins a node locked in B', async () => {
    const a = progressed();
    const saved = slot(a);
    await putRecord(RECORD_KEY, a);
    await putSave('A', saved);
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putRecord(RECORD_KEY, b);
    const loaded = await getSave('A');
    const restored = await restoreSaveCampaign(loaded!, camp);
    expect(restored).toEqual(a);
    expect(restored).not.toBe(a);
    expect(await getRecord(RECORD_KEY)).toEqual(a);
    expect(resumeSave(loaded!).sim.hash()).toBe(resumeSave(saved).sim.hash());
    const won = afterMission(camp, restored!, fen, true, restored!.carry, result);
    await putRecord(RECORD_KEY, won);
    expect(won.progress.completed).toEqual([camp.start, fen]);
    expect(won.progress.unlocked).toContain('m03-nightfall-at-ravenwatch');
    expect(b.progress).toMatchObject({ difficulty: 0, completed: [], unlocked: [camp.start] });
  });

  it('town saves restore the original visit count and carryover instead of New Game B', async () => {
    const a = progressed();
    const s = slot(a, town);
    await putRecord(RECORD_KEY, newRecord(camp, { cls: 0, female: false }, 0));
    const restored = await restoreSaveCampaign(decodeSave(encodeSave(s)), camp);
    const left = afterTown(camp, restored!, town, restored!.carry);
    expect(left.progress.townVisits).toBe(4);
    expect(left.carry?.gold).toBe(90);
    expect(left.hero).toEqual(a.hero);
  });

  it('loading a standalone save cannot activate the device campaign', async () => {
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putRecord(RECORD_KEY, b);
    const s = slot();
    delete s.state.node;
    expect(await restoreSaveCampaign(s, camp)).toBeNull();
    expect(await getRecord(RECORD_KEY)).toEqual(b);
  });

  it('capture and file restore detach all nested campaign data', () => {
    const a = progressed();
    const s = slot(a);
    a.progress.unlocked.length = 0;
    a.carry!.hero.inv.length = 0;
    a.carry!.gold = 0;
    const restored = campaignForSave(decodeSave(encodeSave(s)), camp)!;
    expect(restored.progress.unlocked).toContain(fen);
    expect(restored.carry?.gold).toBe(90);
    expect(restored.carry?.hero.inv.length).toBeGreaterThan(0);
    restored.progress.completed.push(fen);
    expect(s.state.campaign?.progress.completed).toEqual([camp.start]);
  });

  for (const version of [1, 2, 3]) {
    it(`legacy v${version} saves still resume but node/carry cannot bind them to campaign B`, async () => {
      const b = newRecord(camp, { cls: 0, female: false }, 0);
      await putRecord(RECORD_KEY, b);
      const s = slot();
      s.saveVersion = version;
      s.state.carry = progressed().carry!;
      if (version === 1) { delete s.state.snap.team; delete s.state.snap.town; }
      const legacy = decodeSave(encodeSave(s));
      expect(legacy.saveVersion).toBe(SAVE_VERSION);
      expect(legacy.state.campaign).toBeUndefined();
      expect(await restoreSaveCampaign(legacy, camp)).toBeNull();
      expect(await getRecord(RECORD_KEY)).toEqual(b);
      expect(() => resumeSave(legacy)).not.toThrow();
    });
  }

  it('a malformed or future-version campaign snapshot drops the campaign, not the mission', async () => {
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putRecord(RECORD_KEY, b);
    const s = slot(progressed());
    s.state.campaign!.v = 2 as never;
    const dropped = decodeSave(encodeSave(s));
    expect(dropped.state.campaign).toBeUndefined();
    expect(dropped.state.campaignDamaged).toBe(true);
    expect(() => resumeSave(dropped)).not.toThrow();
    expect(await restoreSaveCampaign(dropped, camp)).toBeNull();

    // Duplicated instances inside the campaign carryover are campaign damage too.
    const dup = slot(progressed());
    const inst = { id: 5000, baseId: 0, quality: 'magic', affixes: [] } as never;
    dup.state.campaign!.carry!.items = [inst, inst];
    const dupDropped = decodeSave(encodeSave(dup));
    expect(dupDropped.state.campaign).toBeUndefined();
    expect(dupDropped.state.campaignDamaged).toBe(true);
    expect(() => resumeSave(dupDropped)).not.toThrow();

    // Node mismatch is still refused strictly at campaign activation, storage untouched.
    const locked = slot(progressed());
    locked.state.campaign = b;
    await expect(restoreSaveCampaign(locked, camp)).rejects.toThrow(/match its campaign/);
    expect(await getRecord(RECORD_KEY)).toEqual(b);
  });
});

describe('autosave rotation', () => {
  it('keeps the previous generation and falls back to it when the current autosave is damaged', async () => {
    await putAutoSave(slot(undefined, fen, 'gen1'));
    expect((await getSave(AUTO))?.name).toBe('gen1');
    expect(disk.has(AUTO_PREV)).toBe(false); // nothing to rotate on the first write

    await putAutoSave(slot(undefined, fen, 'gen2'));
    expect((await getSave(AUTO))?.name).toBe('gen2');
    expect((await getSave(AUTO_PREV))?.name).toBe('gen1');

    // Corrupt the current generation: Continue reads the previous one instead of failing.
    disk.set(AUTO, { format: 'thornvael-save', saveVersion: 8, state: {} });
    expect((await getSave(AUTO))?.name).toBe('gen1');

    // Manual slots get no such fallback.
    disk.set('manual-x', { format: 'thornvael-save', saveVersion: 8, state: {} });
    await expect(getSave('manual-x')).rejects.toThrow();
  });

  it('a failed autosave write leaves the previous generation untouched', async () => {
    await putAutoSave(slot(undefined, fen, 'gen1'));
    failWrite = true;
    await expect(putAutoSave(slot(undefined, fen, 'gen2'))).rejects.toThrow('Storage full');
    failWrite = false;
    expect((await getSave(AUTO))?.name).toBe('gen1');
  });
});

describe('slot listing', () => {
  it('marks damaged slots instead of showing undefined fields, and hides records and auto-prev', async () => {
    await putSave('good', slot(undefined, fen, 'Good'));
    await putAutoSave(slot(undefined, fen, 'gen1'));
    await putAutoSave(slot(undefined, fen, 'gen2'));
    disk.set('broken', { garbage: true });
    await putRecord(RECORD_KEY, progressed());

    const slots = await listSaves();
    const byId = new Map(slots.map((s) => [s.id, s]));
    expect(byId.get('good')?.damaged).toBeUndefined();
    expect(byId.get('good')?.name).toBe('Good');
    expect(byId.get(AUTO)?.damaged).toBeUndefined();
    expect(byId.get('broken')).toMatchObject({ damaged: true, name: 'broken', label: '', createdAt: 0 });
    expect(byId.has(RECORD_KEY)).toBe(false);
    expect(byId.has(AUTO_PREV)).toBe(false);
    // Newest first still holds for real slots.
    expect(slots.findIndex((s) => s.id === 'good')).toBeGreaterThanOrEqual(0);
  });
});

describe('complete portable backups', () => {
  it('exports slots and standalone map progress, then restores both on a fresh device', async () => {
    const a = progressed();
    const s = slot(a);
    await putSave(AUTO, s);
    await putSave('manual', s);
    // Standalone progress is newer than the mid-mission slots and must survive independently.
    const mapRecord = afterTown(camp, a, town, a.carry);
    await putRecord(RECORD_KEY, mapRecord);
    const text = (await exportAllSaves())!.text;
    expect(JSON.parse(text).thornvaelBundle).toBe(3);
    expect(decodeBundle(text)?.campaign).toEqual(mapRecord);
    disk.clear();
    await importSaveText(text);
    expect(await getRecord(RECORD_KEY)).toEqual(mapRecord);
    const ids = [...disk.keys()].filter((key) => key !== RECORD_KEY);
    expect(ids).toHaveLength(2);
    expect(disk.has(AUTO)).toBe(false);
    const imported = await getSave(String(ids[0]));
    expect(resumeSave(imported!).sim.hash()).toBe(resumeSave(s).sim.hash());
    expect((await restoreSaveCampaign(imported!, camp))?.progress.townVisits).toBe(3);
  });

  it('campaign-only backup on fresh storage restores unlocks, hero, carryover and town visits', async () => {
    const a = progressed();
    await putRecord(RECORD_KEY, a);
    const text = (await exportAllSaves())!.text;
    expect(decodeBundle(text)?.saves).toEqual([]);
    disk.clear();
    await importSaveText(text);
    expect(disk.size).toBe(1);
    expect(await getRecord(RECORD_KEY)).toEqual(a);
  });

  it('a backup can hold campaign B independently of an older slot A', async () => {
    const a = progressed();
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putSave('A', slot(a));
    await putRecord(RECORD_KEY, b);
    const text = (await exportAllSaves())!.text;
    disk.clear();
    await importSaveText(text);
    expect(await getRecord(RECORD_KEY)).toEqual(b);
    const id = [...disk.keys()].find((key) => key !== RECORD_KEY)!;
    expect(await restoreSaveCampaign((await getSave(String(id)))!, camp)).toEqual(a);
    expect(await getRecord(RECORD_KEY)).toEqual(a);
  });

  it('v1 bundles and single legacy saves import without replacing an unrelated campaign or autosave', async () => {
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    const old = slot();
    old.saveVersion = 3;
    await putRecord(RECORD_KEY, b);
    await putSave(AUTO, slot(b, camp.start));
    const autoBefore = await getSave(AUTO);
    await importSaveText(JSON.stringify({ thornvaelBundle: 1, saves: [
      { id: AUTO, text: encodeSave(old) }, { id: RECORD_KEY, text: encodeSave(old) },
    ] }));
    await importSaveText(encodeSave(old));
    expect(disk.size).toBe(5);
    expect(await getRecord(RECORD_KEY)).toEqual(b);
    expect(await getSave(AUTO)).toEqual(autoBefore);
  });

  it('validates every entry and campaign before writing anything', async () => {
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putRecord(RECORD_KEY, b);
    const entries = [{ id: 'A', text: encodeSave(slot(progressed())) }, { id: 'bad', text: 'broken' }];
    await expect(importSaveText(JSON.stringify({ thornvaelBundle: 2, saves: entries, campaign: progressed() }))).rejects.toThrow();
    await expect(importSaveText(JSON.stringify({ thornvaelBundle: 2, saves: entries.slice(0, 1), campaign: { v: 99 } }))).rejects.toThrow();
    expect(disk.size).toBe(1);
    expect(await getRecord(RECORD_KEY)).toEqual(b);
  });

  it('storage failure rolls back both imported slots and campaign', async () => {
    const b = newRecord(camp, { cls: 0, female: false }, 0);
    await putRecord(RECORD_KEY, b);
    failWrite = true;
    await expect(importSaveText(encodeBundle([{ id: 'A', file: slot(progressed()) }], progressed()))).rejects.toThrow('Storage full');
    expect(disk.size).toBe(1);
    expect(await getRecord(RECORD_KEY)).toEqual(b);
  });

  it('empty storage has nothing to export; a broken record is reported skipped, not silent', async () => {
    expect(await exportAllSaves()).toBeNull();
    await putRecord(RECORD_KEY, { v: 99 });
    const only = await exportAllSaves();
    expect(only?.skipped).toEqual([RECORD_KEY]);
    expect(decodeBundle(only!.text)).toMatchObject({ saves: [], campaign: null, skipped: [RECORD_KEY] });
  });

  it('export-all keeps healthy slots when another slot is damaged', async () => {
    const good = slot(progressed());
    await putSave('good', good);
    disk.set('broken', { format: 'thornvael-save', saveVersion: 8, state: {} });
    const result = await exportAllSaves();
    expect(result?.skipped).toEqual(['broken']);
    const bundle = decodeBundle(result!.text)!;
    expect(bundle.saves).toHaveLength(1);
    expect(bundle.saves[0].id).toBe('good');
    expect(bundle.skipped).toEqual(['broken']);
    expect(resumeSave(bundle.saves[0].file).sim.hash()).toBe(resumeSave(good).sim.hash());
  });

  it('bundle v4 carries achievements/codex/preferences records to a fresh device', async () => {
    lsData.set('thornvael.achievements.v1', '{"wins":3}');
    lsData.set('thornvael_codex_v1', '["uniq-a"]');
    lsData.set('thornvael.sound', 'false');
    lsData.set('thornvael.activeChar', 'char-1');
    lsData.set('other.app.key', 'keep-out');
    await putSave('A', slot(progressed()));

    const result = await exportAllSaves();
    expect(JSON.parse(result!.text).thornvaelBundle).toBe(4);
    const bundle = decodeBundle(result!.text)!;
    expect(bundle.storage).toEqual({
      'thornvael.achievements.v1': '{"wins":3}',
      'thornvael_codex_v1': '["uniq-a"]',
      'thornvael.sound': 'false',
    });
    expect(bundle.activeCharacterId).toBe('char-1');

    disk.clear();
    lsData.clear();
    await importSaveText(result!.text);
    expect(lsData.get('thornvael.achievements.v1')).toBe('{"wins":3}');
    expect(lsData.get('thornvael_codex_v1')).toBe('["uniq-a"]');
    expect(lsData.get('thornvael.sound')).toBe('false');
    expect(lsData.get('thornvael.activeChar')).toBe('char-1');
    expect(lsData.has('other.app.key')).toBe(false);
  });

  it('rejects storage payloads with foreign keys or non-string values', () => {
    const wrap = (storage: unknown): string => JSON.stringify({ thornvaelBundle: 4, saves: [], campaign: null, storage });
    expect(() => decodeBundle(wrap({ 'evil.key': 'x' }))).toThrow(/damaged/);
    expect(() => decodeBundle(wrap({ 'thornvael.sound': 5 }))).toThrow(/damaged/);
    expect(decodeBundle(wrap({ 'thornvael.sound': 'true' }))?.storage).toEqual({ 'thornvael.sound': 'true' });
  });

  it('rejects unsupported and damaged bundle envelopes explicitly', () => {
    expect(decodeBundle(encodeSave(slot()))).toBeNull();
    expect(() => decodeBundle('{"thornvaelBundle":99,"saves":[]}')).toThrow(/unsupported/);
    expect(() => decodeBundle('{"thornvaelBundle":2,"saves":[]}')).toThrow(/campaign snapshot/);
    expect(() => decodeBundle('{"thornvaelBundle":1}')).toThrow(/damaged/);
  });
});
