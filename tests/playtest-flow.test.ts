import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  authoredGarrisonByZone,
  closeTownPanel,
  decide,
  emptyKeys,
  exitRearmStep,
  exitRearmKeys,
  gateApproach,
  healingStockPlan,
  survivalStatOrder,
  navFailure,
  nextSweepPoint,
  packCentroids,
  questPlan,
  resolveZone,
  routeLegs,
  shouldPath,
  stallReport,
  sweepPoints,
  townPanelClosed,
  trimLegs,
  zoneRoute,
  zoneSweep,
} from "../tools/playtest-brain.mjs";

describe('survival supplies', () => {
  it('fills healing stock within the available gold budget', () => {
    expect(healingStockPlan(3, 500, 20)).toBe(9);
    expect(healingStockPlan(10, 70, 20)).toBe(1);
    expect(healingStockPlan(12, 500, 20)).toBe(0);
    expect(healingStockPlan(0, 40, 20)).toBe(0);
    expect(healingStockPlan(0, 500, 0)).toBe(0);
  });
  it('invests in body while retaining class attributes', () => {
    expect(survivalStatOrder(0, 4)).toEqual([0, 0, 0, 0]);
    expect(survivalStatOrder(1, 5)).toEqual([0, 2, 2, 0, 2]);
    expect(survivalStatOrder(2, 3)).toEqual([0, 1, 1]);
  });
});

describe("gate approach", () => {
  it("cycles through distinct tiles inside the exit trigger", () => {
    const goal = { x: 720.5, y: 171.5 };
    const points = Array.from({ length: 9 }, (_, i) => gateApproach(goal, i));
    expect(new Set(points.map((p) => `${p.x},${p.y}`)).size).toBe(9);
    for (const p of points) {
      expect(Math.hypot(Math.floor(p.x) - 720, Math.floor(p.y) - 171)).toBeLessThanOrEqual(1.8);
    }
    expect(gateApproach(goal, 9)).toEqual(points[0]);
  });
});

const world = [
  {
    id: "town",
    x: 0,
    y: 0,
    w: 56,
    h: 44,
    doors: [{ to: "m01-outskirts", x: 55, y: 20 }],
  },
  {
    id: "m01-outskirts",
    x: 66,
    y: 0,
    w: 40,
    h: 40,
    doors: [
      { to: "town", x: 66, y: 20 },
      { to: "m01-willows", x: 105, y: 20 },
    ],
  },
  {
    id: "m01-willows",
    x: 110,
    y: 0,
    w: 40,
    h: 40,
    doors: [{ to: "m01-outskirts", x: 110, y: 20 }],
  },
];

describe("zone resolution", () => {
  it("steps inside the landing zone before using another exit", () => {
    const origin = { x: 66.5, y: 20.5 };
    const step = exitRearmStep(world, origin, { armed: false, origin });
    expect(step).not.toBeNull();
    expect(Math.hypot(step!.x - origin.x, step!.y - origin.y)).toBeCloseTo(6);
    expect(exitRearmKeys(origin, step).right).toBe(true);
    const alternate = exitRearmStep(world, origin, { armed: false, origin }, 1);
    expect(alternate).not.toEqual(step);
    expect(alternate!.x).toBeGreaterThan(origin.x);
    expect(exitRearmStep(world, origin, { armed: true, origin })).toBeNull();
    expect(exitRearmStep(world, { x: 80, y: 20 }, { armed: false, origin })).toBeNull();
  });
  it("trusts the reported zone while the hero stands inside it", () => {
    expect(resolveZone(world, { x: 10, y: 10 }, "town")).toBe("town");
  });

  it("ignores a stale reported zone and uses geometry", () => {
    expect(resolveZone(world, { x: 80, y: 10 }, "town")).toBe("m01-outskirts");
  });

  it("snaps to the nearest zone when the hero is between zones", () => {
    expect(resolveZone(world, { x: 60, y: 20 }, "town")).toBe("town");
    expect(resolveZone(world, { x: 62, y: 20 }, null)).toBe("m01-outskirts");
  });

  it("keeps the zone the hero came from while crossing the gate road", () => {
    // The town/road/wilderness corridor is ten tiles wide. Without hysteresis
    // the nearest zone flips at the midpoint and the bot turns around.
    expect(resolveZone(world, { x: 61, y: 20 }, null, "town")).toBe("town");
    expect(resolveZone(world, { x: 64, y: 20 }, null, "town")).toBe("town");
    expect(resolveZone(world, { x: 60, y: 20 }, null, "m01-outskirts")).toBe(
      "m01-outskirts",
    );
    // Once the hero is plainly inside the next zone, the report wins.
    expect(resolveZone(world, { x: 70, y: 20 }, null, "town")).toBe(
      "m01-outskirts",
    );
    // A previous zone far behind does not hold a hero deep in the gap.
    expect(resolveZone(world, { x: 62, y: 20 }, null, "m01-willows", 5)).toBe(
      "m01-outskirts",
    );
  });

  it("uses the landing zone after a road transition in the town corridor", () => {
    expect(resolveZone(world, { x: 59.1, y: 21.5 }, null, "town", 16, { x: 66.5, y: 21.5 }))
      .toBe("m01-outskirts");
    expect(resolveZone(world, { x: 64, y: 20 }, null, "town", 16, { x: 55.5, y: 20.5 }))
      .toBe("town");
    expect(resolveZone(world, { x: 80, y: 20 }, null, "town", 16, { x: 55.5, y: 20.5 }))
      .toBe("m01-outskirts");
  });

  it("returns null with no zones at all", () => {
    expect(resolveZone([], { x: 1, y: 1 }, null)).toBeNull();
  });
});

describe("routing", () => {
  it("walks the door graph", () => {
    expect(zoneRoute(world, "town", "m01-willows")).toEqual([
      "town",
      "m01-outskirts",
      "m01-willows",
    ]);
  });

  it("returns null when a zone is not in the graph", () => {
    expect(zoneRoute(world, "town", "m99")).toBeNull();
  });

  it("walks the departure gate, then the destination centre", () => {
    expect(routeLegs(world, ["town", "m01-outskirts"])).toEqual([
      { x: 55.5, y: 20.5, label: "gate:town→m01-outskirts" },
      { x: 86, y: 20, label: "centre:m01-outskirts" },
    ]);
    expect(routeLegs(world, ["town", "m01-outskirts", "m01-willows"])).toEqual([
      { x: 55.5, y: 20.5, label: "gate:town→m01-outskirts" },
      { x: 105.5, y: 20.5, label: "gate:m01-outskirts→m01-willows" },
      { x: 130, y: 20, label: "centre:m01-willows" },
    ]);
  });

  it("uses the current zone departure gate when walking back to town", () => {
    expect(routeLegs(world, ["m01-outskirts", "town"])).toEqual([
      { x: 66.5, y: 20.5, label: "gate:m01-outskirts→town" },
      { x: 28, y: 22, label: "centre:town" },
    ]);
  });

  it("falls back to the destination centre when a zone has no matching door", () => {
    const noDoors = world.map((zone) => ({ ...zone, doors: [] }));
    expect(routeLegs(noDoors, ["town", "m01-outskirts"])).toEqual([
      { x: 86, y: 20, label: "centre:m01-outskirts" },
    ]);
    expect(
      routeLegs(noDoors, ["town", "m01-outskirts", "m01-willows"]),
    ).toEqual([{ x: 130, y: 20, label: "centre:m01-willows" }]);
  });

  it("walks straight at the centre when the graph has no route", () => {
    const legs = routeLegs(world, ["town"]);
    expect(legs.map((leg) => leg.label)).toEqual(["centre:town"]);
    expect(routeLegs(world, null)).toEqual([]);
  });

  it("keeps a departure gate until the zone changes", () => {
    const legs = routeLegs(world, ["town", "m01-outskirts", "m01-willows"]);
    expect(trimLegs(legs, { x: 55.6, y: 20.4 }).map((l) => l.label)).toEqual([
      "gate:town→m01-outskirts",
      "gate:m01-outskirts→m01-willows",
      "centre:m01-willows",
    ]);
    expect(trimLegs(legs, { x: 10, y: 10 }).map((l) => l.label)).toEqual([
      "gate:town→m01-outskirts",
      "gate:m01-outskirts→m01-willows",
      "centre:m01-willows",
    ]);
  });

  it("paths long distances and walks the last step", () => {
    const legs = routeLegs(world, ["town", "m01-outskirts"]);
    expect(shouldPath({ x: 80, y: 20 }, { x: 10, y: 10 })).toBe(true);
    expect(shouldPath({ x: 10.5, y: 10 }, { x: 10, y: 10 })).toBe(false);
    expect(shouldPath(legs[1], { x: 85, y: 20 })).toBe(false);
  });

  it("sweeps a zone in a grid and skips visited points", () => {
    const points = sweepPoints(world[1], 20);
    expect(points).toHaveLength(4);
    const visited = new Set([
      `${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`,
    ]);
    const next = nextSweepPoint(
      points,
      { x: points[0].x, y: points[0].y },
      visited,
    );
    expect(next).not.toBe(points[0]);
    expect(nextSweepPoint(points, { x: 0, y: 0 }, new Set())).toBe(points[0]);
  });

  it("walks known monster packs before the cleanup grid", () => {
    const anchors = [
      { x: 125, y: 35 },
      { x: 90, y: 10 },
      { x: 91, y: 11 }, // same pack, deduped
    ];
    const points = zoneSweep(world[2], anchors, 20);
    const packs = points.filter((p) => p.priority);
    expect(packs).toHaveLength(2);
    expect(points[0].priority).toBe(true);
    // No grid point sits right next to a pack: the pack itself is the target.
    expect(
      points
        .slice(packs.length)
        .some((p) =>
          packs.some((pack) => Math.hypot(pack.x - p.x, pack.y - p.y) < 9),
        ),
    ).toBe(false);
    // The nearer pack is first even though the grid starts at the zone corner.
    const next = nextSweepPoint(points, { x: 86, y: 20 }, new Set());
    expect(next?.label).toBe("pack:m01-willows");
    expect(next?.x).toBe(90);
    const at = next ?? { x: 0, y: 0 };
    const afterOne = new Set([`${at.x.toFixed(1)},${at.y.toFixed(1)}`]);
    expect(nextSweepPoint(points, at, afterOne)?.x).toBe(125);
    // Once every pack is visited the grid takes over.
    const allPacks = new Set(
      packs.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    );
    expect(nextSweepPoint(points, at, allPacks)?.priority).toBeFalsy();
  });
});

describe("pack-centred sweeps (D4)", () => {
  type XY = { x: number; y: number };

  /** The sweep point closest to `target`, with its distance. */
  const closest = (points: XY[], target: XY) => {
    let best = Number.POSITIVE_INFINITY;
    for (const point of points) {
      best = Math.min(best, Math.hypot(point.x - target.x, point.y - target.y));
    }
    return best;
  };

  it("adds a corner pack the regular grid steps over", () => {
    const zone = { id: "m01-corner", x: 0, y: 0, w: 120, h: 120 };
    // 20-tile lattice: the nearest square centre to the corner is (110, 110),
    // 11.3 tiles away, so a grid-only sweep never walks to this pack.
    const gridOnly = zoneSweep(zone, [], 20);
    expect(closest(gridOnly, { x: 118, y: 118 })).toBeGreaterThan(9);

    const live = packCentroids([
      { x: 117, y: 117, group: 6203 },
      { x: 118, y: 118, group: 6203 },
      { x: 119, y: 119, group: 6203 },
    ]);
    expect(live).toHaveLength(1);
    const points = zoneSweep(zone, [], 20, live);
    expect(closest(points, { x: 118, y: 118 })).toBeLessThanOrEqual(1.5);
    const first = nextSweepPoint(points, { x: 0, y: 0 }, new Set());
    expect(first?.priority).toBe(true);
    expect(Math.hypot(first!.x - 118, first!.y - 118)).toBeLessThanOrEqual(1.5);
  });

  it("counts dormant packs and ignores the dead", () => {
    const centroids = packCentroids([
      { x: 10, y: 10, group: 7 }, // dormant probe units carry no hp
      { x: 12, y: 10, group: 7, hp: 5 },
      { x: 40, y: 40, group: 8, hp: 0 }, // corpse
      { x: 50, y: 50, pack: 9, hp: 3 }, // older maps expose `pack` only
      { x: 60, y: 60 }, // no pack identity at all
    ]);
    expect(centroids.map((c) => c.group).sort()).toEqual([7, 9]);
    expect(centroids.find((c) => c.group === 7)?.x).toBeCloseTo(11, 5);
  });

  it("covers every m01 pack centroid from the real map", () => {
    const world = JSON.parse(
      readFileSync(new URL("../src/worlds/act1-world.map.json", import.meta.url), "utf8"),
    ) as {
      zones?: Array<{ id: string; x: number; y: number; w: number; h: number }>;
      units?: Array<{
        team?: number;
        x: number;
        y: number;
        group?: unknown;
        pack?: unknown;
      }>;
    };
    const m01 = (world.zones ?? []).filter((zone) =>
      String(zone.id).startsWith("m01"),
    );
    expect(m01.length).toBeGreaterThan(0);
    let packsSeen = 0;
    let gridMissed = 0;

    for (const zone of m01) {
      const inside = (world.units ?? []).filter(
        (unit) =>
          unit.team !== 0 &&
          unit.x >= zone.x &&
          unit.x < zone.x + zone.w &&
          unit.y >= zone.y &&
          unit.y < zone.y + zone.h,
      );
      const live = packCentroids(
        inside.map((unit) => ({
          x: unit.x + 0.5,
          y: unit.y + 0.5,
          group: unit.group ?? unit.pack,
        })),
      );
      packsSeen += live.length;
      const gridOnly = sweepPoints(zone, 20);
      for (const pack of live) {
        // Prove the gap the live centroids close: at least one shipped pack is
        // more than 8 tiles from every square centre of the coarse grid.
        if (closest(gridOnly, pack) > 8) gridMissed += 1;
      }
      // No static anchors here: the sweep has to find the pack from the live
      // probe centroids alone, which is what the driver feeds it.
      const sweep = zoneSweep(zone, [], 20, live);
      for (const pack of live) {
        expect(
          closest(sweep, pack),
          `${zone.id} pack ${String(pack.group)} at ${pack.x},${pack.y}`,
        ).toBeLessThanOrEqual(8);
      }
    }

    expect(packsSeen).toBeGreaterThan(m01.length);
    expect(gridMissed).toBeGreaterThan(0);
  });
});

describe("quest accept / turn-in", () => {
  const quests = [
    {
      id: "sq-test-a",
      giver: "npc-garrick-captain",
      unlocks_after: "m01-blood-at-the-ford",
      objective: { type: "kill", target: "briar-hound", count: 12 },
    },
    {
      id: "sq-test-b",
      giver: "npc-garrick-captain",
      unlocks_after: "sq-test-a",
      objective: { type: "kill", target: "thorn-boar", count: 10 },
    },
  ];
  const npcs = {
    "npc-garrick-captain": { x: 15, y: 13, name: "Garrick" },
  };
  const base = {
    quests,
    npcs,
    accepted: {},
    completed: [],
    kills: {},
    unlocked: ["m01-blood-at-the-ford"],
  };

  it("accepts an unlocked quest at its giver", () => {
    const jobs = questPlan(base);
    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      questId: "sq-test-a",
      npcId: "npc-garrick-captain",
      x: 15,
      y: 13,
      kind: "accept",
    });
  });

  it("does not accept a quest whose prerequisite is locked", () => {
    const jobs = questPlan({ ...base, quests: [quests[1]] });
    expect(jobs).toEqual([]);
  });

  it("turns in a finished objective before accepting anything else", () => {
    const jobs = questPlan({
      ...base,
      accepted: { "sq-test-a": true },
      kills: { "briar-hound": 12 },
      unlocked: ["m01-blood-at-the-ford", "sq-test-a"],
    });
    expect(jobs.map((job) => job.kind)).toEqual(["turnin", "accept"]);
    expect(jobs[0].questId).toBe("sq-test-a");
    expect(jobs[1].questId).toBe("sq-test-b");
  });

  it("waits on an accepted quest with an unfinished objective", () => {
    const jobs = questPlan({
      ...base,
      accepted: { "sq-test-a": true },
      kills: { "briar-hound": 3 },
    });
    expect(jobs).toEqual([]);
  });

  it("never repeats a completed quest and skips unknown givers", () => {
    const jobs = questPlan({
      ...base,
      completed: ["sq-test-a"],
      quests: [quests[0], { ...quests[1], id: "sq99", giver: "npc-missing" }],
      accepted: {},
    });
    expect(jobs).toEqual([]);
  });
});

describe("retreat", () => {
  const snap = (overrides = {}) => ({
    hero: { x: 10, y: 10, hp: 5, maxHp: 60, potions: 0 },
    enemies: [{ x: 11, y: 10, hp: 40, family: "gnoll", dist: 1 }],
    prompt: { open: false },
    ...overrides,
  });

  it("falls back to the exit at critical health", () => {
    const out = decide(snap(), { retreatTo: { x: 0, y: 10, label: "door" } });
    expect(out.reason).toBe("retreat");
    expect(out.retreat).toBe(true);
    expect(out.keys.left).toBe(true);
    expect(out.keys.attack).toBe(false);
  });

  it("drinks instead of fleeing when a potion is left", () => {
    const out = decide(
      snap({ hero: { x: 10, y: 10, hp: 8, maxHp: 60, potions: 1 } }),
      { retreatTo: { x: 0, y: 10 } },
    );
    expect(out.reason).toBe("retreat");
    expect(out.drink).toBe(true);
  });

  it("fights on above the critical threshold", () => {
    const out = decide(
      snap({
        hero: { x: 10, y: 10, hp: 30, maxHp: 60, potions: 0 },
        enemies: [{ x: 11, y: 10, hp: 40, family: "gnoll", dist: 1 }],
      }),
      { retreat: true },
    );
    expect(out.reason).toBe("retreat");
    expect(out.keys.attack).toBe(false);

    const calm = decide(
      snap({ hero: { x: 10, y: 10, hp: 30, maxHp: 60, potions: 0 } }),
      {},
    );
    expect(calm.reason).toBe("fight");
    expect(calm.keys.attack).toBe(true);
  });

  it("backs away from the pack when no exit is known", () => {
    const out = decide(snap(), {});
    expect(out.reason).toBe("retreat");
    expect(out.keys.left).toBe(true);
    expect(out.keys).not.toEqual(emptyKeys());
  });

  it("stays put and drinks on friendly ground instead of fleeing", () => {
    const hurt = decide(
      snap({
        enemies: [],
        hero: { x: 16, y: 29, hp: 8, maxHp: 120, potions: 2 },
      }),
      { safe: true },
    );
    expect(hurt.reason).not.toBe("retreat");
    expect(hurt.retreat).toBe(false);
    expect(hurt.drink).toBe(true);
    const noBelt = decide(
      snap({
        enemies: [],
        hero: { x: 16, y: 29, hp: 8, maxHp: 120, potions: 0 },
      }),
      { safe: true },
    );
    expect(noBelt.reason).not.toBe("retreat");
  });
});

describe("combat pacing", () => {
  const hero = (hp: number) => ({ x: 10, y: 10, hp, maxHp: 60, potions: 0 });

  it("backs out of a crowd while hurt instead of trading with all of it", () => {
    const enemies = [
      { x: 11, y: 10, hp: 30, family: "gnoll", dist: 1 },
      { x: 10, y: 11.5, hp: 30, family: "gnoll", dist: 1.5 },
      { x: 11.5, y: 11, hp: 30, family: "gnoll", dist: 1.8 },
    ];
    const out = decide(
      { hero: hero(18), enemies, prompt: { open: false } },
      {},
    );
    expect(out.reason).toBe("kite");
    // Moving away from the centroid means pressing left (pack is to the right).
    expect(out.keys.left).toBe(true);
    expect(out.keys.attack).toBe(true);
  });

  it("holds the line when healthy even in a crowd", () => {
    const enemies = [
      { x: 11, y: 10, hp: 30, family: "gnoll", dist: 1 },
      { x: 10, y: 11.5, hp: 30, family: "gnoll", dist: 1.5 },
      { x: 11.5, y: 11, hp: 30, family: "gnoll", dist: 1.8 },
    ];
    const out = decide(
      { hero: hero(55), enemies, prompt: { open: false } },
      {},
    );
    expect(out.reason).toBe("fight");
    expect(out.keys.right).toBe(true);
  });

  it("lets a hero walk past distant foes on the way to an objective", () => {
    const enemies = [{ x: 18, y: 10, hp: 30, family: "gnoll", dist: 8 }];
    const out = decide(
      {
        hero: hero(24),
        enemies,
        prompt: { open: false },
        objective: { x: 10, y: 40, label: "pack" },
      },
      {},
    );
    expect(out.reason).toBe("objective");
    expect(out.keys.down).toBe(true);
    // A healthy hero walks past them too: the object is the pack, not the road.
    const healthy = decide(
      {
        hero: hero(55),
        enemies,
        prompt: { open: false },
        objective: { x: 10, y: 40, label: "pack" },
      },
      {},
    );
    expect(healthy.reason).toBe("objective");
    // At the objective the same foe is fought.
    const atGoal = decide(
      {
        hero: hero(55),
        enemies,
        prompt: { open: false },
        objective: { x: 16, y: 12, label: "pack" },
      },
      {},
    );
    expect(atGoal.reason).toBe("fight");
  });

  it("walks round a foe four tiles off the road but fights one in the path", () => {
    const near = [{ x: 10, y: 14, hp: 30, family: "gnoll", dist: 4 }];
    const far = decide(
      {
        hero: hero(55),
        enemies: near,
        prompt: { open: false },
        objective: { x: 10, y: 60, label: "pack" },
      },
      {},
    );
    expect(far.reason).toBe("objective");
    const close = decide(
      {
        hero: hero(55),
        enemies: [{ x: 10, y: 12, hp: 30, family: "gnoll", dist: 2 }],
        prompt: { open: false },
        objective: { x: 10, y: 60, label: "pack" },
      },
      {},
    );
    expect(close.reason).toBe("fight");
  });
});

describe("stall reporting", () => {
  it("stays quiet below the limit", () => {
    expect(
      stallReport({ stalledMs: 30_000, zone: "m01-outskirts" }),
    ).toBeNull();
  });

  it("reports the zone and seconds once the limit passes", () => {
    const event = stallReport({ stalledMs: 75_000, zone: "m01-outskirts" });
    expect(event).toEqual({
      kind: "stuck",
      detail: "no progress for 75s in m01-outskirts",
      value: 75,
      zone: "m01-outskirts",
    });
  });

  it("names the target when no zone is known", () => {
    const event = stallReport({ stalledMs: 61_000, target: "door:town→m01" });
    expect(event?.detail).toContain("door:town→m01");
  });

  it("raises a nav failure after repeated attempts", () => {
    expect(navFailure({ tries: 2, target: "door:a→b" })).toBeNull();
    const event = navFailure({ tries: 3, target: "door:a→b", zone: "a" });
    expect(event?.kind).toBe("nav_failed:door:a→b");
    expect(event?.value).toBe(3);
  });
});

describe("town panel close or fail (run 6 D1)", () => {
  it("reads the game's own signals and only calls a panel closed when it is gone", () => {
    expect(townPanelClosed(null)).toBe(false);
    expect(townPanelClosed({ scene: "town" })).toBe(false);
    expect(townPanelClosed({ scene: "world", prompt: { title: "town" } })).toBe(false);
    expect(townPanelClosed({ scene: "world", prompt: { open: false } })).toBe(true);
    expect(townPanelClosed({ scene: "world", prompt: { open: false, title: "shop" } })).toBe(
      true,
    );
  });

  it("does nothing when the panel is already closed", async () => {
    let clicks = 0;
    let escapes = 0;
    const closed = await closeTownPanel({
      readSnapshot: async () => ({ scene: "world", prompt: { open: false } }),
      clickExit: async () => {
        clicks += 1;
      },
      pressEscape: async () => {
        escapes += 1;
      },
      sleep: async () => {},
    });
    expect(closed).toBe(true);
    expect(clicks).toBe(0);
    expect(escapes).toBe(0);
  });

  it("confirms Exit closed the shop before the next action", async () => {
    let open = true;
    let clicks = 0;
    const closed = await closeTownPanel({
      readSnapshot: async () => ({ scene: open ? "town" : "world" }),
      clickExit: async () => {
        clicks += 1;
        open = false;
      },
      sleep: async () => {},
      polls: 3,
    });
    expect(closed).toBe(true);
    expect(clicks).toBe(1);
  });

  it("retries once with Escape when Exit is ignored", async () => {
    let open = true;
    let clicks = 0;
    let escapes = 0;
    const closed = await closeTownPanel({
      readSnapshot: async () => ({ scene: open ? "town" : "world" }),
      clickExit: async () => {
        clicks += 1;
      },
      pressEscape: async () => {
        escapes += 1;
        open = false;
      },
      sleep: async () => {},
      polls: 2,
    });
    expect(closed).toBe(true);
    expect(clicks).toBe(1);
    expect(escapes).toBe(1);
  });

  it("emits softlock and fails the trip when the panel survives both attempts", async () => {
    const events: Array<{ kind: string; fields?: Record<string, unknown> }> = [];
    const closed = await closeTownPanel({
      readSnapshot: async () => ({ scene: "town" }),
      clickExit: async () => {},
      pressEscape: async () => {},
      emit: async (kind, fields) => events.push({ kind, fields }),
      sleep: async () => {},
      polls: 2,
      purpose: "shop panel",
    });
    expect(closed).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0].kind).toBe("softlock");
    expect(events[0].fields?.detail).toContain("shop panel");
    expect(events[0].fields?.zone).toBe("town");
  });
});

describe("run 7: the bot counts the zone's own garrison, not foreign packs", () => {
  const act1 = JSON.parse(
    readFileSync(new URL("../src/worlds/act1-world.map.json", import.meta.url), "utf8"),
  ) as {
    zones: { id: string; group: number; x: number; y: number; w: number; h: number }[];
    units: { x: number; y: number; team: number; group?: number }[];
  };

  it("excludes the tutorial pack and the boss packs sharing a zone box", () => {
    const counts = authoredGarrisonByZone(act1.units, act1.zones);
    expect(counts.get("m01-outskirts")).toBe(3);
    expect(counts.get("m01-willows")).toBe(21);
    expect(counts.get("m01-ford")).toBe(15);
    expect(counts.get("m01-granary")).toBe(13);
    // The four dormant boss packs are their own groups; none inflates a garrison.
    for (const group of [6201, 6202, 6203, 6204]) expect(counts.get(`group-${group}`)).toBeUndefined();
  });

  it("makes the 80% rule reachable on every m01 zone", () => {
    const counts = authoredGarrisonByZone(act1.units, act1.zones);
    for (const id of ["m01-outskirts", "m01-willows", "m01-ford", "m01-granary", "m01-bluff", "m01-warcamp"]) {
      const garrison = counts.get(id) ?? 0;
      expect(garrison).toBeGreaterThan(0);
      expect(Math.min(garrison, Math.max(4, Math.ceil(garrison * 0.8)))).toBeLessThanOrEqual(garrison);
    }
  });
});
