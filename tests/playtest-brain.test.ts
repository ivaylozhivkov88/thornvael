import { describe, expect, it } from "vitest";
import {
  chooseMercHire,
  choosePurchase,
  chooseSale,
  chooseSkill,
  chooseSpell,
  decide,
  emptyKeys,
  nextZoneTarget,
  questKillNeeds,
  questPlan,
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

  it("uses a healing draught earlier when a named boss is nearby", () => {
    const hero = { x: 10, y: 10, hp: 65, maxHp: 100, potions: 2 };
    const foe = { x: 12, y: 10, hp: 500, family: "thornmaw", dist: 2 };
    expect(decide(snap({ hero, enemies: [{ ...foe, rank: "superUnique" }] })).drink).toBe(true);
    expect(decide(snap({ hero, enemies: [{ ...foe, rank: "normal" }] })).drink).toBe(false);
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

  it("counts quest kills from the accept baseline, not lifetime totals", () => {
    const quest = {
      id: "sq49-rusted-toll-chain",
      giver: "joren",
      steps: [
        { kind: "kill", target: "briar-hound", count: 12 },
        { kind: "talk", target: "joren" },
      ],
    };
    const npcs = { joren: { x: 10, y: 10, name: "Joren" } };

    // 27 lifetime kills, none of them after the accept: still not ready.
    const needs = questKillNeeds({
      quests: [{ ...quest, killsSince: { "briar-hound": 0 } }],
      accepted: { "sq49-rusted-toll-chain": true },
      kills: { "briar-hound": 27 },
    });
    expect(needs).toEqual([{ family: "briar-hound", remaining: 12 }]);

    const jobs = questPlan({
      quests: [{ ...quest, killsSince: { "briar-hound": 0 } }],
      npcs,
      accepted: { "sq49-rusted-toll-chain": true },
      completed: [],
      kills: { "briar-hound": 27 },
      unlocked: [],
    });
    expect(jobs.some((job) => job.kind === "turnin")).toBe(false);

    // Twelve kills since the accept do make it turn-in ready.
    const ready = questPlan({
      quests: [{ ...quest, killsSince: { "briar-hound": 12 } }],
      npcs,
      accepted: { "sq49-rusted-toll-chain": true },
      completed: [],
      kills: { "briar-hound": 27 },
      unlocked: [],
    });
    expect(ready.some((job) => job.kind === "turnin")).toBe(true);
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

describe("class kit", () => {
  const hero = { x: 10, y: 10, hp: 60, maxHp: 100, mana: 40 };
  const skills = [
    {
      index: 0,
      id: "whirlwind",
      ready: true,
      range: 2.5,
      cost: 15,
      kind: "damage" as const,
    },
    {
      index: 1,
      id: "shield_charge",
      ready: true,
      range: 7,
      cost: 12,
      kind: "damage" as const,
    },
    {
      index: 2,
      id: "iron_bulwark",
      ready: true,
      range: 0,
      cost: 20,
      kind: "defence" as const,
    },
  ];

  it("uses the short skill when the foe is in melee reach", () => {
    const out = chooseSkill({
      hero,
      enemies: [{ x: 12, y: 10, hp: 20, dist: 2 }],
      skills,
    });
    expect(out?.index).toBe(0);
    expect(out?.why).toContain("whirlwind");
  });

  it("uses the reach skill for a foe just outside the swing", () => {
    const out = chooseSkill({
      hero,
      enemies: [{ x: 15, y: 10, hp: 20, dist: 5 }],
      skills,
    });
    expect(out?.index).toBe(1);
  });

  it("holds a defensive skill until the hero is actually hurt", () => {
    const healthy = chooseSkill({
      hero: { ...hero, hp: 90 },
      enemies: [{ x: 11, y: 10, hp: 20, dist: 1 }],
      skills: [skills[2]],
    });
    expect(healthy).toBeNull();
    const hurt = chooseSkill({
      hero: { ...hero, hp: 30 },
      enemies: [{ x: 11, y: 10, hp: 20, dist: 1 }],
      skills: [skills[2]],
    });
    expect(hurt?.index).toBe(2);
  });

  it("skips skills on cooldown and skills the mana cannot pay for", () => {
    expect(
      chooseSkill({
        hero,
        enemies: [{ x: 11, y: 10, hp: 20, dist: 1 }],
        skills: [{ ...skills[0], ready: false }],
      }),
    ).toBeNull();
    expect(
      chooseSkill({
        hero: { ...hero, mana: 5 },
        enemies: [{ x: 11, y: 10, hp: 20, dist: 1 }],
        skills: [skills[0]],
      }),
    ).toBeNull();
  });
});

describe("spells", () => {
  const hero = { x: 10, y: 10, hp: 80, maxHp: 100, mana: 60 };
  const spells = [
    { id: 0, name: "Fire Bolt", cost: 8, reach: 7, tk: 0 },
    { id: 1, name: "Fireball", cost: 14, reach: 8, tk: 2 },
    { id: 7, name: "Healing", cost: 10, reach: 7, tk: 1, heal: true },
  ];

  it("heals the hero before throwing a bolt", () => {
    const out = chooseSpell({
      hero: { ...hero, hp: 30 },
      enemies: [{ x: 14, y: 10, hp: 30, dist: 4 }],
      spells,
    });
    expect(out?.id).toBe(7);
    expect(out?.why).toContain("heal");
  });

  it("casts the cheapest bolt that reaches the foe", () => {
    const out = chooseSpell({
      hero,
      enemies: [{ x: 15, y: 10, hp: 30, dist: 5 }],
      spells,
    });
    expect(out?.id).toBe(0);
  });

  it("prefers an area spell against a crowd or an elite", () => {
    const crowd = chooseSpell({
      hero,
      enemies: [
        { x: 15, y: 10, hp: 30, dist: 5 },
        { x: 15.5, y: 10.5, hp: 30, dist: 5.1 },
      ],
      spells,
    });
    expect(crowd?.id).toBe(1);
    const elite = chooseSpell({
      hero,
      enemies: [{ x: 15, y: 10, hp: 300, dist: 5, elite: true }],
      spells,
    });
    expect(elite?.id).toBe(1);
  });

  it("does not cast without mana, out of range, or into a melee swing", () => {
    expect(
      chooseSpell({
        hero: { ...hero, mana: 4 },
        enemies: [{ x: 15, y: 10, hp: 30, dist: 5 }],
        spells,
      }),
    ).toBeNull();
    expect(
      chooseSpell({
        hero,
        enemies: [{ x: 20, y: 10, hp: 30, dist: 10 }],
        spells,
      }),
    ).toBeNull();
    expect(
      chooseSpell({
        hero,
        enemies: [{ x: 11, y: 10, hp: 30, dist: 1 }],
        spells,
      }),
    ).toBeNull();
  });

  it("decide carries the kit decision when the input exposes it", () => {
    const out = decide(
      {
        hero: { x: 10, y: 10, hp: 90, maxHp: 100, potions: 2, mana: 40 },
        enemies: [{ x: 14, y: 10, hp: 30, family: "gnoll", dist: 4 }],
        prompt: { open: false },
      },
      {
        skills: [
          { index: 1, id: "shield_charge", ready: true, range: 7, cost: 12 },
        ],
        spells: [{ id: 0, name: "Fire Bolt", cost: 8, reach: 7, tk: 0 }],
      },
    );
    expect(out.reason).toBe("fight");
    expect(out.skill?.index).toBe(1);
    expect(out.spell?.id).toBe(0);
  });

  it("decide leaves the kit empty when the build exposes nothing", () => {
    const out = decide({
      hero: { x: 10, y: 10, hp: 90, maxHp: 100, potions: 2 },
      enemies: [{ x: 14, y: 10, hp: 30, family: "gnoll", dist: 4 }],
      prompt: { open: false },
    });
    expect(out.skill).toBeNull();
    expect(out.spell).toBeNull();
  });
});

describe("mercenaries", () => {
  const mercs = [
    { index: 0, price: 60, name: "Levyman" },
    { index: 1, price: 60, name: "Poacher" },
    { index: 3, price: 140, name: "Lantern Novice" },
  ];

  it("hires the cheapest offer that leaves the purse alive", () => {
    const out = chooseMercHire({ gold: 200, mercs });
    expect(out?.index).toBe(0);
    expect(out?.price).toBe(60);
  });

  it("never hires with another merc already walking or with too little gold", () => {
    expect(chooseMercHire({ gold: 500, mercs, activeMerc: true })).toBeNull();
    expect(chooseMercHire({ gold: 90, mercs, reserveGold: 60 })).toBeNull();
  });
});

describe("shop plan", () => {
  it("sells the junk and keeps the upgrades", () => {
    const out = chooseSale({
      items: [
        { slot: 0, id: 1, price: 12 },
        { slot: 1, id: 2, price: 30, keep: true },
        { slot: 2, id: 3, price: 5 },
      ],
    });
    expect(out?.slots).toEqual([0, 2]);
    expect(out?.total).toBe(17);
  });

  it("buys draughts within the budget and leaves the reserve", () => {
    const out = choosePurchase({
      gold: 100,
      needs: { heal: 4, mana: 0 },
      offers: [{ slot: 0, name: "Healing Draught", price: 25, kind: "heal" }],
      reserveGold: 20,
    });
    expect(out?.slots).toEqual([0, 0, 0]);
    expect(out?.total).toBe(75);
  });
});
