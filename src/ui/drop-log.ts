/**
 * RB-04 — drop log in the Riteborn shape, our palette.
 *
 * A bottom-left stack of at most four text rows. No panel or background: a 1 px
 * dark shadow carries the glyphs over the battlefield. The newest row sits at the
 * bottom and the oldest falls off the top. Rows hold full brightness for 4 s,
 * then fade and are removed by 5.5 s.
 *
 * Measured shape (`.planning/RITEBORN-SPEC.md` §3): 4 rows, 24 px pitch, cap 14,
 * `·` bullet, long lines clipped at the playfield edge. Typeset as background
 * copy rather than a heading: the HUD runs on a different scale than the 608 px
 * capture the spec was measured on, so 15 px/20 px medium with no caps fits.
 *
 * Rarity colour comes only from `src/fx/cursor-target.ts` (`RARITY_COLORS`); this
 * module never keeps a second per-rarity palette. Gold is deliberately meta grey
 * so it never outshines an item drop; quest rows use the measured quest lilac.
 */

import type { ItemRarity } from '../sim/town';
import { RARITY_COLORS } from '../fx/cursor-target';

export const DROP_LOG_MAX_ROWS = 4;
export const DROP_LOG_ROW_LIFETIME_MS = 5500;
export const DROP_LOG_FADE_MS = 1500;

/** Measured quest-row colour (`#C8C0F8`). Not a rarity, so it lives here. */
export const DROP_LOG_QUEST_COLOR = 0xc8c0f8;

/** Meta grey (`#A39FAA`) — gold is plumbing, not loot, so it stays quiet. */
export const DROP_LOG_GOLD_COLOR = 0xa39faa;

export type DropLogKind = 'item' | 'gold' | 'quest' | 'grail';

/** Grail notices share the feed but stay gold, brighter than any item rarity row. */
export const DROP_LOG_GRAIL_COLOR = 0xffd76a;

export interface DropLogRow {
  readonly id: number;
  readonly kind: DropLogKind;
  readonly text: string;
  readonly color: number;
  readonly bornAt: number;
}

export interface DropLogSpec {
  readonly kind: DropLogKind;
  readonly text: string;
  readonly color: number;
}

/**
 * Items may grow a "where to use it" hint later; today none carries one, so the
 * item row is just its name. Reading the field here (instead of inventing text)
 * keeps the log honest when the data appears.
 */
export interface ItemUseAt {
  /** Present only so a real `ItemDef` is structurally assignable to this probe. */
  readonly name?: string;
  readonly useAt?: string;
}

export function itemUseAt(def: ItemUseAt): string | null {
  const where = def.useAt?.trim();
  return where ? where : null;
}

/** `The Red Tithe` or `The Red Tithe (use it at the Hollow Stair)`. */
export function itemLine(name: string, useAt?: string | null): string {
  const where = useAt?.trim();
  return where ? `${name} (use it at ${where})` : name;
}

/** `142 gold` — the amount as the sim reported it. */
export function goldLine(amount: number): string {
  return `${Math.max(0, Math.round(amount))} gold`;
}

export function rarityColor(rarity: ItemRarity): number {
  return RARITY_COLORS[rarity] ?? RARITY_COLORS.normal;
}

/**
 * Pure stack: no DOM, so the cap, order, fade and colours are unit-testable in
 * the node test environment.
 */
export class DropLogStack {
  private rows: DropLogRow[] = [];
  private nextId = 1;

  constructor(
    readonly maxRows: number = DROP_LOG_MAX_ROWS,
    readonly lifetimeMs: number = DROP_LOG_ROW_LIFETIME_MS,
    readonly fadeMs: number = DROP_LOG_FADE_MS,
  ) {}

  /** Rows oldest → newest; the newest is rendered at the bottom. */
  get entries(): readonly DropLogRow[] {
    return this.rows;
  }

  push(spec: DropLogSpec, now: number): DropLogRow {
    const row: DropLogRow = {
      id: this.nextId++,
      kind: spec.kind,
      text: spec.text,
      color: spec.color,
      bornAt: now,
    };
    this.rows.push(row);
    while (this.rows.length > this.maxRows) this.rows.shift();
    return row;
  }

  /** Drops rows past their lifetime; returns the ids that were removed. */
  tick(now: number): number[] {
    const removed: number[] = [];
    this.rows = this.rows.filter((row) => {
      if (now - row.bornAt >= this.lifetimeMs) {
        removed.push(row.id);
        return false;
      }
      return true;
    });
    return removed;
  }

  /** 1 while fresh, then a linear fade over the last `fadeMs` of the lifetime. */
  opacityOf(row: DropLogRow, now: number): number {
    const age = Math.max(0, now - row.bornAt);
    const fadeStart = Math.max(0, this.lifetimeMs - this.fadeMs);
    if (age <= fadeStart) return 1;
    return Math.max(0, 1 - (age - fadeStart) / this.fadeMs);
  }

  clear(): void {
    this.rows = [];
  }
}

/**
 * DOM shell around the stack. The game loop calls `update(now)` once per frame so
 * fading shares the sim clock and needs no timer of its own.
 *
 * `aria-live="polite"` announces pickups without interrupting play; the element
 * is `pointer-events: none` so it never eats a click aimed at the battlefield.
 */
export class DropLog {
  readonly stack = new DropLogStack();
  private readonly root: HTMLElement;
  private readonly nodes = new Map<number, HTMLElement>();

  constructor(doc: Document = document) {
    this.root = doc.createElement('div');
    this.root.id = 'drop-log';
    this.root.setAttribute('aria-live', 'polite');
    this.root.setAttribute('aria-relevant', 'additions');
    this.root.setAttribute('aria-atomic', 'false');
    doc.body.append(this.root);
  }

  /**
   * False while the compact phone HUD is active: CSS hides the log there (the
   * bottom-left is the virtual stick), so callers can keep the toast as the only
   * pickup feedback on that layout.
   */
  get enabled(): boolean {
    return !document.body.classList.contains('hud-compact');
  }

  pushItem(name: string, rarity: ItemRarity, useAt?: string | null): void {
    this.push('item', itemLine(name, useAt), rarityColor(rarity));
  }

  pushGold(amount: number): void {
    if (amount <= 0) return;
    this.push('gold', goldLine(amount), DROP_LOG_GOLD_COLOR);
  }

  pushQuest(text: string): void {
    const line = text.trim();
    if (!line) return;
    this.push('quest', line, DROP_LOG_QUEST_COLOR);
  }

  /** Rare Grail discovery / roll upgrade - same feed as drops, gold accent. */
  pushGrail(text: string): void {
    const line = text.trim();
    if (!line) return;
    this.push('grail', line, DROP_LOG_GRAIL_COLOR);
  }

  push(kind: DropLogKind, text: string, color: number): void {
    const row = this.stack.push(
      { kind, text, color },
      typeof performance === 'undefined' ? Date.now() : performance.now(),
    );

    const node = document.createElement('div');
    node.className = 'drop-log__row';
    node.dataset.kind = kind;
    // Full line in the tooltip: the row clips to the HUD width, the title keeps
    // the whole name one hover away.
    node.title = row.text;
    const bullet = document.createElement('span');
    bullet.className = 'drop-log__bullet';
    bullet.textContent = kind === 'grail' ? '✦' : '·';
    const label = document.createElement('span');
    label.className = 'drop-log__text';
    label.textContent = row.text;
    label.style.color = cssColor(row.color);
    node.append(bullet, label);
    this.nodes.set(row.id, node);
    this.root.append(node);

    // The cap drops the oldest row from the stack; mirror that in the DOM.
    const live = new Set(this.stack.entries.map((r) => r.id));
    for (const [id, el] of this.nodes) {
      if (!live.has(id)) {
        el.remove();
        this.nodes.delete(id);
      }
    }
    this.update(typeof performance === 'undefined' ? Date.now() : performance.now());
  }

  /** Advance the fade and remove expired rows. Call once per frame. */
  update(now: number): void {
    for (const id of this.stack.tick(now)) {
      this.nodes.get(id)?.remove();
      this.nodes.delete(id);
    }
    for (const row of this.stack.entries) {
      const node = this.nodes.get(row.id);
      if (node) node.style.opacity = this.stack.opacityOf(row, now).toFixed(3);
    }
  }

  dispose(): void {
    this.root.remove();
    this.nodes.clear();
    this.stack.clear();
  }
}

function cssColor(color: number): string {
  return `#${(color & 0xffffff).toString(16).padStart(6, '0')}`;
}
