/**
 * Act I playtest telemetry (opt-in, inert by default).
 *
 * Enabled only when the page URL carries `?playtest=1`. Without the flag every
 * public method returns immediately: no listeners, no allocations, no writes.
 * Enabled, it keeps a ring buffer of the last ~20 000 events and mirrors it to
 * `localStorage['thornvael:playtest']`, throttled so it cannot stall a frame.
 */

export type PlaytestValue = string | number | boolean | null | undefined;

export interface EventFields {
  x?: number;
  y?: number;
  zone?: string;
  npc?: string;
  quest?: string;
  family?: string;
  /** Monster kind index, for packs that carry no family id. */
  unitKind?: number;
  /** Loot rank of a slain monster (`normal`, `champion`, `elite`, `superUnique`, `boss`, `minion`). */
  rank?: string;
  value?: number;
  detail?: string;
}

export interface PlaytestEvent extends EventFields {
  /** Monotonic milliseconds since this session started. */
  t: number;
  /** ISO wall clock, stamped on the first event of the session only. */
  wall?: string;
  kind: string;
}

export interface TelemetryStats {
  enabled: boolean;
  count: number;
  capacity: number;
  dropped: number;
  firstT: number | null;
  lastT: number | null;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface TelemetryOptions {
  /** Force the flag on or off (tests). Defaults to the `?playtest=1` URL check. */
  enabled?: boolean;
  /** Monotonic clock in ms (tests inject one). */
  now?: () => number;
  /** Wall clock provider (tests inject one). */
  wall?: () => string;
  /** Where events are mirrored. `null` disables persistence. */
  storage?: StorageLike | null;
  capacity?: number;
  /** Install `window.__playtest`, global error hooks and the frame watcher. */
  install?: boolean;
}

export const STORAGE_KEY = "thornvael:playtest";
export const DEFAULT_CAPACITY = 20_000;

const MIN_FLUSH_MS = 500;
const EVENT_FLUSH = 25;
const TIME_FLUSH = 2_000;
const MOVE_THROTTLE_MS = 5_000;
const STALL_MS = 250;
const MAX_DETAIL = 500;

const FIELDS: (keyof EventFields)[] = [
  "x",
  "y",
  "zone",
  "npc",
  "quest",
  "family",
  "unitKind",
  "rank",
  "value",
  "detail",
];

function defaultNow(): number {
  const perf = (globalThis as { performance?: { now?: () => number } })
    .performance;
  return typeof perf?.now === "function" ? perf.now() : Date.now();
}

function defaultWall(): string {
  return new Date().toISOString();
}

function defaultStorage(): StorageLike | null {
  try {
    return (globalThis as { localStorage?: StorageLike }).localStorage ?? null;
  } catch {
    return null;
  }
}

/** True when the current address asks for playtest mode. */
export function playtestFlagEnabled(
  search: string = typeof location === "undefined" ? "" : location.search,
): boolean {
  try {
    return new URLSearchParams(search).get("playtest") === "1";
  } catch {
    return false;
  }
}

/** Session key remembering that this tab asked for playtest mode. */
export const SESSION_FLAG_KEY = "thornvael:playtest:on";

function defaultSessionStorage(): StorageLike | null {
  try {
    return (
      (globalThis as { sessionStorage?: StorageLike }).sessionStorage ?? null
    );
  } catch {
    return null;
  }
}

/**
 * Playtest mode that survives the campaign's own `location.assign` navigations.
 * The first page carrying `?playtest=1` pins the flag in `sessionStorage`, so the
 * mission page (which the shell opens with its own query string) keeps telemetry
 * and the scripted-player bridge. Scoped to the tab and cleared when it closes.
 */
export function stickyPlaytestFlag(
  search: string = typeof location === "undefined" ? "" : location.search,
  storage: StorageLike | null = defaultSessionStorage(),
): boolean {
  if (playtestFlagEnabled(search)) {
    try {
      storage?.setItem(SESSION_FLAG_KEY, "1");
    } catch {
      /* storage full or blocked: the URL flag still applies */
    }
    return true;
  }
  try {
    return storage?.getItem(SESSION_FLAG_KEY) === "1";
  } catch {
    return false;
  }
}

function truncate(text: string): string {
  return text.length > MAX_DETAIL ? `${text.slice(0, MAX_DETAIL)}…` : text;
}

function messageOf(err: unknown): string {
  if (err instanceof Error) return truncate(err.message || err.name);
  if (typeof err === "string") return truncate(err);
  try {
    return truncate(String(err));
  } catch {
    return "unknown error";
  }
}

export class Telemetry {
  readonly enabled: boolean;
  readonly capacity: number;

  private readonly now: () => number;
  private readonly wall: () => string;
  private readonly storage: StorageLike | null;
  private events: PlaytestEvent[] = [];
  private startedAt = 0;
  private lastT = -1;
  private dropped = 0;
  private wallStamped = false;
  private dirty = false;
  private sinceFlush = 0;
  private lastFlush = Number.NEGATIVE_INFINITY;
  private lastMoveAt = Number.NEGATIVE_INFINITY;
  private lastMoveX = Number.NaN;
  private lastMoveY = Number.NaN;
  private lastMoveZone: string | undefined;
  private frameHandle: number | null = null;

  constructor(options: TelemetryOptions = {}) {
    this.capacity = Math.max(1, options.capacity ?? DEFAULT_CAPACITY);
    this.now = options.now ?? defaultNow;
    this.wall = options.wall ?? defaultWall;
    this.storage =
      options.storage !== undefined ? options.storage : defaultStorage();
    this.enabled = options.enabled ?? stickyPlaytestFlag();
    this.startedAt = this.now();
    if (this.enabled) {
      this.load();
      if (options.install ?? true) this.install();
    }
  }

  /** Record one event. Returns null (and allocates nothing) when disabled. */
  event(kind: string, fields?: EventFields): PlaytestEvent | null {
    if (!this.enabled) return null;
    const raw = Math.round(this.now() - this.startedAt);
    const t = Math.max(raw, this.lastT + 1);
    this.lastT = t;
    const ev: PlaytestEvent = { t, kind };
    if (!this.wallStamped) {
      this.wallStamped = true;
      ev.wall = this.wall();
    }
    if (fields) {
      for (const key of FIELDS) {
        const value = fields[key];
        if (value === undefined) continue;
        if (key === "detail" && typeof value === "string") {
          ev.detail = truncate(value);
        } else {
          (ev as unknown as Record<string, PlaytestValue>)[key] = value;
        }
      }
    }
    this.events.push(ev);
    if (this.events.length > this.capacity) {
      const overflow = this.events.length - this.capacity;
      this.events.splice(0, overflow);
      this.dropped += overflow;
    }
    this.dirty = true;
    this.sinceFlush++;
    this.maybeFlush();
    return ev;
  }

  /** One `move` per 5 s, and only when the hero actually changed tile. */
  position(x: number, y: number, zone?: string): void {
    if (!this.enabled) return;
    const now = this.now();
    if (now - this.lastMoveAt < MOVE_THROTTLE_MS) return;
    const px = Math.round(x * 10) / 10;
    const py = Math.round(y * 10) / 10;
    if (
      px === this.lastMoveX &&
      py === this.lastMoveY &&
      zone === this.lastMoveZone
    )
      return;
    this.lastMoveAt = now;
    this.lastMoveX = px;
    this.lastMoveY = py;
    this.lastMoveZone = zone;
    this.event("move", { x: px, y: py, zone });
  }

  /** An uncaught error or rejected promise. */
  error(err: unknown, source = "js"): void {
    if (!this.enabled) return;
    const stack =
      err instanceof Error && err.stack
        ? truncate(String(err.stack).split("\n")[1]?.trim() ?? "")
        : "";
    this.event("error", {
      detail: stack ? `${messageOf(err)} @ ${stack}` : messageOf(err),
      zone: source,
    });
  }

  exportEvents(): PlaytestEvent[] {
    if (!this.enabled) return [];
    return this.events.slice();
  }

  exportJson(): string {
    return JSON.stringify(this.exportEvents());
  }

  clearEvents(): void {
    if (!this.enabled) return;
    this.events = [];
    this.dropped = 0;
    this.dirty = false;
    this.sinceFlush = 0;
    this.lastMoveAt = Number.NEGATIVE_INFINITY;
    this.lastMoveX = Number.NaN;
    this.lastMoveY = Number.NaN;
    this.lastMoveZone = undefined;
    try {
      this.storage?.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable: the in-memory buffer is still cleared */
    }
  }

  stats(): TelemetryStats {
    return {
      enabled: this.enabled,
      count: this.events.length,
      capacity: this.capacity,
      dropped: this.dropped,
      firstT: this.events.length > 0 ? this.events[0].t : null,
      lastT:
        this.events.length > 0 ? this.events[this.events.length - 1].t : null,
    };
  }

  /** Write the buffer now, ignoring the throttle (used on pagehide and by tests). */
  flushNow(): void {
    if (!this.enabled || !this.dirty) return;
    this.flush();
  }

  private maybeFlush(): void {
    if (!this.storage) return;
    const sinceLast = this.now() - this.lastFlush;
    if (this.sinceFlush >= EVENT_FLUSH && sinceLast >= MIN_FLUSH_MS)
      this.flush();
    else if (this.sinceFlush > 0 && sinceLast >= TIME_FLUSH) this.flush();
  }

  private flush(): void {
    if (!this.storage) {
      this.dirty = false;
      return;
    }
    this.dirty = false;
    this.lastFlush = this.now();
    this.sinceFlush = 0;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.events));
      return;
    } catch {
      /* Almost always a quota error: throw away the oldest half and retry once. */
    }
    const drop = Math.max(1, Math.ceil(this.events.length / 2));
    this.events.splice(0, drop);
    this.dropped += drop;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.events));
    } catch {
      /* still failing: keep working in memory, retry on the next flush */
      this.dirty = true;
    }
  }

  private load(): void {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;
        const ev = item as PlaytestEvent;
        if (typeof ev.kind !== "string" || typeof ev.t !== "number") continue;
        this.events.push(ev);
        if (ev.t > this.lastT) this.lastT = ev.t;
      }
      if (this.events.length > this.capacity) {
        this.dropped += this.events.length - this.capacity;
        this.events = this.events.slice(-this.capacity);
      }
      this.wallStamped = this.events.length > 0;
    } catch {
      this.events = [];
    }
  }

  private install(): void {
    const host = (typeof window === "undefined"
      ? globalThis
      : window) as unknown as {
      __playtest?: Record<string, unknown>;
      addEventListener?: (type: string, cb: (ev: unknown) => void) => void;
      requestAnimationFrame?: (cb: (t: number) => void) => number;
    };
    const win = host;
    win.__playtest = {
      export: () => this.exportJson(),
      clear: () => this.clearEvents(),
      stats: () => this.stats(),
      enabled: true,
      // Lets the scripted player note its own trouble (e.g. `stuck`) as a real
      // telemetry event. It writes telemetry only — never game state.
      event: (kind: string, fields?: EventFields) => this.event(kind, fields),
    };
    if (typeof win.addEventListener !== "function") return;
    win.addEventListener("error", (ev) => {
      const e = ev as { error?: unknown; message?: string };
      this.error(e?.error ?? e?.message ?? "error", "window");
    });
    win.addEventListener("unhandledrejection", (ev) => {
      const e = ev as { reason?: unknown };
      this.error(e?.reason ?? "unhandled rejection", "promise");
    });
    try {
      win.addEventListener?.("pagehide", () => this.flushNow());
    } catch {
      /* non-browser environment */
    }
    if (typeof win.requestAnimationFrame === "function")
      this.startFrameWatch(win.requestAnimationFrame);
  }

  /** 1 Hz-ish watcher: one `fps_stall` event per frame longer than 250 ms. */
  private startFrameWatch(raf: (cb: (t: number) => void) => number): void {
    let last = -1;
    let stalledAt = Number.NEGATIVE_INFINITY;
    const tick = (now: number): void => {
      if (last >= 0) {
        const delta = now - last;
        if (delta > STALL_MS && now - stalledAt > 1_000) {
          stalledAt = now;
          this.event("fps_stall", { value: Math.round(delta) });
        }
      }
      last = now;
      this.frameHandle = raf(tick);
    };
    if (this.frameHandle !== null) return;
    this.frameHandle = raf(tick);
  }
}

/** The game-wide instance: inert unless the address carries `?playtest=1`. */
export const telemetry = new Telemetry();
