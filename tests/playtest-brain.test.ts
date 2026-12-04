import { describe, expect, it } from "vitest";
import { decide, emptyKeys } from "../tools/playtest-brain.mjs";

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
});
