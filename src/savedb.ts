import type { Campaign } from './campaign';
import { RECORD_KEY, type CampaignRecord } from './flow';
import { campaignForSave, campaignSnapshot, decodeSave, migrateSave, type SaveFile } from './save';
import { decodeBundle, encodeBundle, isStorageKey, type CharactersStorePayload } from './savebundle';

/** Save slots in IndexedDB. One store, keyed by slot id; `auto` is the legacy autosave, `auto:<characterId>` the per-hero one. Values are save envelopes as they are. */
const DB = 'thornvael';
const STORE = 'saves';
export const AUTO = 'auto';
/** Previous autosave generation, kept so a bad capture cannot erase the last good one (Q5 rotation). Hidden from the slot list and exports. */
export const AUTO_PREV = 'auto-prev';
/** Per-hero autosave slot prefix (RDY8): Continue can never load another hero's autosave. */
export const AUTO_PREFIX = 'auto:';
export const AUTO_PREV_PREFIX = 'auto-prev:';

/** Slot that holds the autosave for a hero; null/empty keeps the legacy untagged slot. */
export const autoSlotFor = (characterId: string | null | undefined): string =>
  characterId && characterId.trim() ? `${AUTO_PREFIX}${characterId}` : AUTO;
export const autoPrevSlotFor = (slotId: string): string =>
  slotId === AUTO ? AUTO_PREV : slotId.startsWith(AUTO_PREFIX) ? `${AUTO_PREV_PREFIX}${slotId.slice(AUTO_PREFIX.length)}` : AUTO_PREV;
export const isAutoSlot = (id: string): boolean => id === AUTO || id.startsWith(AUTO_PREFIX);
export const isAutoPrevSlot = (id: string): boolean => id === AUTO_PREV || id.startsWith(AUTO_PREV_PREFIX);

export interface SlotInfo {
  id: string;
  name: string;
  label: string;
  createdAt: number;
  /** The stored envelope fails migration/validation; name/label may be placeholders (Q5). */
  damaged?: boolean;
  /** Autosave slot (legacy `auto` or per-hero `auto:<id>`). */
  auto?: boolean;
  /** Legacy untagged autosave (no characterId): listed for explicit load only, never auto-adopted by Continue. */
  legacy?: boolean;
  /** Hero that owns this save, when the envelope carries one. */
  characterId?: string;
}

let opening: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  if (opening) return opening;
  const p = new Promise<IDBDatabase>((resolve, reject) => {
    let r: IDBOpenDBRequest;
    try {
      r = indexedDB.open(DB, 1);
    } catch (e) {
      reject(e);
      return;
    }
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
    };
    r.onsuccess = () => {
      const db = r.result;
      // A closed browser connection must never stay cached: the next call reopens.
      const drop = (): void => {
        if (opening === p) opening = null;
      };
      db.onclose = drop;
      db.onversionchange = () => {
        try {
          db.close();
        } catch {
          /* already closed */
        }
        drop();
      };
      resolve(db);
    };
    r.onerror = () => {
      if (opening === p) opening = null;
      reject(r.error);
    };
  });
  opening = p;
  p.catch(() => {
    if (opening === p) opening = null;
  });
  return p;
}

/** Transient IndexedDB connection/transaction ended (browser closed it, tab slept, version change). */
export function isConnectionError(e: unknown): boolean {
  const err = e as { name?: string; message?: string } | null;
  if (err?.name === 'InvalidStateError' || err?.name === 'TransactionInactiveError') return true;
  const msg = String(err?.message ?? e ?? '');
  return /connection is closing|database connection is closed|connection.*closed|transaction.*(finished|inactive|not active)|The database connection is closing/i.test(msg);
}

/**
 * Run a database operation against the cached connection. A connection that closed throws
 * "The database connection is closing." (or a transaction InvalidStateError); the cached
 * promise is dropped and the operation gets ONE reopen + retry. Other errors propagate.
 */
async function withDb<T>(body: (db: IDBDatabase) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const db = await open();
    try {
      return await body(db);
    } catch (e) {
      if (!isConnectionError(e)) throw e;
      opening = null;
      if (attempt === 0) continue;
      throw e;
    }
  }
}

async function run<T>(mode: IDBTransactionMode, body: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return withDb(
    (db) =>
      new Promise<T>((resolve, reject) => {
        let tx: IDBTransaction;
        try {
          tx = db.transaction(STORE, mode);
        } catch (e) {
          reject(e);
          return;
        }
        let req: IDBRequest;
        try {
          req = body(tx.objectStore(STORE));
        } catch (e) {
          reject(e);
          return;
        }
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

/** Non-save records (the campaign progress) live in the same store under their own key; they never show in the slot list. */
export const RECORD_KEYS = ['campaign', 'characters'];
export const putRecord = (key: string, value: unknown): Promise<unknown> => run('readwrite', (s) => s.put(value, key));
export const getRecord = (key: string): Promise<unknown> => run('readonly', (s) => s.get(key));
export const deleteRecord = (key: string): Promise<unknown> => run('readwrite', (s) => s.delete(key));

export const putSave = (id: string, save: SaveFile): Promise<unknown> => run('readwrite', (s) => s.put(save, id));
export const deleteSave = (id: string): Promise<unknown> => run('readwrite', (s) => s.delete(id));
/** Delete an autosave slot and its previous-generation copy. */
export const deleteAutoSave = async (slotId: string): Promise<void> => {
  await deleteSave(slotId).catch(() => undefined);
  await deleteSave(autoPrevSlotFor(slotId)).catch(() => undefined);
};

/**
 * Autosave with one-generation rotation: the current generation of this hero's autosave is
 * first copied to its `auto-prev` slot in the same transaction that writes the new one, so a
 * failed or corrupt capture leaves the previous generation readable via getSave's fallback.
 */
export async function putAutoSave(save: SaveFile): Promise<unknown> {
  const slot = autoSlotFor(save.state.characterId);
  const prevSlot = autoPrevSlotFor(slot);
  const prev = await run<unknown>('readonly', (s) => s.get(slot));
  return withDb(
    (db) =>
      new Promise((resolve, reject) => {
        let tx: IDBTransaction;
        try {
          tx = db.transaction(STORE, 'readwrite');
        } catch (e) {
          reject(e);
          return;
        }
        const store = tx.objectStore(STORE);
        if (prev) store.put(prev, prevSlot);
        store.put(save, slot);
        tx.oncomplete = () => resolve(undefined);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export async function getSave(id: string): Promise<SaveFile | null> {
  const raw = await run<unknown>('readonly', (s) => s.get(id));
  if (!raw) return null;
  try {
    return migrateSave(raw);
  } catch (e) {
    // A damaged autosave falls back to the previous generation instead of dead-ending Continue.
    if (isAutoSlot(id)) {
      const prev = await run<unknown>('readonly', (s) => s.get(autoPrevSlotFor(id)));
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
  return withDb(
    (db) =>
      new Promise((resolve, reject) => {
        let tx: IDBTransaction;
        try {
          tx = db.transaction(STORE, 'readonly');
        } catch (e) {
          reject(e);
          return;
        }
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
                try {
                  campaign = campaignSnapshot(values.result[i]);
                } catch {
                  skipped.push(RECORD_KEY);
                }
              } else if (key === 'characters') characters = values.result[i] as CharactersStorePayload;
              else if (isAutoPrevSlot(String(key))) {
                /* hidden rotation copy; the current autosave itself is exported */
              } else if (!RECORD_KEYS.includes(String(key))) {
                try {
                  entries.push({ id: String(key), file: migrateSave(values.result[i]) });
                } catch {
                  skipped.push(String(key));
                }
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
      }),
  );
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
  } catch {
    /* storage denied: export what we have */
  }
  return out;
}

/** Validate the whole file first, then import slots + campaign + characters atomically. Never reuse source keys. */
export async function importSaveText(text: string): Promise<void> {
  const bundle = decodeBundle(text);
  const saves = bundle ? bundle.saves.map((s) => s.file) : [decodeSave(text)];
  const campaign = bundle?.campaign;
  const characters = bundle?.characters ?? null;
  const prefix = `slot-import-${crypto.randomUUID()}`;
  return withDb(
    (db) =>
      new Promise<void>((resolve, reject) => {
        let tx: IDBTransaction;
        try {
          tx = db.transaction(STORE, 'readwrite');
        } catch (e) {
          reject(e);
          return;
        }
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
              try {
                localStorage.setItem(k, v);
              } catch {
                /* one full/blocked key must not sink the import */
              }
            }
          }
          if (bundle?.activeCharacterId && typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem('thornvael.activeChar', bundle.activeCharacterId);
            } catch {
              /* storage denied */
            }
          }
          resolve();
        };
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

/** Every slot, newest first (the autosaves included; legacy `auto` is listed but marked). */
export async function listSaves(): Promise<SlotInfo[]> {
  return withDb(
    (db) =>
      new Promise<SlotInfo[]>((resolve, reject) => {
        const out: SlotInfo[] = [];
        let req: IDBRequest;
        try {
          req = db.transaction(STORE).objectStore(STORE).openCursor();
        } catch (e) {
          reject(e);
          return;
        }
        req.onsuccess = () => {
          const c = req.result as IDBCursorWithValue | null;
          if (!c) {
            resolve(out.sort((a, b) => b.createdAt - a.createdAt));
            return;
          }
          const v = c.value as SaveFile;
          const id = String(c.key);
          if (RECORD_KEYS.includes(id) || isAutoPrevSlot(id)) {
            c.continue();
            return;
          }
          // Validate before showing: a damaged slot is marked instead of rendering undefined
          // fields / NaN dates (audit risk 6). Migration runs on a clone, never the stored value.
          let damaged = false;
          try {
            migrateSave(structuredClone(v));
          } catch {
            damaged = true;
          }
          const charId = typeof v?.state?.characterId === 'string' && v.state.characterId ? v.state.characterId : undefined;
          const auto = isAutoSlot(id);
          out.push({
            id,
            name: typeof v?.name === 'string' && v.name ? v.name : id,
            label: typeof v?.label === 'string' ? v.label : '',
            createdAt: typeof v?.createdAt === 'number' ? v.createdAt : 0,
            ...(damaged ? { damaged } : {}),
            ...(auto ? { auto: true } : {}),
            ...(auto && !charId && id === AUTO ? { legacy: true } : {}),
            ...(charId ? { characterId: charId } : {}),
          });
          c.continue();
        };
        req.onerror = () => reject(req.error);
      }),
  );
}
