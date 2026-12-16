import type { CampaignRecord } from './flow';
import { campaignSnapshot, decodeSave, encodeSave, type SaveFile } from './save';

/** One file holding every save slot, so a phone can back up everything with a single download. */
export interface BundleEntry {
  id: string;
  file: SaveFile;
}

export interface CharactersStorePayload {
  v: number;
  list: unknown[];
}

export interface SaveBundle {
  saves: BundleEntry[];
  campaign: CampaignRecord | null;
  characters?: CharactersStorePayload | null;
  activeCharacterId?: string | null;
  /** Slot ids that were damaged in the source storage and left out of this backup (Q5). */
  skipped?: string[];
  /** localStorage records (achievements/codex/preferences, bundle v4, E2) keyed by storage key. */
  storage?: Record<string, string> | null;
}

/** Only Thornvael's own localStorage keys may travel in a backup (E2). */
export const STORAGE_KEY_PREFIXES = ['thornvael.', 'thornvael_'] as const;
export const isStorageKey = (k: string): boolean => STORAGE_KEY_PREFIXES.some((p) => k.startsWith(p));

function validStoragePayload(raw: unknown): Record<string, string> | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'object' || Array.isArray(raw)) throw new Error('This backup is damaged.');
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!isStorageKey(k) || typeof v !== 'string') throw new Error('This backup is damaged.');
    out[k] = v;
  }
  return out;
}

function validCharactersPayload(raw: unknown): CharactersStorePayload | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== 'object') throw new Error('This character roster snapshot is damaged.');
  const obj = raw as { v?: unknown; list?: unknown };
  if (obj.v !== 1 || !Array.isArray(obj.list)) throw new Error('This character roster snapshot is damaged.');
  for (const c of obj.list) {
    if (!c || typeof c !== 'object') throw new Error('This character roster snapshot is damaged.');
    const ch = c as { id?: unknown; name?: unknown; cls?: unknown; female?: unknown; diff?: unknown };
    if (
      typeof ch.id !== 'string' ||
      typeof ch.name !== 'string' ||
      typeof ch.cls !== 'number' ||
      typeof ch.female !== 'boolean' ||
      typeof ch.diff !== 'number'
    ) {
      throw new Error('This character roster snapshot is damaged.');
    }
  }
  return structuredClone(obj as CharactersStorePayload);
}

export function encodeBundle(
  entries: readonly BundleEntry[],
  campaign: CampaignRecord | null = null,
  characters: CharactersStorePayload | null = null,
  activeCharacterId: string | null = null,
  skipped: readonly string[] = [],
  storage: Record<string, string> | null = null,
): string {
  const storageClean = validStoragePayload(storage ?? null);
  const hasStorage = storageClean !== null && Object.keys(storageClean).length > 0;
  const payload: Record<string, unknown> = {
    // v4 only when localStorage records actually travel (E2); plain backups stay v3.
    thornvaelBundle: hasStorage ? 4 : 3,
    saves: entries.map((e) => ({ id: e.id, text: encodeSave(e.file) })),
    campaign: campaign === null ? null : campaignSnapshot(campaign),
  };
  if (characters !== null && characters !== undefined) payload.characters = validCharactersPayload(characters);
  if (activeCharacterId !== null && activeCharacterId !== undefined) payload.activeCharacterId = String(activeCharacterId);
  if (skipped.length) payload.skipped = [...skipped];
  if (hasStorage) payload.storage = storageClean;
  return JSON.stringify(payload);
}

/** Returns null when the text is not a bundle (a plain single save); throws when a bundle is damaged. */
export function decodeBundle(text: string): SaveBundle | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object' || !('thornvaelBundle' in raw)) return null;
  const b = raw as {
    thornvaelBundle?: number;
    saves?: Array<{ id: string; text: string }>;
    campaign?: unknown;
    characters?: unknown;
    activeCharacterId?: unknown;
    skipped?: unknown;
    storage?: unknown;
  };
  if (b.thornvaelBundle !== 1 && b.thornvaelBundle !== 2 && b.thornvaelBundle !== 3 && b.thornvaelBundle !== 4) {
    throw new Error('This backup is from an unsupported version.');
  }
  if (!Array.isArray(b.saves)) throw new Error('This backup is damaged.');
  const saves = b.saves.map((s) => {
    if (!s || typeof s.id !== 'string' || typeof s.text !== 'string') throw new Error('This backup is damaged.');
    return { id: s.id, file: decodeSave(s.text) };
  });
  const campaign = b.thornvaelBundle === 1 || b.campaign === null ? null : campaignSnapshot(b.campaign);
  const characters = b.thornvaelBundle >= 3 && b.characters !== undefined ? validCharactersPayload(b.characters) : null;
  const activeCharacterId =
    b.thornvaelBundle >= 3 && typeof b.activeCharacterId === 'string' ? b.activeCharacterId : null;
  const skipped = Array.isArray(b.skipped) ? b.skipped.filter((x): x is string => typeof x === 'string') : [];
  const storage = b.storage !== undefined ? validStoragePayload(b.storage) : null;
  return {
    saves,
    campaign,
    ...(characters !== null ? { characters } : {}),
    ...(activeCharacterId !== null ? { activeCharacterId } : {}),
    ...(skipped.length ? { skipped } : {}),
    ...(storage !== null ? { storage } : {}),
  };
}
