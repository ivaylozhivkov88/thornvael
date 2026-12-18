import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import type { CarryoverState } from '../src/carryover';
import { afterMission, afterTown, canEnter, clearLast, freshRecordAt, heroParam, newRecord, nodeUrl, parseRecord, resumeCampaignUrl, saveAndExitRecord } from '../src/flow';
import type { SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import { startState } from '../src/sim/hero';

const camp = parseCampaign(JSON.parse(readFileSync('public/data/campaign.json', 'utf8')));
const maps = new Set(['ford', 'market']);
const last = { text: '', up: 3, size: 4, gold: 50 };
const carryFor = (rec: ReturnType<typeof newRecord>, gold: number): CarryoverState => ({ hero: startState(0, 1, true, 1), mercs: [{ kind: 2, hpPct: 60 }], gold, shopSeed: 1, progress: rec.progress });

describe('campaign screen flow', () => {
  it('a new game opens only the first node', () => {
    const rec = newRecord(camp, { cls: 1, female: true }, 2);
    expect(rec.progress.difficulty).toBe(2);
    expect(canEnter(rec, camp.start, maps, camp)).toBe(true);
    expect(canEnter(rec, 'town-thornwick', maps, camp)).toBe(false);
    expect(nodeUrl(camp.nodes[0])).toBe('./?mission=act1-world&campaign=m01-blood-at-the-ford');
  });

  it('a node link with no save starts a live record at that node', () => {
    const rec = freshRecordAt(camp, 'm02-whispers-in-the-fen', { cls: 2, female: false }, 2);
    expect(rec.progress.node).toBe('m02-whispers-in-the-fen');
    expect(rec.progress.unlocked).toContain('m02-whispers-in-the-fen');
    expect(rec.progress.unlocked).toContain(camp.start);
    expect(rec.progress.difficulty).toBe(2);
    expect(parseRecord(JSON.parse(JSON.stringify(rec)))).not.toBeNull();
  });

  it('a win opens the next nodes and keeps the hero; a node without a shipped map stays closed', () => {
    const rec = newRecord(camp, { cls: 0, female: false }, 1);
    const won = afterMission(camp, rec, camp.start, true, carryFor(rec, 120), last);
    expect(won.progress.completed).toEqual([camp.start]);
    expect(canEnter(won, 'town-thornwick', maps, camp)).toBe(true);
    expect(canEnter(won, 'm02-whispers-in-the-fen', maps, camp)).toBe(false); // unlocked, but its map is not built yet
    expect(won.carry?.gold).toBe(120);
    expect(won.carry?.progress.completed).toEqual([camp.start]);
    expect(won.last?.win).toBe(true);
  });

  it('a loss keeps the old state so the mission can be retried', () => {
    const rec = newRecord(camp, { cls: 0, female: false }, 1);
    const lost = afterMission(camp, rec, camp.start, false, carryFor(rec, 999), last);
    expect(lost.progress.completed).toEqual([]);
    expect(lost.carry).toBeNull();
    expect(lost.last?.win).toBe(false);
    expect(clearLast(lost).last).toBeNull();
  });

  it('leaving a town counts the visit and keeps what was bought', () => {
    let rec = newRecord(camp, { cls: 0, female: false }, 1);
    rec = afterMission(camp, rec, camp.start, true, carryFor(rec, 100), last);
    const out = afterTown(camp, rec, 'town-thornwick', carryFor(rec, 7));
    expect(out.progress.townVisits).toBe(1);
    expect(out.carry?.gold).toBe(7);
    expect(out.carry?.progress.townVisits).toBe(1);
    expect(out.last).toBeNull();
  });

  it('the record survives a JSON round trip and a damaged one is refused', () => {
    const rec = newRecord(camp, { cls: 1, female: false }, 0);
    expect(parseRecord(JSON.parse(JSON.stringify(rec)))?.progress.unlocked).toEqual([camp.start]);
    expect(parseRecord({ v: 2 })).toBeNull();
    expect(parseRecord(null)).toBeNull();
  });
  it('resumes Act 1 directly in the connected act1-world without a node-grid detour', () => {
    let rec = newRecord(camp, { cls: 0, female: false }, 1);
    expect(resumeCampaignUrl(camp, rec)).toBe('./?mission=act1-world&campaign=m01-blood-at-the-ford&resume=1');
    rec = afterMission(camp, rec, camp.start, true, carryFor(rec, 100), last);
    rec = saveAndExitRecord(camp, rec, rec.carry);
    expect(rec.progress.node).toBe('town-thornwick');
    expect(resumeCampaignUrl(camp, rec)).toBe('./?mission=act1-world&campaign=m02-whispers-in-the-fen&spawnX=14&spawnY=14&resume=1');
  });
});

describe('quest progress', () => {
  const defs = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
    .flatMap((f) => JSON.parse(readFileSync(`public/data/content/${f}`, 'utf8')) as SteppedQuestDef[])
    .filter((q) => q.act === 1);

  it('survives Save and Exit through the campaign record', () => {
    const quests = new SteppedQuestAdapter(defs);
    const quest = defs.find((d) => d.steps?.length && d.giver)!;
    quests.talk(quest.giver!);
    expect(quests.isTaken(quest.id)).toBe(true);

    const rec = newRecord(camp, { cls: 0, female: false }, 1);
    rec.progress.quests = quests.save();
    const stored = parseRecord(JSON.parse(JSON.stringify(saveAndExitRecord(camp, rec, null))))!;

    expect(new SteppedQuestAdapter(defs, stored.progress.quests).isTaken(quest.id)).toBe(true);
  });

  it('Save & Exit from Act 1 wilderness preserves progress, rotates sessionSeed, and Continue respawns in Town', () => {
    const rec = newRecord(camp, { cls: 1, female: true }, 1);
    rec.progress.node = 'm01-blood-at-the-ford';
    const carry = carryFor(rec, 420);
    carry.hero.xp = 1500;
    carry.hero.level = 3;

    const saved = saveAndExitRecord(camp, rec, carry);
    expect(saved.progress.node).toBe('town-thornwick');
    expect(saved.progress.sessionSeed).not.toBe(rec.progress.sessionSeed);
    expect(saved.progress.waypoints).toContain('town-thornwick');
    expect(saved.carry?.gold).toBe(420);
    expect(saved.carry?.hero.xp).toBe(1500);
    expect(saved.carry?.hero.level).toBe(3);
    expect(saved.carry?.mercs[0].hpPct).toBe(100);
    expect(resumeCampaignUrl(camp, saved)).toBe('./?mission=act1-world&campaign=m01-blood-at-the-ford&spawnX=14&spawnY=14&resume=1');
  });
});

describe('hero launch parameter', () => {
  it('keeps the chosen class, sex and difficulty for every combination', () => {
    expect(heroParam(0, false, 0)).toBe('warrior,m,easy');
    expect(heroParam(1, true, 1)).toBe('mage,f,medium');
    expect(heroParam(2, false, 2)).toBe('archer,m,hard');
    expect(heroParam(3, true, 3)).toBe('necromancer,f,hell');
  });

  it('never silently downgrades a valid class or difficulty', () => {
    for (const cls of [0, 1, 2, 3]) {
      for (const diff of [0, 1, 2, 3]) {
        const parts = heroParam(cls, cls % 2 === 1, diff).split(',');
        expect(parts[0]).toBe(['warrior', 'mage', 'archer', 'necromancer'][cls]);
        expect(parts[2]).toBe(['easy', 'medium', 'hard', 'hell'][diff]);
      }
    }
  });

  it('falls back to warrior/medium on unknown values', () => {
    expect(heroParam(9, false, 9)).toBe('warrior,m,medium');
  });
});
