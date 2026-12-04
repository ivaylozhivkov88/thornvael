import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SCRIPT = join(ROOT, "tools", "playtest-report.mjs");

function run(events: unknown[]): {
  dir: string;
  journal: string;
  timeline: string;
  summary: Record<string, unknown>;
} {
  const dir = mkdtempSync(join(tmpdir(), "playtest-report-"));
  const file = join(dir, "events.json");
  writeFileSync(file, JSON.stringify(events), "utf8");
  execFileSync(process.execPath, [SCRIPT, file, "--out", dir], {
    cwd: ROOT,
    encoding: "utf8",
  });
  return {
    dir,
    journal: readFileSync(join(dir, "journal.md"), "utf8"),
    timeline: readFileSync(join(dir, "timeline.md"), "utf8"),
    summary: JSON.parse(readFileSync(join(dir, "summary.json"), "utf8")),
  };
}

const FIXTURE = [
  {
    t: 0,
    kind: "session_start",
    wall: "2026-12-04T10:00:00.000Z",
    detail: "class=0,gender=m,difficulty=1",
  },
  {
    t: 5_000,
    kind: "zone_enter",
    zone: "m01-outskirts",
    detail: "Thornwick Outskirts",
    x: 60,
    y: 20,
  },
  { t: 6_000, kind: "kill", family: "briar-hound", value: 1 },
  { t: 7_000, kind: "kill", family: "briar-hound", value: 1 },
  { t: 8_000, kind: "gold", value: 15, detail: "balance=315" },
  {
    t: 60_000,
    kind: "quest_offer",
    npc: "npc-garrick-captain",
    quest: "sq01",
    detail: "The Tollhouse Strongbox",
  },
  { t: 90_000, kind: "level_up", value: 2, detail: "xp=0" },
  { t: 120_000, kind: "town_enter", zone: "Thornwick", value: 1 },
  { t: 150_000, kind: "town_leave", zone: "Thornwick" },
  { t: 200_000, kind: "hero_down", zone: "m01-willows", detail: "defeat" },
  {
    t: 300_000,
    kind: "act_transition",
    value: 1,
    detail: "win:m11-ashbrook-retreat",
  },
];

describe("playtest report generator", () => {
  it("writes a journal with town return, death and level-up lines", () => {
    const { journal } = run(FIXTURE);
    expect(journal).toContain("# Дневник на playtest");
    expect(journal).toContain("Връщане в града");
    expect(journal).toContain("Смърт на героя");
    expect(journal).toContain("Ниво 2");
    expect(journal).toContain("[00:01:00]");
    expect(journal).toContain("Куест предложен");
    expect(journal).toContain("Край на Акт I");
    expect(journal).not.toContain("0 убийства");
  });

  it("writes the timeline table and correct tempo minutes", () => {
    const { timeline } = run(FIXTURE);
    expect(timeline).toContain(
      "| t | минута | зона | събитие | резултат | цена |",
    );
    expect(timeline).toContain("## Темпо");
    expect(timeline).toContain("До първи куест: 1.0 мин");
    expect(timeline).toContain("До първо връщане в града: 2.0 мин");
    expect(timeline).toContain("До L2: 1.5 мин");
    expect(timeline).toContain("До край на Акт I: 5.0 мин");
    expect(timeline).toContain("Смърти: 1");
    expect(timeline).toContain("## Икономика");
    expect(timeline).toContain("Злато спечелено: 15");
  });

  it("writes summary aggregates for the map page", () => {
    const { summary } = run(FIXTURE);
    expect(summary).toMatchObject({
      events: FIXTURE.length,
      kills: { total: 2, byFamily: { "briar-hound": 2 } },
      deaths: 1,
      zonesVisited: ["Thornwick Outskirts"],
      quests: { offers: 1, steps: 0, completed: 0 },
    });
    expect(summary.tempoMinutes).toMatchObject({
      firstQuestMin: 1,
      firstTownReturnMin: 2,
      firstLevel2Min: 1.5,
      actOneEndMin: 5,
    });
    expect(summary.gold).toMatchObject({ earned: 15, remaining: 315 });
  });

  it("does not crash on an empty events file", () => {
    const { journal, timeline, summary } = run([]);
    expect(journal).toContain("Няма данни");
    expect(timeline).toContain("## Темпо");
    expect(summary).toMatchObject({ events: 0, deaths: 0 });
  });

  it("survives a tiny file with one odd event", () => {
    const { summary } = run([
      { t: 1000, kind: "kill" },
      { nope: true },
      { t: "bad", kind: "kill" },
    ]);
    expect(summary.events).toBe(1);
    expect(summary.kills).toEqual({ total: 1, byFamily: { unknown: 1 } });
  });
});
