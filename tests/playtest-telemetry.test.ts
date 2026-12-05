import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_CAPACITY,
  SESSION_FLAG_KEY,
  STORAGE_KEY,
  Telemetry,
  type StorageLike,
  playtestFlagEnabled,
  stickyPlaytestFlag,
} from "../src/playtest/telemetry";
import { DamageAggregator } from "../src/playtest/damage-aggregator";
import { damageTakenEvent, questTalkEvents, shopTradeEvents } from "../src/playtest/game-events";

function memoryStorage(
  onWrite?: (value: string) => void,
): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      onWrite?.(value);
      data.set(key, value);
    },
    removeItem: (key) => data.delete(key),
  };
}

function clock() {
  let now = 0;
  return {
    now: () => now,
    advance: (ms: number) => {
      now += ms;
      return now;
    },
    set: (ms: number) => {
      now = ms;
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("playtest telemetry flag", () => {
  it("is off without ?playtest=1", () => {
    expect(playtestFlagEnabled("")).toBe(false);
    expect(playtestFlagEnabled("?mission=act1-world")).toBe(false);
    expect(playtestFlagEnabled("?playtest=0")).toBe(false);
    expect(playtestFlagEnabled("?playtest=1")).toBe(true);
    expect(playtestFlagEnabled("?mission=x&playtest=1")).toBe(true);
  });

  it("stays on for later navigations in the same tab", () => {
    const storage = memoryStorage();
    expect(stickyPlaytestFlag("?mission=act1-world", storage)).toBe(false);
    expect(stickyPlaytestFlag("?menu=hub&playtest=1", storage)).toBe(true);
    expect(storage.data.get(SESSION_FLAG_KEY)).toBe("1");
    // The shell navigates to a bare mission URL: the flag must survive.
    expect(stickyPlaytestFlag("?mission=act1-world", storage)).toBe(true);
    expect(stickyPlaytestFlag("", storage)).toBe(true);
  });

  it("does not leak between tabs and tolerates blocked storage", () => {
    expect(stickyPlaytestFlag("?mission=act1-world", memoryStorage())).toBe(
      false,
    );
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {},
    };
    expect(stickyPlaytestFlag("?playtest=1", blocked)).toBe(true);
    expect(stickyPlaytestFlag("?mission=act1-world", blocked)).toBe(false);
    expect(stickyPlaytestFlag("?playtest=1", null)).toBe(true);
    expect(stickyPlaytestFlag("", null)).toBe(false);
  });

  it("does nothing at all when disabled", () => {
    const storage = memoryStorage();
    const t = new Telemetry({ enabled: false, storage, install: false });
    t.event("session_start", { value: 1 });
    t.position(3, 4, "town");
    t.error(new Error("nope"));
    expect(t.exportEvents()).toEqual([]);
    expect(t.exportJson()).toBe("[]");
    expect(t.stats()).toMatchObject({ enabled: false, count: 0, dropped: 0 });
    expect(storage.data.has(STORAGE_KEY)).toBe(false);
    expect((globalThis as { __playtest?: unknown }).__playtest).toBeUndefined();
  });

  it("uses the URL flag by default", () => {
    vi.stubGlobal("location", { search: "?playtest=1" });
    const t = new Telemetry({ storage: null, install: false });
    expect(t.enabled).toBe(true);
  });
});

describe("enabled telemetry", () => {
  it("records events in order with a monotonic t and a wall clock on the first", () => {
    const c = clock();
    const t = new Telemetry({
      enabled: true,
      now: c.now,
      wall: () => "2026-12-04T10:00:00.000Z",
      storage: null,
      install: false,
    });
    t.event("session_start", { detail: "warrior,m,medium" });
    c.advance(1_000);
    t.event("zone_enter", { zone: "Thornwick", x: 14, y: 14 });
    c.set(0); // a jittery clock must never move t backwards
    t.event("kill", { family: "briar-hound", value: 1 });

    const events = t.exportEvents();
    expect(events.map((e) => e.kind)).toEqual([
      "session_start",
      "zone_enter",
      "kill",
    ]);
    expect(events[0].wall).toBe("2026-12-04T10:00:00.000Z");
    expect(events[1].wall).toBeUndefined();
    expect(events[0].t).toBe(0);
    expect(events[1].t).toBe(1_000);
    expect(events[2].t).toBe(1_001);
    expect(events[2].family).toBe("briar-hound");
    for (let i = 1; i < events.length; i++)
      expect(events[i].t).toBeGreaterThan(events[i - 1].t);

    const parsed = JSON.parse(t.exportJson()) as Array<{
      t: number;
      wall?: string;
    }>;
    expect(parsed).toHaveLength(3);
    expect(parsed[0].wall).toBe("2026-12-04T10:00:00.000Z");
  });

  it("throttles move to one event per 5 seconds and only when the tile changed", () => {
    const c = clock();
    const t = new Telemetry({
      enabled: true,
      now: c.now,
      storage: null,
      install: false,
    });
    t.position(10, 20, "town");
    t.position(10, 20, "town");
    expect(t.exportEvents()).toHaveLength(1);

    c.advance(4_999);
    t.position(11, 20, "town");
    expect(t.exportEvents()).toHaveLength(1);

    c.advance(1);
    t.position(11, 20, "town");
    expect(t.exportEvents()).toHaveLength(2);
    expect(t.exportEvents()[1]).toMatchObject({
      kind: "move",
      x: 11,
      y: 20,
      zone: "town",
    });

    c.advance(5_000);
    t.position(11, 20, "town"); // same tile: no event
    expect(t.exportEvents()).toHaveLength(2);

    c.advance(5_000);
    t.position(12, 21, "field");
    expect(t.exportEvents()).toHaveLength(3);
  });

  it("drops the oldest events once the ring buffer is full", () => {
    const t = new Telemetry({
      enabled: true,
      storage: null,
      capacity: 3,
      install: false,
    });
    for (let i = 0; i < 5; i++) t.event("kill", { value: i });
    const events = t.exportEvents();
    expect(events).toHaveLength(3);
    expect(events.map((e) => e.value)).toEqual([2, 3, 4]);
    expect(t.stats()).toMatchObject({ count: 3, capacity: 3, dropped: 2 });
  });

  it("keeps working after a quota error, dropping the oldest half", () => {
    const c = clock();
    let writes = 0;
    const storage = memoryStorage(() => {
      writes++;
      if (writes === 1) throw new Error("QuotaExceededError");
    });
    const t = new Telemetry({
      enabled: true,
      now: c.now,
      storage,
      capacity: DEFAULT_CAPACITY,
      install: false,
    });
    t.event("session_start", { value: 1 });
    expect(writes).toBe(2); // first write failed, the retry after dropping half succeeded
    const stored = JSON.parse(
      storage.data.get(STORAGE_KEY) ?? "[]",
    ) as unknown[];
    expect(stored).toHaveLength(0); // the only event was dropped and the retry stored the reduced buffer
    expect(t.stats().dropped).toBe(1);
    expect(() => t.event("zone_enter", { zone: "field" })).not.toThrow();
    expect(t.exportEvents().map((e) => e.kind)).toEqual(["zone_enter"]);
  });

  it("writes to localStorage on a throttle and restores the buffer on reload", () => {
    const storage = memoryStorage();
    const c = clock();
    const first = new Telemetry({
      enabled: true,
      now: c.now,
      storage,
      install: false,
    });
    first.event("session_start");
    expect(storage.data.has(STORAGE_KEY)).toBe(true);

    c.advance(10_000);
    const second = new Telemetry({
      enabled: true,
      now: c.now,
      storage,
      install: false,
    });
    expect(second.stats().count).toBe(1);
    second.event("zone_enter", { zone: "Thornwick" });
    expect(second.exportEvents()).toHaveLength(2);
    expect(second.exportEvents()[1].t).toBeGreaterThan(
      second.exportEvents()[0].t,
    );
  });

  it("clears the buffer and the stored copy", () => {
    const storage = memoryStorage();
    const t = new Telemetry({ enabled: true, storage, install: false });
    t.event("session_start");
    expect(t.stats().count).toBe(1);
    t.clearEvents();
    expect(t.stats().count).toBe(0);
    expect(t.exportEvents()).toEqual([]);
    expect(storage.data.has(STORAGE_KEY)).toBe(false);
  });

  it("installs window.__playtest and the error hooks only when enabled", () => {
    const listeners = new Map<string, (ev: unknown) => void>();
    const win = {
      __playtest: undefined as unknown,
      addEventListener: (type: string, cb: (ev: unknown) => void) =>
        listeners.set(type, cb),
      requestAnimationFrame: undefined,
    };
    vi.stubGlobal("window", win);
    const t = new Telemetry({ enabled: true, storage: null, install: true });
    const api = win.__playtest as {
      export: () => string;
      clear: () => void;
      stats: () => { enabled: boolean };
      enabled: boolean;
    };
    expect(api.enabled).toBe(true);
    expect(api.stats().enabled).toBe(true);
    expect(JSON.parse(api.export())).toEqual([]);

    listeners.get("error")?.({ error: new Error("boom"), message: "boom" });
    listeners.get("unhandledrejection")?.({ reason: "rejected" });
    const kinds = t.exportEvents().map((e) => e.kind);
    expect(kinds).toEqual(["error", "error"]);
    expect(t.exportEvents()[0].detail).toContain("boom");
  });
});

/** A headless "sim": records the game facts the mapper turned into telemetry. */
function fakeSim() {
  const c = clock();
  const t = new Telemetry({ enabled: true, now: c.now, storage: null, install: false });
  const emit = (lines: ReturnType<typeof questTalkEvents>): void => {
    for (const line of lines) t.event(line.kind, line.fields);
  };
  return { c, t, emit };
}

describe("game telemetry from real actions (U-03)", () => {
  it("records one quest offer and one accept for a single hand-over", () => {
    const sim = fakeSim();
    sim.emit(
      questTalkEvents({
        npc: "npc-garrick-captain",
        quest: "sq51-cellar-tally-books",
        title: "A Cellar Tally",
        offer: true,
        zone: "Thornwick",
        x: 14.5,
        y: 12.5,
      }),
    );
    const kinds = sim.t.exportEvents().map((e) => e.kind);
    expect(kinds).toEqual(["quest_offer", "quest_accept"]);
    expect(kinds.filter((k) => k === "quest_offer")).toHaveLength(1);
    expect(kinds.filter((k) => k === "quest_accept")).toHaveLength(1);
    expect(sim.t.exportEvents()[0]).toMatchObject({
      quest: "sq51-cellar-tally-books",
      npc: "npc-garrick-captain",
      zone: "Thornwick",
    });

    // A reminder on the next visit is a step, not a second offer.
    sim.emit(
      questTalkEvents({
        npc: "npc-garrick-captain",
        quest: "sq51-cellar-tally-books",
        title: "A Cellar Tally",
      }),
    );
    expect(sim.t.exportEvents().map((e) => e.kind)).toEqual([
      "quest_offer",
      "quest_accept",
      "quest_step",
    ]);
  });

  it("records one shop_buy and one shop_sell per settled trade, never per frame", () => {
    const sim = fakeSim();
    sim.emit(
      shopTradeEvents({
        buys: [{ id: 12, price: 40 }],
        sells: [{ id: 7, price: 9 }],
        zone: "Thornwick",
        x: 10,
        y: 11,
      }),
    );
    const events = sim.t.exportEvents();
    expect(events.map((e) => e.kind)).toEqual(["shop_buy", "shop_sell"]);
    expect(events[0].value).toBe(40);
    expect(events[0].detail).toContain("item=12");
    expect(events[1].value).toBe(9);
    expect(events[1].detail).toContain("item=7");
  });

  it("aggregates hero damage per source window into one damage_taken line", () => {
    const agg = new DamageAggregator();
    const emitted = [];
    // Three hits from the same wolf inside 250 ms.
    emitted.push(...agg.add(12, "melee", 1_000));
    emitted.push(...agg.add(8, "melee", 1_120));
    emitted.push(...agg.add(10, "melee", 1_240));
    expect(emitted).toHaveLength(0);
    emitted.push(...agg.flush(1_260));
    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toMatchObject({ amount: 30, hits: 3, source: "melee" });

    // A different source keeps its own window.
    emitted.push(...agg.add(5, "hazard", 1_270));
    emitted.push(...agg.flush(1_600));
    expect(emitted).toHaveLength(2);
    expect(emitted[1]).toMatchObject({ amount: 5, hits: 1, source: "hazard" });

    // A hit after the window closes reports the old bucket and opens a new one.
    emitted.push(...agg.add(7, "melee", 1_900));
    emitted.push(...agg.flush(2_200));
    expect(emitted.map((b) => b.amount)).toEqual([30, 5, 7]);
    expect(emitted.every((b) => b.hits === (b.amount === 30 ? 3 : 1))).toBe(true);
  });

  it("maps an aggregated hit to exactly one damage_taken payload", () => {
    const sim = fakeSim();
    sim.emit([damageTakenEvent({ amount: 30, hits: 3, source: "melee", firstAt: 0 }, { zone: "m03", x: 4, y: 5 })]);
    const events = sim.t.exportEvents();
    expect(events.map((e) => e.kind)).toEqual(["damage_taken"]);
    expect(events[0]).toMatchObject({ value: 30, detail: "melee x3", zone: "m03", x: 4, y: 5 });
  });
});
