import { describe, expect, it } from "vitest";
import {
  decide,
  emptyKeys,
  nextZoneTarget,
  questKillNeeds,
  travelStalled,
} from "../tools/playtest-brain.mjs";

function snap(overrides = {}) {
  return {
    hero: { x: 10, y: 10, hp: 60, maxHp: 60, potions: 3 },
    enemies: [],
    prompt: { open: false },
    objective: null,
    scene: "world",
    ...overrides,
  };
}

describe("playtest brain", () => {
  it("does nothing without a hero", () => {
    const out = decide(snap({ hero: null }));
    expect(out.reason).toBe("no-hero");
    expect(out.keys).toEqual(emptyKeys());
  });

  it("presses interact when something is open", () => {
    const out = decide(snap({ prompt: { open: true, title: "Garrick" } }));
    expect(out.keys.interact).toBe(true);
    expect(out.reason).toBe("prompt");
  });

  it("walks toward the objective and stops with a dead zone", () => {
    const out = decide(snap({ objective: { x: 20, y: 10 } }));
    expect(out.reason).toBe("objective");
    expect(out.keys.right).toBe(true);
    expect(out.keys.left).toBe(false);
    expect(out.keys.up).toBe(false);

    const close = decide(snap({ objective: { x: 10.4, y: 10.3 } }));
    expect(close.keys).toEqual(emptyKeys());
  });

  it("attacks the nearest foe in reach and drinks below 45% HP", () => {
    const out = decide(
      snap({
        hero: { x: 10, y: 10, hp: 20, maxHp: 60, potions: 2 },
        enemies: [{ x: 11, y: 10, hp: 5, family: "briar-hound", dist: 1 }],
      }),
    );
    expect(out.reason).toBe("fight");
    expect(out.keys.attack).toBe(true);
    expect(out.drink).toBe(true);
  });

  it("does not drink without a potion, and ignores far foes", () => {
    const out = decide(
      snap({
        hero: { x: 10, y: 10, hp: 20, maxHp: 60, potions: 0 },
        enemies: [{ x: 40, y: 10, hp: 5, family: "mire-wisp", dist: 30 }],
        objective: { x: 30, y: 10 },
      }),
    );
    expect(out.drink).toBe(false);
    expect(out.reason).toBe("objective");
    expect(out.keys.right).toBe(true);
    expect(out.keys.attack).toBe(false);
  });

  it("returns idle with no objective and no foes", () => {
    const out = decide(snap());
    expect(out.reason).toBe("idle");
    expect(out.keys).toEqual(emptyKeys());
  });

  it("hunts a shown foe when there is nothing left to walk to", () => {
    // A zone sweep has no points left and a foe is 11 tiles away: too close to
    // sweep past, too far to swing at. Standing still here froze the walker.
    const out = decide(
      snap({
        hero: { x: 10, y: 10, hp: 80, maxHp: 100, potions: 1 },
        enemies: [{ x: 21, y: 10, hp: 20, family: "guard", dist: 11 }],
      }),
    );
    expect(out.reason).toBe("fight");
    expect(out.keys.right).toBe(true);
    expect(out.keys.attack).toBe(false);
  });

  it("still walks past a foe while heading to a far objective", () => {
    const out = decide(
      snap({
        hero: { x: 10, y: 10, hp: 80, maxHp: 100, potions: 1 },
        enemies: [{ x: 20, y: 10, hp: 20, family: "guard", dist: 10 }],
        objective: { x: 60, y: 10 },
      }),
    );
    expect(out.reason).toBe("objective");
  });

  it("never invents a travel decision once the walk objective is reached", () => {
    // U-01 regression: the old driver re-picked a distant zone every tick, so
    // the trace filled with `mode:"travel"` even while the hero stood on the
    // target. The combat brain must stay a combat decision: standing on the
    // objective with no foe is a dead zone, never a travel leg.
    const out = decide(snap({ objective: { x: 10.2, y: 10.1 } }));
    expect(out.reason).not.toBe("travel");
    expect(out.keys).toEqual(emptyKeys());
  });
});

describe("zone targeting", () => {
  // town -> outskirts -> willows -> ford, the shipped Act I corridor.
  const zone = (
    id: string,
    x: number,
    doors: Array<{ to: string; x: number; y: number }>,
  ) => ({
    id,
    x,
    y: 0,
    w: 100,
    h: 100,
    doors,
  });
  const zones = [
    zone("town", 0, [{ to: "m01-outskirts", x: 10, y: 0 }]),
    zone("m01-outskirts", 100, [
      { to: "town", x: 0, y: 0 },
      { to: "m01-willows", x: 110, y: 0 },
    ]),
    zone("m01-willows", 200, [
      { to: "m01-outskirts", x: 100, y: 0 },
      { to: "m01-ford", x: 210, y: 0 },
    ]),
    zone("m01-ford", 300, [{ to: "m01-willows", x: 200, y: 0 }]),
  ];
  const familyByZone = new Map([
    ["m01-outskirts", new Map([["briar-hound", 9]])],
    ["m01-willows", new Map([["briar-hound", 10]])],
    ["m01-ford", new Map([["bog-leech", 8]])],
  ]);
  const base = {
    zones,
    garrisonByZone: new Map([
      ["m01-outskirts", 14],
      ["m01-willows", 25],
      ["m01-ford", 15],
    ]),
    familyByZone,
  };
  const pick = (input: Parameters<typeof nextZoneTarget>[0]) => {
    const target = nextZoneTarget(input);
    expect(target).not.toBeNull();
    return target!;
  };

  it("works the zone it already stands in instead of travelling", () => {
    const target = pick({
      ...base,
      fromId: "m01-willows",
      cleared: ["m01-outskirts"],
      slainByZone: { "m01-outskirts": 14 },
      needs: [{ family: "briar-hound", remaining: 6 }],
    });
    expect(target).not.toBeNull();
    expect(target.zoneId).toBe("m01-willows");
    expect(target.kind).toBe("quest");
    expect(target.route).toEqual(["m01-willows"]);
  });

  it("moves to the next zone of the same family when the lock is exhausted", () => {
    // sq49: 12 briar-hounds, but the outskirts only field 9. Once those are
    // down the plan must be the next briar-hound zone, not the far end of the
    // act and not the same zone forever.
    const target = pick({
      ...base,
      fromId: "m01-outskirts",
      cleared: [],
      slainByFamily: { "m01-outskirts": { "briar-hound": 9 } },
      needs: [{ family: "briar-hound", remaining: 3 }],
    });
    expect(target.zoneId).toBe("m01-willows");
    expect(target.kind).toBe("quest");
    expect(target.why).toContain("m01-willows");
    expect(target.route).toEqual(["m01-outskirts", "m01-willows"]);
  });

  it("walks to the nearest untaken zone, not the first zone of the tag", () => {
    const target = pick({
      ...base,
      fromId: "m01-outskirts",
      cleared: ["m01-outskirts"],
      needs: [],
    });
    expect(target.zoneId).toBe("m01-willows");
    expect(target.kind).toBe("campaign");
    expect(target.route).toEqual(["m01-outskirts", "m01-willows"]);
  });

  it("does not oscillate: the same snapshot always returns the same target", () => {
    const input = {
      ...base,
      fromId: "m01-willows",
      cleared: ["m01-outskirts"],
      needs: [],
    };
    const first = pick(input);
    const again = pick(input);
    expect(again.zoneId).toBe(first.zoneId);
    expect(again.why).toBe(first.why);
  });

  it("holds the current zone once everything is taken", () => {
    const target = pick({
      ...base,
      fromId: "m01-ford",
      cleared: ["m01-outskirts", "m01-willows", "m01-ford"],
      needs: [],
    });
    expect(target.zoneId).toBe("m01-ford");
    expect(target.kind).toBe("respawn");
  });

  it("reads kill needs from step quests, not only flat objectives", () => {
    const needs = questKillNeeds({
      quests: [
        {
          id: "sq49-rusted-toll-chain",
          giver: "joren",
          steps: [
            { kind: "kill", target: "briar-hound", count: 12 },
            { kind: "talk", target: "joren" },
          ],
        },
      ],
      accepted: { "sq49-rusted-toll-chain": true },
      kills: { "briar-hound": 9 },
    });
    expect(needs).toEqual([{ family: "briar-hound", remaining: 3 }]);
  });

  it("breaks a travel loop after the budget without a kill", () => {
    expect(
      travelStalled({ travelMs: 180_000, kills: 4, killsAtStart: 4 }),
    ).toBe(true);
    expect(
      travelStalled({ travelMs: 180_000, kills: 5, killsAtStart: 4 }),
    ).toBe(false);
    expect(
      travelStalled({ travelMs: 60_000, kills: 4, killsAtStart: 4 }),
    ).toBe(false);
  });
});
