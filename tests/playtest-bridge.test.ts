import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BOT_KEYS,
  MAX_SNAPSHOT_ENEMIES,
  SNAPSHOT_RADIUS,
  applyAct,
  buildSnapshot,
  installPlaytestBridge,
  type BotInput,
  type PlaytestSnapshot,
  type RawSnapshot,
} from "../src/playtest/bridge";

function emptyInput(): BotInput {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    attack: false,
    interact: false,
  };
}

function raw(overrides: Partial<RawSnapshot> = {}): RawSnapshot {
  return {
    hero: {
      x: 10,
      y: 10,
      hp: 40,
      maxHp: 60,
      mana: 20,
      level: 2,
      xp: 30,
      gold: 120,
      potions: 3,
    },
    zone: { id: "m01-outskirts", name: "Thornwick Outskirts" },
    scene: "world",
    enemies: [],
    prompt: { open: false },
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildSnapshot", () => {
  it("returns the hero, zone, scene and prompt shape", () => {
    const snap = buildSnapshot(
      raw({ prompt: { open: true, title: "Garrick" } }),
    );
    expect(snap.hero).toMatchObject({
      x: 10,
      y: 10,
      hp: 40,
      maxHp: 60,
      gold: 120,
      potions: 3,
    });
    expect(snap.zone).toEqual({
      id: "m01-outskirts",
      name: "Thornwick Outskirts",
    });
    expect(snap.scene).toBe("world");
    expect(snap.prompt).toEqual({ open: true, title: "Garrick" });
    expect(snap.enemies).toEqual([]);
  });

  it("keeps only the nearest 12 foes inside 20 tiles, sorted by distance", () => {
    const enemies = Array.from({ length: 30 }, (_, i) => ({
      x: 10 + (i + 1) * 0.5,
      y: 10,
      hp: 10,
      family: "briar-hound",
    }));
    enemies.push({
      x: 10 + SNAPSHOT_RADIUS + 5,
      y: 10,
      hp: 10,
      family: "far-away",
    });
    const snap = buildSnapshot(raw({ enemies }));
    expect(snap.enemies).toHaveLength(MAX_SNAPSHOT_ENEMIES);
    expect(snap.enemies[0].dist).toBeLessThanOrEqual(snap.enemies[1].dist);
    expect(snap.enemies.some((e) => e.family === "far-away")).toBe(false);
    expect(snap.enemies.every((e) => e.dist <= SNAPSHOT_RADIUS)).toBe(true);
    expect(
      snap.enemies.every(
        (e) => Number.isFinite(e.x) && Number.isFinite(e.dist),
      ),
    ).toBe(true);
  });

  it("handles a missing hero without inventing enemies", () => {
    const snap = buildSnapshot(
      raw({
        hero: null,
        enemies: [{ x: 11, y: 10, hp: 5, family: "mire-wisp" }],
      }),
    );
    expect(snap.hero).toBeNull();
    expect(snap.enemies).toEqual([]);
  });
});

describe("applyAct", () => {
  it("writes only known control bits and merges with the held state", () => {
    const input = emptyInput();
    applyAct({ up: true, left: true }, input);
    expect(input).toMatchObject({
      up: true,
      left: true,
      down: false,
      attack: false,
    });
    applyAct({ interact: true }, input);
    expect(input).toMatchObject({
      up: true,
      left: true,
      interact: true,
      attack: false,
    });
    applyAct({ up: false }, input);
    expect(input.up).toBe(false);
  });

  it("clears every bit with act({}) and ignores unknown keys", () => {
    const input = emptyInput();
    applyAct({ up: true, attack: true }, input);
    const unknown = {
      up: true,
      teleport: true,
    } as unknown as Partial<BotInput>;
    applyAct(unknown, input);
    expect(input.up).toBe(true);
    expect(
      (input as unknown as Record<string, unknown>).teleport,
    ).toBeUndefined();
    applyAct({}, input);
    for (const key of BOT_KEYS) expect(input[key]).toBe(false);
  });

  it("is a no-op when disabled", () => {
    const input = emptyInput();
    applyAct({ up: true, attack: true }, input, false);
    expect(input).toEqual(emptyInput());
  });
});

describe("installPlaytestBridge", () => {
  it("adds snapshot, act and moveTo to window.__playtest when enabled", () => {
    const api: Record<string, unknown> = { enabled: true };
    vi.stubGlobal("__playtest", api);
    const button = emptyInput();
    const moves: Array<[number, number]> = [];
    installPlaytestBridge(
      {
        readSnapshot: () => buildSnapshot(raw()),
        onAct: (keys) => applyAct(keys, button),
        onMoveTo: (x, y) => moves.push([x, y]),
      },
      true,
    );
    expect(typeof api.snapshot).toBe("function");
    expect(typeof api.act).toBe("function");
    expect(typeof api.moveTo).toBe("function");
    (api.act as (keys: Partial<BotInput>) => void)({ down: true });
    expect(button.down).toBe(true);
    (api.moveTo as (x: number, y: number) => void)(12, 34);
    expect(moves).toEqual([[12, 34]]);
    expect((api.snapshot as () => PlaytestSnapshot)().zone).toEqual({
      id: "m01-outskirts",
      name: "Thornwick Outskirts",
    });
  });

  it("leaves window.__playtest alone when disabled", () => {
    const api: Record<string, unknown> = { enabled: false };
    vi.stubGlobal("__playtest", api);
    installPlaytestBridge(
      {
        readSnapshot: () => buildSnapshot(raw()),
        onAct: () => undefined,
        onMoveTo: () => undefined,
      },
      false,
    );
    expect(api.snapshot).toBeUndefined();
    expect(api.act).toBeUndefined();
    expect(api.moveTo).toBeUndefined();
  });
});

describe("playtest bridge actions", () => {
  it("registers the optional gameplay actions and reports capabilities", () => {
    const api: Record<string, unknown> = {};
    vi.stubGlobal("__playtest", api);
    const skills: number[] = [];
    installPlaytestBridge(
      {
        readSnapshot: () => buildSnapshot(raw()),
        onAct: () => undefined,
        useSkill: (index) => {
          skills.push(index);
          return { ok: true, name: "whirlwind" };
        },
        castSpell: () => ({ ok: true, id: 0 }),
        hireMerc: () => ({ ok: true, cost: 60 }),
      },
      true,
    );
    const capabilities = api.capabilities as () => Record<string, boolean>;
    expect(capabilities()).toEqual({
      skills: true,
      spells: true,
      hire: true,
      buy: false,
      sell: false,
      stats: false,
      skillTree: false,
      equip: false,
    });
    expect((api.useSkill as (i: number) => unknown)(2)).toEqual({
      ok: true,
      name: "whirlwind",
    });
    expect(skills).toEqual([2]);
  });

  it("turns a throwing action into a plain refusal instead of breaking the page", () => {
    const api: Record<string, unknown> = {};
    vi.stubGlobal("__playtest", api);
    installPlaytestBridge(
      {
        readSnapshot: () => buildSnapshot(raw()),
        onAct: () => undefined,
        sellItems: () => {
          throw new Error("shop closed");
        },
      },
      true,
    );
    expect((api.sellItems as (s: number[]) => unknown)([0])).toEqual({
      ok: false,
      reason: "shop closed",
    });
  });

  it("passes optional town lists through the snapshot", () => {
    const snap = buildSnapshot(
      raw({
        mercs: [{ index: 0, price: 60, name: "Levyman" }],
        inventory: [{ slot: 1, id: 4, name: "Rusted Blade", price: 6 }],
      }),
    );
    expect(snap.mercs).toEqual([{ index: 0, price: 60, name: "Levyman" }]);
    expect(snap.inventory).toEqual([
      { slot: 1, id: 4, name: "Rusted Blade", price: 6 },
    ]);
  });

  it("passes the merc-slot flag and nearby loot through the snapshot", () => {
    const snap = buildSnapshot(
      raw({
        activeMerc: true,
        loot: [{ x: 12, y: 11, dist: 2.2 }],
      }),
    );
    expect(snap.activeMerc).toBe(true);
    expect(snap.loot).toEqual([{ x: 12, y: 11, dist: 2.2 }]);
  });

  it("registers pickupLoot as an action and reports the zone population probe", () => {
    const api: Record<string, unknown> = {};
    vi.stubGlobal("__playtest", api);
    const picked: number[] = [];
    installPlaytestBridge(
      {
        readSnapshot: () => buildSnapshot(raw()),
        onAct: () => undefined,
        pickupLoot: (radius) => {
          picked.push(radius ?? -1);
          return { ok: true, id: 3 };
        },
        onZonePopulation: () => ({ living: 7, hidden: 2, total: 9 }),
      },
      true,
    );
    expect(typeof api.pickupLoot).toBe("function");
    expect((api.pickupLoot as (r?: number) => unknown)(6)).toEqual({
      ok: true,
      id: 3,
    });
    expect(picked).toEqual([6]);
    const pop = api.zonePopulation as (z: string, g: number) => unknown;
    expect(pop("m01-outskirts", 2)).toEqual({
      living: 7,
      hidden: 2,
      total: 9,
    });
  });
});
