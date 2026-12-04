import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..");

interface MapNpc {
  id?: string;
  name: string;
  x: number;
  y: number;
  text?: string;
}

interface MapDoc {
  towns?: Array<{ npcs?: MapNpc[] }>;
}

interface QuestDef {
  id: string;
  act?: number;
  town?: string;
  giver?: string;
}

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(resolve(ROOT, path), "utf8")) as T;

const TOWN_MAPS = [
  "src/missions/thornwick-market.map.json",
  "src/missions/redmarsh-outpost.map.json",
  "src/missions/oakhaven-bastion.map.json",
  "src/missions/highcrest-citadel.map.json",
];

const redmarshNpcs = (): MapNpc[] =>
  readJson<MapDoc>("src/missions/redmarsh-outpost.map.json").towns?.flatMap(
    (t) => t.npcs ?? [],
  ) ?? [];

const quests = (): QuestDef[] =>
  ["side-quests.json", "side-quests-2.json", "side-quests-3.json"].flatMap(
    (f) => readJson<QuestDef[]>(`public/data/content/${f}`),
  );

describe("Redmarsh Outpost town NPCs", () => {
  it("gives every NPC in the town a unique kebab-case id", () => {
    const npcs = redmarshNpcs();
    expect(npcs).toHaveLength(12);

    const ids = npcs.map((n) => n.id);
    for (const id of ids) {
      expect(id, "every Redmarsh NPC needs an id").toBeTruthy();
      expect(id).toMatch(/^npc-[a-z0-9]+(?:-[a-z0-9]+)+$/);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("offers at least one Act II quest from a Redmarsh NPC", () => {
    const ids = new Set(redmarshNpcs().map((n) => n.id));
    const offered = quests().filter(
      (q) =>
        q.act === 2 &&
        q.town === "town-redmarsh" &&
        q.giver &&
        ids.has(q.giver),
    );
    expect(offered.length).toBeGreaterThan(0);
  });

  it("has a map or field registry entry for every Act II quest giver", () => {
    const known = new Set<string>();
    for (const file of TOWN_MAPS) {
      for (const town of readJson<MapDoc>(file).towns ?? []) {
        for (const npc of town.npcs ?? []) if (npc.id) known.add(npc.id);
      }
    }
    for (const npc of readJson<Array<{ id: string }>>(
      "public/data/content/field-npcs.json",
    ))
      known.add(npc.id);

    const givers = new Set(
      quests()
        .filter((q) => q.act === 2 && q.giver)
        .map((q) => q.giver as string),
    );
    expect(givers.size).toBeGreaterThan(0);
    for (const giver of givers)
      expect(known.has(giver), `missing Act II quest giver ${giver}`).toBe(
        true,
      );
  });
});
