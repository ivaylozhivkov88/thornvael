import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { xpNeededForLevel } from "../src/sim/hero";

interface TriggerAct {
  k: string;
  a: unknown[];
}

interface Trigger {
  id: string;
  acts: TriggerAct[];
}

interface WorldMap {
  triggers: Trigger[];
}

interface SideQuest {
  id: string;
  act: number;
  reward?: { xp?: number };
}

const ROOT = resolve(__dirname, "..");
const CONTENT_DIR = resolve(ROOT, "public", "data", "content");

/**
 * Kill XP available in Act I, measured in the content audit (A1-19): 298 reachable
 * enemies at 15 XP each. It is a constant because reachability depends on spawning,
 * not on map JSON alone.
 */
const ACT1_KILL_XP = 4470;

function loadJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** XP from all `giveXp` script actions in the continuous Act I world map. */
function missionXp(): number {
  const world = loadJson<WorldMap>(
    resolve(ROOT, "src", "worlds", "act1-world.map.json"),
  );
  return world.triggers.reduce(
    (sum, trigger) =>
      sum +
      trigger.acts
        .filter((act) => act.k === "giveXp")
        .reduce((s, act) => s + Number(act.a[1] ?? 0), 0),
    0,
  );
}

/** XP from every Act I side quest reward. */
function questXp(): number {
  let total = 0;
  for (const file of [
    "side-quests.json",
    "side-quests-2.json",
    "side-quests-3.json",
    "side-quests-4.json",
  ]) {
    const raw = loadJson<SideQuest[] | { quests: SideQuest[] }>(
      resolve(CONTENT_DIR, file),
    );
    const quests = Array.isArray(raw) ? raw : raw.quests;
    for (const quest of quests) {
      if (quest.act === 1) total += quest.reward?.xp ?? 0;
    }
  }
  return total;
}

/** Mirrors `addHeroXp`: the hero starts at level 1 and each level costs `xpNeededForLevel(level)`. */
function levelForXp(totalXp: number): number {
  let level = 1;
  let xp = totalXp;
  while (xp >= xpNeededForLevel(level) && level < 50) {
    xp -= xpNeededForLevel(level);
    level++;
  }
  return level;
}

describe("Act I XP budget (C-19)", () => {
  it("grants mission XP on top of kill XP", () => {
    expect(missionXp()).toBeGreaterThan(0);
  });

  it("ends a questless Act I clear at exactly level 7", () => {
    const total = ACT1_KILL_XP + missionXp();
    expect(levelForXp(total)).toBe(7);
  });

  it("ends a full Act I clear with every side quest at exactly level 8", () => {
    expect(questXp()).toBeGreaterThan(0);
    const total = ACT1_KILL_XP + missionXp() + questXp();
    expect(levelForXp(total)).toBe(8);
  });
});
