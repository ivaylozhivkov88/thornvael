import type { Campaign } from './campaign';
import { RECORD_KEY, type CampaignRecord } from './flow';
import { campaignForSave, campaignSnapshot, decodeSave, migrateSave, type SaveFile } from './save';
import { decodeBundle, encodeBundle, isStorageKey, type CharactersStorePayload } from './savebundle';

/** Save slots in IndexedDB. One store, keyed by slot id; `auto` is the autosave. Values are save envelopes as they are. */
const DB = 'thornvael';
const STORE = 'saves';
export const AUTO = 'auto';
/** Previous autosave generation, kept so a bad capture cannot erase the last good one (Q5 rotation). Hidden from the slot list and exports. */
export const AUTO_PREV = 'auto-prev';

export interface SlotInfo {
  id: string;
  name: string;
  label: string;
  createdAt: number;
  /** The stored envelope fails migration/validation; name/label may be placeholders (Q5). */
  damaged?: boolean;
}

let opening: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  opening ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => {
      opening = null;
      reject(r.error);
    };
  });
  return opening;
}

async function run<T>(mode: IDBTransactionMode, body: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = body(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Non-save records (the campaign progress) live in the same store under their own key; they never show in the slot list. */
export const RECORD_KEYS = ['campaign', 'characters'];
export const putRecord = (key: string, value: unknown): Promise<unknown> => run('readwrite', (s) => s.put(value, key));
export const getRecord = (key: string): Promise<unknown> => run('readonly', (s) => s.get(key));
export const deleteRecord = (key: string): Promise<unknown> => run('readwrite', (s) => s.delete(key));

export const putSave =(id: string, save: SaveFile): Promise<unknown> => run('readwrite', (s) => s.put(save, id));
export const deleteSave = (id: string): Promise<unknown> => run('readwrite', (s) => s.delete(id));

/**
 * Autosave with one-generation rotation: the current `auto` is first copied to
 * `auto-prev` in the same transaction that writes the new `auto`, so a failed or
 * corrupt capture leaves the previous generation readable via getSave's fallback.
 */
export async function putAutoSave(save: SaveFile): Promise<unknown> {
  const prev = await run<unknown>('readonly', (s) => s.get(AUTO));
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    if (prev) store.put(prev, AUTO_PREV);
    store.put(save, AUTO);
    tx.oncomplete = () => resolve(undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function getSave(id: string): Promise<SaveFile | null> {
  const raw = await run<unknown>('readonly', (s) => s.get(id));
  if (!raw) return null;
  try {
    return migrateSave(raw);
  } catch (e) {
    // A damaged autosave falls back to the previous generation instead of dead-ending Continue.
    if (id === AUTO) {
      const prev = await run<unknown>('readonly', (s) => s.get(AUTO_PREV));
      if (prev) return migrateSave(prev);
    }
    throw e;
  }
}

/** Activating a slot explicitly replaces the global record with that slot's own snapshot. */
export async function restoreSaveCampaign(save: SaveFile, campaign: Campaign): Promise<CampaignRecord | null> {
  const rec = campaignForSave(save, campaign);
  if (rec) await putRecord(RECORD_KEY, rec);
  return rec;
}

export interface ExportAllResult {
  text: string;
  /** Ids of damaged records left out of the backup (the healthy ones are exported regardless). */
  skipped: string[];
}

/**
 * Read slots and the map-only campaign together. One damaged record no longer sinks the
 * whole backup (audit risk 3): healthy slots are exported and the damaged ids come back
 * in `skipped` (also recorded inside the bundle). Null only when storage is truly empty.
 */
export async function exportAllSaves(): Promise<ExportAllResult | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const keys = store.getAllKeys();
    const values = store.getAll();
    tx.oncomplete = () => {
      try {
        const entries: Array<{ id: string; file: SaveFile }> = [];
        const skipped: string[] = [];
        let campaign: CampaignRecord | null = null;
        let characters: CharactersStorePayload | null = null;
        for (const [i, key] of keys.result.entries()) {
          if (key === RECORD_KEY) {
            try { campaign = campaignSnapshot(values.result[i]); } catch { skipped.push(RECORD_KEY); }
          }
          else if (key === 'characters') characters = values.result[i] as CharactersStorePayload;
          else if (String(key) === AUTO_PREV) { /* hidden rotation copy; `auto` itself is exported */ }
          else if (!RECORD_KEYS.includes(String(key))) {
            try { entries.push({ id: String(key), file: migrateSave(values.result[i]) }); }
            catch { skipped.push(String(key)); }
          }
        }
        const activeId = typeof localStorage !== 'undefined' ? localStorage.getItem('thornvael.activeChar') : null;
        const storage = collectStorageRecords();
        if (!entries.length && !campaign && !characters && !skipped.length && !Object.keys(storage).length) resolve(null);
        else resolve({ text: encodeBundle(entries, campaign, characters, activeId, skipped, storage), skipped });
      } catch (e) {
        reject(e);
      }
    };
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/**
 * Thornvael's own localStorage records (achievements, codex, preferences — E2), for the
 * all-saves bundle. The active-character pointer travels as its own field, not here.
 */
function collectStorageRecords(): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof localStorage === 'undefined') return out;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !isStorageKey(k) || k === 'thornvael.activeChar') continue;
      const v = localStorage.getItem(k);
      if (v !== null) out[k] = v;
    }
  } catch { /* storage denied: export what we have */ }
  return out;
}

/** Validate the whole file first, then import slots + campaign + characters atomically. Never reuse source keys. */
export async function importSaveText(text: string): Promise<void> {
  const bundle = decodeBundle(text);
  const saves = bundle ? bundle.saves.map((s) => s.file) : [decodeSave(text)];
  const campaign = bundle?.campaign;
  const characters = bundle?.characters ?? null;
  const db = await open();
  const prefix = `slot-import-${crypto.randomUUID()}`;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const [i, save] of saves.entries()) store.add(save, `${prefix}-${i}`);
    // v1 bundles and single saves have no standalone record: leave the device's campaign alone.
    if (campaign) store.put(campaign, RECORD_KEY);
    if (characters) store.put(characters, 'characters');
    tx.oncomplete = () => {
      // Only after the transaction committed: an aborted import must not move the active
      // character pointer while the slots stay untouched (audit risk 8). Bundle v4
      // localStorage records go first so the explicit activeCharacterId field wins.
      if (bundle?.storage && typeof localStorage !== 'undefined') {
        for (const [k, v] of Object.entries(bundle.storage)) {
          if (!isStorageKey(k)) continue;
          try { localStorage.setItem(k, v); } catch { /* one full/blocked key must not sink the import */ }
        }
      }
      if (bundle?.activeCharacterId && typeof localStorage !== 'undefined') {
        try { localStorage.setItem('thornvael.activeChar', bundle.activeCharacterId); } catch { /* storage denied */ }
      }
      resolve();
    };
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Every slot, newest first (the autosave included). */
export async function listSaves(): Promise<SlotInfo[]> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const out: SlotInfo[] = [];
    const req = db.transaction(STORE).objectStore(STORE).openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) {
        resolve(out.sort((a, b) => b.createdAt - a.createdAt));
        return;
      }
      const v = c.value as SaveFile;
      if (RECORD_KEYS.includes(String(c.key)) || String(c.key) === AUTO_PREV) {
        c.continue();
        return;
      }
      // Validate before showing: a damaged slot is marked instead of rendering undefined
      // fields / NaN dates (audit risk 6). Migration runs on a clone, never the stored value.
      let damaged = false;
      try { migrateSave(structuredClone(v)); } catch { damaged = true; }
      out.push({
        id: String(c.key),
        name: typeof v?.name === 'string' && v.name ? v.name : String(c.key),
        label: typeof v?.label === 'string' ? v.label : '',
        createdAt: typeof v?.createdAt === 'number' ? v.createdAt : 0,
        ...(damaged ? { damaged } : {}),
      });
      c.continue();
    };
    req.onerror = () => reject(req.error);
  });
}
