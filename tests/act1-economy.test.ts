import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Act I quest gold budget.
 *
 * A1-51/A1-73 plan for roughly 1000 gold from every Act I quest reward. The
 * content now ships thirteen Act I quests; the ceiling is measured from the shipped
 * JSON instead of a hand-kept list: paths are walked through `next`/`options`,
 * and a choice pays its richest branch.
 */

interface Step {
  id: string;
  next: string | string[] | null;
  reward?: { gold?: number };
}

interface Quest {
  id: string;
  act?: number;
  town?: string;
  unlocks_after?: string;
  steps?: Step[];
}

interface TriggerAct {
  k: string;
}

interface Trigger {
  id: string;
  acts: TriggerAct[];
}

const CONTENT_DIR = resolve(__dirname, "..", "public", "data", "content");
const FILES = [
  "side-quests.json",
  "side-quests-2.json",
  "side-quests-3.json",
  "side-quests-4.json",
];

const isAct1Quest = (q: Quest): boolean =>
  q.act === 1 ||
  q.town === "town-thornwick" ||
  /^sq-m(0[1-9]|10|11)\b/.test(q.id) ||
  Boolean(q.unlocks_after && /^m(0[1-9]|10|11)\b/.test(q.unlocks_after));

const loadJson = <T>(path: string): T =>
  JSON.parse(readFileSync(path, "utf8")) as T;

const quests = FILES.flatMap((f) =>
  loadJson<Quest[]>(resolve(CONTENT_DIR, f)),
).filter(isAct1Quest);

/** Richest gold path through a quest: terminal rewards plus any earlier step reward, best choice branch. */
function maxQuestGold(quest: Quest): number {
  const steps = quest.steps ?? [];
  if (steps.length === 0) return 0;
  const byId = new Map(steps.map((step) => [step.id, step]));
  const memo = new Map<string, number>();

  const walk = (id: string): number => {
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    const step = byId.get(id);
    if (!step) throw new Error(`${quest.id}: step ${id} does not exist`);
    const next = Array.isArray(step.next)
      ? step.next
      : step.next
        ? [step.next]
        : [];
    const bestNext = next.length === 0 ? 0 : Math.max(...next.map(walk));
    const total = (step.reward?.gold ?? 0) + bestNext;
    memo.set(id, total);
    return total;
  };

  return walk(steps[0].id);
}

const payouts = quests.map((quest) => ({
  id: quest.id,
  steps: quest.steps?.length ?? 0,
  gold: maxQuestGold(quest),
}));

describe("Act I quest gold economy", () => {
  it("covers exactly the seventeen Act I quests", () => {
    expect(quests).toHaveLength(17);
  });

  it("keeps the whole Act I quest budget between 1380 and 1430 gold", () => {
    const total = payouts.reduce((sum, payout) => sum + payout.gold, 0);
    expect(total).toBeGreaterThanOrEqual(1380);
    expect(total).toBeLessThanOrEqual(1430);
  });

  it("pays every Act I quest a positive reward in multiples of five", () => {
    for (const payout of payouts) {
      expect(payout.gold, `${payout.id} pays nothing`).toBeGreaterThan(0);
      expect(
        payout.gold % 5,
        `${payout.id} pays ${payout.gold}, not a multiple of 5`,
      ).toBe(0);
    }
  });

  it("pays the mercenary branch richer than the honest branch, so the choice has weight", () => {
    for (const id of ["sq53-crosscut-blades", "sq57-turnip-ditch-relics"]) {
      const quest = quests.find((q) => q.id === id)!;
      const choice = quest.steps!.find((s) => Array.isArray(s.next))!;
      const branch = (stepId: string) =>
        maxQuestGold({ ...quest, steps: quest.steps!.filter((s) => s.id === stepId) } as Quest);
      const honest = branch((choice.next as string[])[0]);
      const rich = branch((choice.next as string[])[1]);
      expect(honest, `${id} honest branch`).toBeGreaterThan(0);
      expect(rich, `${id} choice should reward the risky branch more`).toBeGreaterThan(honest);
    }
  });

  it("keeps every single quest payout at or below 150 gold", () => {
    const richest = Math.max(...payouts.map((p) => p.gold));
    expect(richest).toBeLessThanOrEqual(150);
  });

  it("adds no scripted gold in the Act I world beyond the opening purse", () => {
    const world = loadJson<{ triggers: Trigger[] }>(
      resolve(__dirname, "..", "src", "worlds", "act1-world.map.json"),
    );
    const scripted = world.triggers
      .filter((trigger) => trigger.id !== "purse")
      .flatMap((trigger) => trigger.acts)
      .filter((act) => act.k === "giveMoney" || act.k === "dropGold");
    expect(scripted).toEqual([]);
  });
});
