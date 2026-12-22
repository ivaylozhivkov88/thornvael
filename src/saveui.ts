import { play } from './audio';
import { encodeSave, makeSave, type SaveState } from './save';
import { AUTO, autoSlotFor, deleteAutoSave, deleteSave, getSave, importSaveText, isAutoSlot, listSaves, putAutoSave, putSave, type SlotInfo } from './savedb';
import { S } from './strings';

/**
 * Save slots sheet, autosave, the "continue" offer on start, file export and import, and the storage
 * notes for iPhone (Safari and the home-screen app keep separate storage).
 */

export interface SaveUiCtx {
  /** The state to save, or null when this game cannot be saved (no mission or no hero). */
  capture: () => SaveState | null;
  /** Mission name, hero and time for the slot list. */
  label: () => string;
  toast: (m: string, action?: { label: string; run: () => void }) => void;
  onOpen: () => void;
  standalone: boolean;
  ios: boolean;
  /** Persistent hero that owns this save (per-hero autosave slot + characterId tag, RDY8). */
  characterId?: () => string | null;
  /** Called after a successful write so the character list cache can be refreshed (RDY8). */
  onSaved?: (state: SaveState, info: { manual: boolean }) => void | Promise<unknown>;
}

/**
 * RDY8: the simulation is frozen while the Saves sheet is open, even without a manual
 * pause (Ivan lost HP and a companion behind the dialog). Main loop uses this single rule.
 */
export const simulationPaused = (s: { hidden: boolean; userPause: boolean; savesOpen: boolean }): boolean =>
  s.hidden || s.userPause || s.savesOpen;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function button(text: string, onclick: () => void): HTMLButtonElement {
  const b = el('button', '', text);
  b.type = 'button';
  b.onclick = onclick;
  return b;
}

const NOTE_KEY = 'thornvael.storageNote';
export const loadSlot = (id: string): void => {
  location.search = `?load=${encodeURIComponent(id)}`;
};

/** One autosave write result; retry only on an actual write failure (never when there is nothing to capture). */
type WriteResult = { ok: boolean; noState?: boolean };

export class SaveUi {
  private readonly root: HTMLElement;
  private persisted: boolean | null = null;
  private autoFailNotified = false;

  constructor(private readonly ctx: SaveUiCtx) {
    this.root = el('div', 'sheet saves');
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', S.save.title);
    this.root.hidden = true;
    document.body.append(this.root);
  }

  get open(): boolean {
    return !this.root.hidden;
  }

  toggle(): void {
    if (this.open) this.close();
    else void this.show();
  }

  close(): void {
    this.root.hidden = true;
  }

  async show(): Promise<void> {
    this.root.hidden = false;
    this.ctx.onOpen();
    await this.render();
  }

  /** Ask once for persistent storage; browsers grant it by their own rules. */
  private async persist(): Promise<void> {
    if (this.persisted !== null) return;
    try {
      this.persisted = (await navigator.storage?.persist?.()) ?? false;
    } catch {
      this.persisted = false;
    }
  }

  /** One capture + write attempt. Callers decide whether to retry (autosave retries with a FRESH capture). */
  private async write(id: string | null, name: string, auto: boolean): Promise<WriteResult> {
    const st = this.ctx.capture();
    if (!st) return { ok: false, noState: true };
    try {
      const charId = this.ctx.characterId?.() ?? null;
      const state: SaveState = charId && st.characterId !== charId ? { ...st, characterId: charId } : st;
      const slotId = auto ? autoSlotFor(charId) : (id ?? `slot-${Date.now()}`);
      const file = makeSave(name, this.ctx.label(), state);
      await (auto ? putAutoSave(file) : putSave(slotId, file));
      await this.persist();
      try {
        await this.ctx.onSaved?.(state, { manual: !auto });
      } catch {
        /* a cache refresh must never turn a saved game into a failed save */
      }
      return { ok: true };
    } catch (e) {
      if (!auto) this.ctx.toast(`${(e as Error).message}`);
      return { ok: false };
    }
  }

  async save(id: string | null, name: string, auto = false): Promise<boolean> {
    if (auto) return this.autosave();
    const r = await this.write(id, name, false);
    if (r.ok) {
      this.ctx.toast(S.save.saved);
      play('sfx_game_save', 4);
    } else if (r.noState) {
      this.ctx.toast(S.save.cannot);
    }
    return r.ok;
  }

  /**
   * Autosave with one retry after a transient failure. Each attempt captures the state
   * afresh, so the retry saves current progress rather than the stale failed snapshot.
   */
  async autosave(): Promise<boolean> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await this.write(AUTO, S.save.auto, true);
      if (r.ok) {
        this.autoFailNotified = false;
        return true;
      }
      if (r.noState) return false;
    }
    if (!this.autoFailNotified) {
      this.autoFailNotified = true;
      console.warn('autosave failed');
      this.ctx.toast(S.save.autoFailed);
    }
    return false;
  }

  private async exportSlot(id: string): Promise<void> {
    try {
      const s = await getSave(id);
      if (!s) return;
      const blob = new Blob([encodeSave(s)], { type: 'application/json' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = `thornvael-${s.name.replace(/[^\w-]+/g, '-').toLowerCase() || 'save'}.json`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) {
      // A damaged slot must surface a readable message, not an unhandled rejection (audit risk 4/rec 4).
      this.ctx.toast(`${S.save.loadFailed} ${(e as Error).message}`);
    }
  }

  private importFile(): void {
    const input = el('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        await importSaveText(await f.text());
        await this.persist();
        this.ctx.toast(S.save.imported);
        await this.render();
      } catch (e) {
        this.ctx.toast(`${S.save.loadFailed} ${(e as Error).message}`);
      }
    };
    input.click();
  }

  private async render(): Promise<void> {
    const r = this.root;
    r.replaceChildren();
    const head = el('div', 'sheet-head');
    head.append(el('h2', '', S.save.title), el('span', 'spacer'), button(S.hero.close, () => this.close()));
    r.append(head);
    const can = this.ctx.capture() !== null;
    const row = el('div', 'row');
    const name = el('input');
    name.type = 'text';
    name.placeholder = S.save.name;
    name.value = this.ctx.label().split(',')[0];
    name.maxLength = 40;
    const saveNew = button(S.save.saveNew, () => void this.save(null, name.value.trim() || S.save.title).then(() => this.render()));
    saveNew.disabled = !can;
    row.append(name, saveNew);
    r.append(can ? row : el('p', 'note', S.save.cannot));
    const list = el('div', 'lines');
    let slots: SlotInfo[] = [];
    let listFailed = false;
    try {
      slots = await listSaves();
    } catch (e) {
      // Never print "No saves yet" over a storage/connection error: that is not an empty shelf.
      listFailed = true;
      r.append(el('p', 'note', `${S.save.saveListFailed} ${(e as Error).message}`));
      r.append(button(S.save.retry, () => void this.render()));
    }
    for (const s of slots) {
      const line = el('div', 'line slot');
      const info = el('span', 'grow');
      const slotName = s.auto ? `${S.save.auto}${s.legacy ? ` (${S.save.legacyAutoTag})` : ''}` : s.name;
      info.append(el('b', '', slotName), el('br'), el('small', '', `${s.label} · ${new Date(s.createdAt).toLocaleString()}${s.damaged ? ` · ${S.save.damaged}` : ''}`));
      line.append(info, button(S.save.load, () => loadSlot(s.id)));
      if (!isAutoSlot(s.id) && can) line.append(button(S.save.overwrite, () => void this.save(s.id, s.name).then(() => this.render())));
      line.append(button(S.save.exportFile, () => void this.exportSlot(s.id)));
      line.append(
        button(S.save.del, () => {
          if (!confirm(S.save.confirmDel)) return;
          const del = isAutoSlot(s.id) ? deleteAutoSave(s.id) : deleteSave(s.id);
          void del.then(() => {
            this.ctx.toast(S.save.deleted);
            return this.render();
          });
        }),
      );
      list.append(line);
    }
    if (!listFailed) r.append(slots.length ? list : el('p', 'note', S.save.empty));
    const tools = el('div', 'row');
    tools.append(button(S.save.importFile, () => this.importFile()));
    r.append(tools);
    if (this.ctx.ios) r.append(el('p', 'note', this.ctx.standalone ? S.save.noteApp : S.save.noteSafari));
    const persisted = (await navigator.storage?.persisted?.().catch(() => false)) ?? false;
    r.append(el('p', 'note', persisted ? S.save.persisted : S.save.notPersisted));
  }

  /**
   * On start: offer to continue the active hero's own autosave (never a legacy untagged one),
   * and show the iPhone storage note once per context when it applies.
   */
  async greet(loading: boolean): Promise<void> {
    let slots: SlotInfo[] = [];
    try {
      slots = await listSaves();
    } catch {
      return;
    }
    const cid = this.ctx.characterId?.() ?? null;
    const autoId = autoSlotFor(cid);
    if (!loading && cid && slots.some((s) => s.id === autoId && s.characterId === cid && !s.legacy)) {
      this.ctx.toast(S.save.resume, { label: S.save.resumeBtn, run: () => loadSlot(autoId) });
    }
    let shown = false;
    try {
      shown = localStorage.getItem(NOTE_KEY) === '1';
    } catch {
      /* private mode */
    }
    if (this.ctx.ios && !shown && (this.ctx.standalone ? slots.length === 0 : slots.length > 0)) {
      if (!loading) setTimeout(() => this.ctx.toast(this.ctx.standalone ? S.save.noteApp : S.save.noteSafari), 3500);
      try {
        localStorage.setItem(NOTE_KEY, '1');
      } catch {
        /* private mode */
      }
    }
  }
}
