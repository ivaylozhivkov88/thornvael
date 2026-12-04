import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { xpNeededForLevel } from "../src/sim/hero";

interface WorldUnit {
  team: number;
  tier?: number;
  bossMods?: string[];
}

interface TriggerAct {
  k: string;
  a: unknown[];
}

interface Trigger {
  id: string;
  acts: TriggerAct[];
}

interface WorldMap {
  units: WorldUnit[];
  triggers: Trigger[];
}

interface QuestStepReward {
  xp?: number;
}

interface QuestStep {
  id: string;
  next: string | string[] | null;
  reward?: QuestStepReward;
}

interface SideQuest {
  id: string;
  act: number;
  steps: QuestStep[];
}

const ROOT = resolve(__dirname, "..");
const CONTENT_DIR = resolve(ROOT, "public", "data", "content");
const SIDE_QUEST_FILES = [
  "side-quests.json",
  "side-quests-2.json",
  "side-quests-3.json",
  "side-quests-4.json",
];

/** Kill XP is `round(15 * tier * rankMult)` where rankMult comes from the boss modifier count. */
function killXp(): number {
  const world = loadJson<WorldMap>(
    resolve(ROOT, "src", "worlds", "act1-world.map.json"),
  );
  return world.units
    .filter((unit) => unit.team === 1)
    .reduce((sum, unit) => {
      const tier = unit.tier || 1;
      const mods = unit.bossMods?.length ?? 0;
      const rankMult = mods >= 2 ? 4 : mods === 1 ? 2 : 1;
      return sum + Math.round(15 * tier * rankMult);
    }, 0);
}

function loadJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** XP from every `giveXp` script action that targets the hero. */
function missionXp(): number {
  const world = loadJson<WorldMap>(
    resolve(ROOT, "src", "worlds", "act1-world.map.json"),
  );
  return world.triggers.reduce(
    (sum, trigger) =>
      sum +
      trigger.acts
        .filter((act) => act.k === "giveXp" && Number(act.a[0]) === 0)
        .reduce((s, act) => s + Number(act.a[1] ?? 0), 0),
    0,
  );
}

function act1Quests(): SideQuest[] {
  const quests: SideQuest[] = [];
  for (const file of SIDE_QUEST_FILES) {
    const raw = loadJson<SideQuest[] | { quests: SideQuest[] }>(
      resolve(CONTENT_DIR, file),
    );
    for (const quest of Array.isArray(raw) ? raw : raw.quests) {
      if (quest.act === 1 && Array.isArray(quest.steps)) quests.push(quest);
    }
  }
  return quests;
}

/**
 * XP actually granted by a stepped quest: rewards are paid per step, and a choice
 * step pays only the best branch the player can take.
 */
function questXp(quest: SideQuest): number {
  const byId = new Map(quest.steps.map((step) => [step.id, step]));
  const memo = new Map<string, number>();
  const visiting = new Set<string>();

  const bestFrom = (stepId: string): number => {
    const cached = memo.get(stepId);
    if (cached !== undefined) return cached;
    if (visiting.has(stepId)) return 0;
    const step = byId.get(stepId);
    if (!step) return 0;

    visiting.add(stepId);
    const nexts =
      step.next == null
        ? []
        : Array.isArray(step.next)
          ? step.next
          : [step.next];
    let bestNext = 0;
    for (const next of nexts) bestNext = Math.max(bestNext, bestFrom(next));
    visiting.delete(stepId);

    const total = (step.reward?.xp ?? 0) + bestNext;
    memo.set(stepId, total);
    return total;
  };

  const first = quest.steps[0];
  return first ? bestFrom(first.id) : 0;
}

function questXpTotal(): number {
  return act1Quests().reduce((sum, quest) => sum + questXp(quest), 0);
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

/** Cumulative XP needed to reach `targetLevel` from level 1. */
function xpToReachLevel(targetLevel: number): number {
  let total = 0;
  for (let level = 1; level < targetLevel; level++) {
    total += xpNeededForLevel(level);
  }
  return total;
}

const SAFETY_MARGIN = 20;

describe("Act I XP budget (C-19)", () => {
  it("grants mission XP on top of kill XP", () => {
    expect(killXp()).toBeGreaterThan(0);
    expect(missionXp()).toBeGreaterThan(0);
  });

  it("pays every side quest a positive, round XP reward", () => {
    const quests = act1Quests();
    expect(quests.length).toBeGreaterThan(0);
    for (const quest of quests) {
      const xp = questXp(quest);
      expect(xp, `${quest.id} should pay XP`).toBeGreaterThan(0);
      expect(xp % 5, `${quest.id} XP should be a multiple of 5`).toBe(0);
    }
  });

  it("ends a questless Act I clear at level 7", () => {
    const total = killXp() + missionXp();
    expect(levelForXp(total)).toBe(7);
    expect(total).toBeLessThan(xpToReachLevel(8));
  });

  it("ends a full Act I clear with every side quest at level 8", () => {
    expect(questXpTotal()).toBeGreaterThan(0);
    const total = killXp() + missionXp() + questXpTotal();
    expect(levelForXp(total)).toBe(8);
    expect(total).toBeLessThan(xpToReachLevel(9));
  });

  it("keeps the full Act I total a safety margin below the level 9 threshold", () => {
    const total = killXp() + missionXp() + questXpTotal();
    expect(total).toBeLessThanOrEqual(xpToReachLevel(9) - SAFETY_MARGIN);
  });
});
