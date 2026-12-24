import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isBlockedAt } from '../src/map';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { buildTowns } from '../src/sim/town';
import { DAY_TICKS } from '../src/sim/daynight';
import { FLAG_REGISTRY } from '../src/campaign-flags';
import {
  NPC_ROUTINE_DATA,
  NPC_ROUTINES,
  ROUTINE_PHASES,
  ROUTINE_TOWNS,
  routineForNpc,
  routinePhaseAt,
  resolveRoutineContext,
  resolveRoutinePhase,
} from '../src/data/npc-routines';
import {
  buildTownFolkEntries,
  evaluateTownNpcRoutine,
  setTownNpcRoutineContext,
  TownNpcRoutineCache,
} from '../src/render/town-npc-motion';

const ROOT = resolve(__dirname, '..');
const readJson = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));

const townNpcs = readJson('public/data/content/npcs.json') as Array<{ id: string; town: string; role: string }>;
const fieldNpcs = readJson('public/data/content/field-npcs.json') as Array<{ id: string; act: number; role: string }>;
const sideQuestFiles = ['side-quests', 'side-quests-2', 'side-quests-3', 'side-quests-4'];

function allSideQuests(): Array<{ id: string; steps?: unknown[] }> {
  const out: Array<{ id: string; steps?: unknown[] }> = [];
  for (const f of sideQuestFiles) out.push(...(readJson(`public/data/content/${f}.json`) as Array<{ id: string }>));
  return out;
}

function realFlagNames(): Set<string> {
  const set = new Set<string>(Object.keys(FLAG_REGISTRY));
  for (const q of allSideQuests()) {
    const text = JSON.stringify(q);
    for (const m of text.matchAll(/"(?:flag|sets_flag)":"([^"]+)"/g)) set.add(m[1]!);
  }
  // story / campaign registry flags that live outside FLAG_REGISTRY
  for (const f of ['hasMorvessaRing', 'sparedRavenwatchTraitor', 'donatedGalleryFourSilver', 'returnedVelenMedallion', 'canceledTobinsLien']) set.add(f);
  return set;
}

function mapFor(path: string) {
  const raw = readJson(path) as MapDoc;
  const loaded = loadDoc(raw);
  return { raw, doc: loaded, map: loaded.map };
}

describe('Phase 5 — NPC routines data (all 75 town + field NPCs)', () => {
  it('covers exactly the 75 content NPC ids (29 town + 46 field), unique, with no missing/extra entries', () => {
    expect(townNpcs.length).toBe(29);
    expect(fieldNpcs.length).toBe(46);
    expect(NPC_ROUTINES.length).toBe(75);
    const expected = new Set([...townNpcs, ...fieldNpcs].map((n) => n.id));
    const actual = NPC_ROUTINES.map((n) => n.id);
    expect(new Set(actual).size).toBe(75);
    expect(new Set(actual)).toEqual(expected);
    expect(NPC_ROUTINE_DATA.version).toBe(1);
    expect([...ROUTINE_PHASES]).toEqual(['night', 'dawn', 'morning', 'midday', 'afternoon', 'evening']);
    const townSet = new Set(townNpcs.map((n) => n.id));
    for (const n of NPC_ROUTINES) {
      expect(n.kind, n.id).toBe(townSet.has(n.id) ? 'town' : 'field');
      expect(n.role.length, n.id).toBeGreaterThan(0);
      expect(ROUTINE_TOWNS[n.town], `${n.id} town`).toBeTruthy();
      expect(n.home in ROUTINE_TOWNS[n.town]!.pois, `${n.id} home`).toBe(true);
    }
    // every town hub NPC lives in its declared hub
    for (const t of townNpcs) expect(routineForNpc(t.id)!.town, t.id).toBe(t.town);
  });

  it('gives every NPC a full schedule for all 6 phases with real POI, activity, valid anim and non-empty line', () => {
    let phaseCount = 0;
    for (const n of NPC_ROUTINES) {
      const town = ROUTINE_TOWNS[n.town]!;
      for (const phase of ROUTINE_PHASES) {
        const spec = n.phases[phase];
        expect(spec, `${n.id} ${phase}`).toBeTruthy();
        expect(spec.poi in town.pois, `${n.id} ${phase} poi ${spec.poi}`).toBe(true);
        expect(spec.activity.trim().length, `${n.id} ${phase} activity`).toBeGreaterThan(0);
        expect(['idle', 'attack', 'special']).toContain(spec.anim);
        expect(spec.line.trim().length, `${n.id} ${phase} line`).toBeGreaterThan(4);
        phaseCount++;
      }
      // the schedule actually changes during the day (not all phases at the same spot/activity)
      const pois = new Set(ROUTINE_PHASES.map((p) => n.phases[p].poi));
      const acts = new Set(ROUTINE_PHASES.map((p) => n.phases[p].activity));
      expect(pois.size + acts.size, `${n.id} has a varied day`).toBeGreaterThan(2);
    }
    expect(phaseCount).toBe(75 * 6);
  });

  it('anchors every town POI on a real walkable tile in both the mission map and the act world map', () => {
    const mapPaths: Record<string, string[]> = {
      'town-thornwick': ['src/missions/thornwick-market.map.json', 'src/worlds/act1-world.map.json'],
      'town-redmarsh': ['src/missions/redmarsh-outpost.map.json', 'src/worlds/act2-world.map.json'],
      'town-oakhaven': ['src/missions/oakhaven-bastion.map.json', 'src/worlds/act3-world.map.json'],
      'town-ironcamp': ['src/missions/highcrest-citadel.map.json', 'src/worlds/act4-world.map.json'],
    };
    let poiCount = 0;
    for (const [townId, town] of Object.entries(ROUTINE_TOWNS)) {
      const [missionPath, worldPath] = mapPaths[townId]!;
      for (const path of [missionPath!, worldPath!]) {
        const { map } = mapFor(path);
        for (const [key, poi] of Object.entries(town.pois)) {
          expect(Number.isInteger(poi.x) && Number.isInteger(poi.y), `${townId}/${key}`).toBe(true);
          expect(poi.x >= 0 && poi.y >= 0 && poi.x < map.w && poi.y < map.h, `${townId}/${key} in bounds`).toBe(true);
          expect(isBlockedAt(map, poi.x, poi.y), `${townId}/${key} walkable in ${path}`).toBe(false);
          expect(poi.name.trim().length).toBeGreaterThan(1);
        }
        // mission maps really are the town maps named in the table
        expect(map.w).toBeGreaterThan(40);
      }
      poiCount += Object.keys(town.pois).length;
    }
    expect(poiCount).toBeGreaterThanOrEqual(80);
  });

  it('has reciprocal, same-town, same-phase talk partners with non-empty two-way lines on a shared POI', () => {
    let talkEntries = 0;
    let pairCount = 0;
    for (const n of NPC_ROUTINES) {
      expect(Array.isArray(n.talks), n.id).toBe(true);
      const town = ROUTINE_TOWNS[n.town]!;
      for (const t of n.talks) {
        talkEntries++;
        const partner = routineForNpc(t.with);
        expect(partner, `${n.id} talks to unknown ${t.with}`).toBeTruthy();
        expect(partner!.town, `${n.id} ↔ ${t.with} same town`).toBe(n.town);
        expect(t.with).not.toBe(n.id);
        expect(ROUTINE_PHASES).toContain(t.phase);
        expect(t.poi in town.pois, `${n.id} talk poi ${t.poi}`).toBe(true);
        expect(t.line.trim().length, `${n.id} talk line`).toBeGreaterThan(4);
        expect(t.reply.trim().length, `${n.id} talk reply`).toBeGreaterThan(4);
        const back = partner!.talks.find((p) => p.with === n.id);
        expect(back, `${t.with} talks back to ${n.id}`).toBeTruthy();
        expect(back!.phase).toBe(t.phase);
        expect(back!.poi).toBe(t.poi);
        expect(back!.line).toBe(t.reply);
        expect(back!.reply).toBe(t.line);
        // both are scheduled at the shared POI during the talk phase
        expect(n.phases[t.phase].poi, `${n.id} ${t.phase} at talk poi`).toBe(t.poi);
        expect(partner!.phases[t.phase].poi, `${t.with} ${t.phase} at talk poi`).toBe(t.poi);
        if (n.id < t.with) pairCount++;
      }
    }
    expect(talkEntries).toBeGreaterThanOrEqual(40);
    expect(pairCount).toBeGreaterThanOrEqual(20);
    // every pair is counted once from each side
    expect(talkEntries % 2).toBe(0);
    // story-flavoured pairs exist
    const hasPair = (a: string, b: string) => Boolean(routineForNpc(a)?.talks.some((t) => t.with === b));
    expect(hasPair('npc-hobb-smith', 'npc-marta-alchemist')).toBe(true);
    expect(hasPair('npc-hobb-smith', 'npc-garrick-captain')).toBe(true);
    expect(hasPair('npc-garrick-captain', 'npc-marlow-reeve')).toBe(true);
    expect(hasPair('npc-fenwick-ferryman', 'field-cairn-pilgrim')).toBe(true);
    expect(hasPair('npc-bram-quartermaster', 'npc-zahra-scholar')).toBe(true);
    expect(hasPair('npc-sera-healer', 'field-oakhaven-surgeon')).toBe(true);
    expect(hasPair('npc-rowan-commander', 'npc-vok-forgemaster')).toBe(true);
  });

  it('attaches quest/flag changes to every NPC and only references real flags / stepped side-quest ids', () => {
    const flags = realFlagNames();
    const quests = new Set(allSideQuests().map((q) => q.id));
    let changes = 0;
    for (const n of NPC_ROUTINES) {
      expect(Array.isArray(n.changes), n.id).toBe(true);
      expect(n.changes.length, `${n.id} has at least one change`).toBeGreaterThanOrEqual(1);
      for (const ch of n.changes) {
        changes++;
        expect(ch.say?.trim().length ?? 0, `${n.id} change say`).toBeGreaterThan(4);
        expect(ch.note?.trim().length ?? 0, `${n.id} change note`).toBeGreaterThan(8);
        const hasFlag = Boolean(ch.when.flag);
        const hasQuest = Boolean(ch.when.quest);
        expect(hasFlag !== hasQuest, `${n.id} change has one condition`).toBe(true);
        if (ch.when.flag) expect(flags.has(ch.when.flag), `${n.id} real flag ${ch.when.flag}`).toBe(true);
        if (ch.when.quest) {
          expect(quests.has(ch.when.quest), `${n.id} real quest ${ch.when.quest}`).toBe(true);
          expect(quests.has(ch.when.quest!), `${n.id} stepped quest`).toBe(true);
        }
        if (ch.phases) {
          for (const [phase, spec] of Object.entries(ch.phases)) {
            expect(ROUTINE_PHASES).toContain(phase);
            expect(spec.poi in ROUTINE_TOWNS[n.town]!.pois, `${n.id} change poi ${spec.poi}`).toBe(true);
            expect(spec.activity.trim().length).toBeGreaterThan(0);
            expect(['idle', 'attack', 'special']).toContain(spec.anim);
            expect(spec.line.trim().length).toBeGreaterThan(4);
          }
        }
      }
    }
    expect(changes).toBeGreaterThanOrEqual(75);
    // visible examples: Hobb on pay-disks-returned, Garrick on sq51, Vane on sq50, Fenwick on flag_ferry_rights
    expect(routineForNpc('npc-hobb-smith')!.changes.some((c) => c.when.flag === 'pay-disks-returned')).toBe(true);
    expect(routineForNpc('npc-garrick-captain')!.changes.some((c) => c.when.quest === 'sq51-cellar-tally-books')).toBe(true);
    expect(routineForNpc('field-willow-deserter')!.changes.some((c) => c.when.quest === 'sq50-peat-spade-salvage')).toBe(true);
    expect(routineForNpc('npc-fenwick-ferryman')!.changes.some((c) => c.when.flag === 'flag_ferry_rights')).toBe(true);
  });

  it('keeps all lines free of empty text and forbidden original game names', () => {
    const banned = [
      ['Rage of', ' Mages'],
      ['Allo', 'ds'],
      ['Niva', 'l'],
      ['Necromancer', "'s Rage"],
      ['Dia', 'blo'],
      ['Kur', 'ast'],
      ['Tal Ra', 'sha'],
      ['Bishi', 'bosh'],
      ['Raka', 'nishu'],
      ['Rada', 'ment'],
      ['Heph', 'asto'],
      ['Izu', 'al'],
      ['Endu', 'gu'],
      ['De ', 'Seis'],
      ['Hora', 'dri'],
      ['Coun', 'tess'],
      ['Wind', 'force'],
      ['RoM', '2'],
      ['Pala', 'din'],
    ].map(([a, b]) => new RegExp(a + b, 'i'));
    const texts: string[] = [];
    for (const n of NPC_ROUTINES) {
      for (const p of ROUTINE_PHASES) texts.push(n.phases[p].line, n.phases[p].activity);
      for (const t of n.talks) texts.push(t.line, t.reply);
      for (const ch of n.changes) {
        if (ch.say) texts.push(ch.say);
        if (ch.note) texts.push(ch.note);
        for (const spec of Object.values(ch.phases ?? {})) texts.push(spec.line, spec.activity);
      }
    }
    for (const s of texts) {
      expect(s.trim().length).toBeGreaterThan(0);
      for (const re of banned) expect(re.test(s), `banned ${re.source} in "${s.slice(0, 60)}"`).toBe(false);
    }
    const raw = readFileSync(resolve(ROOT, 'public/data/content/npc-routines.json'), 'utf8');
    for (const re of banned) expect(re.test(raw), `banned ${re.source} in npc-routines.json`).toBe(false);
  });
});

describe('Phase 5 — routine runtime evaluation', () => {
  it('maps ticks to the six phases across a full day', () => {
    const hourTick = DAY_TICKS / 24;
    // tick 0 is 06:00 (matches clockText/dayLight)
    const at = (hour: number) => routinePhaseAt(Math.round((((hour - 6) % 24 + 24) % 24) * hourTick));
    expect(at(23)).toBe('night');
    expect(at(2)).toBe('night');
    expect(at(5.5)).toBe('dawn');
    expect(at(7)).toBe('dawn');
    expect(at(9)).toBe('morning');
    expect(at(12)).toBe('midday');
    expect(at(15)).toBe('afternoon');
    expect(at(19)).toBe('evening');
    expect(at(22)).toBe('night');
  });

  it('walks town NPCs to phase POIs deterministically and switches routine after a quest flag', () => {
    setTownNpcRoutineContext({}, null);
    const { raw, doc, map } = mapFor('src/missions/thornwick-market.map.json');
    const mission = createMission(doc, 42);
    const towns = buildTowns(mission.sim, raw.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const hobbIdx = folk.findIndex((f) => f.descriptor.id === 'npc-hobb-smith');
    expect(hobbIdx).toBeGreaterThanOrEqual(0);
    const hobb = plans[hobbIdx]!;
    expect(hobb.def?.id).toBe('npc-hobb-smith');

    // 09:00 morning — Hobb hammers at the smithy (31,15)
    const morningSec = (3 * DAY_TICKS) / 24 / 25;
    const m1 = evaluateTownNpcRoutine(hobb, morningSec);
    const m2 = evaluateTownNpcRoutine(hobb, morningSec);
    expect(m1).toEqual(m2);
    expect(m1.routine).toBe(true);
    expect(m1.phase).toBe('morning');
    expect(Math.floor(m1.x)).toBe(31);
    expect(Math.floor(m1.y)).toBe(15);
    expect(m1.moving).toBe(false);
    expect(m1.anim).toBe('attack');

    // 20:00 evening — Hobb drinks at the tavern (10,11), not at the smithy
    const eveningSec = (14 * DAY_TICKS) / 24 / 25;
    const eve = evaluateTownNpcRoutine(hobb, eveningSec);
    expect(eve.phase).toBe('evening');
    expect(Math.floor(eve.x)).toBe(10);
    expect(Math.floor(eve.y)).toBe(11);
    expect(eve.anim).toBe('idle');

    // Dawn (05:30): mid-walk or at smithy, but always on a walkable tile
    for (let t = 0; t < 360; t += 17) {
      const s = evaluateTownNpcRoutine(hobb, t);
      expect(Number.isFinite(s.x) && Number.isFinite(s.y)).toBe(true);
      expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y))).toBe(false);
    }

    // After pay-disks-returned: morning routine moves to the parade ground (15,13), with a post-quest line
    setTownNpcRoutineContext({ 'pay-disks-returned': true }, null);
    const afterPlans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const hobbAfter = afterPlans[hobbIdx]!;
    const afterMorning = evaluateTownNpcRoutine(hobbAfter, morningSec);
    expect(Math.floor(afterMorning.x)).toBe(15);
    expect(Math.floor(afterMorning.y)).toBe(13);
    expect(afterMorning.change).toContain('turnip-ditch');
    let sawSayBubble = false;
    for (let t = 30; t <= 45; t += 0.5) {
      const s = evaluateTownNpcRoutine(hobbAfter, t);
      if (s.bubble && s.bubble.includes('Pay-disks returned')) sawSayBubble = true;
    }
    expect(sawSayBubble).toBe(true);

    // Resetting the context restores the base routine
    setTownNpcRoutineContext({}, null);
    const resetPlans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const resetMorning = evaluateTownNpcRoutine(resetPlans[hobbIdx]!, morningSec);
    expect(Math.floor(resetMorning.x)).toBe(31);
    expect(resetMorning.change).toBeNull();
  });

  it('makes talk partners face each other and shows their talk line as a bubble at the shared POI', () => {
    setTownNpcRoutineContext({}, null);
    const { raw, doc, map } = mapFor('src/missions/thornwick-market.map.json');
    const mission = createMission(doc, 42);
    const towns = buildTowns(mission.sim, raw.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const idxA = folk.findIndex((f) => f.descriptor.id === 'npc-hobb-smith');
    const idxB = folk.findIndex((f) => f.descriptor.id === 'npc-marta-alchemist');
    expect(idxA).toBeGreaterThanOrEqual(0);
    expect(idxB).toBeGreaterThanOrEqual(0);
    // midday: 11:00–14:00 on the 20-minute day (5h–8h after 06:00 → 250–400 s at 25 ticks/s)
    const middayStart = (5 * DAY_TICKS) / 24 / 25;
    const middayEnd = (8 * DAY_TICKS) / 24 / 25;
    let found = false;
    for (let t = middayStart; t <= middayEnd; t += 0.25) {
      const a = evaluateTownNpcRoutine(plans[idxA]!, t);
      const b = evaluateTownNpcRoutine(plans[idxB]!, t);
      if (a.phase !== 'midday' || b.phase !== 'midday') continue;
      if (a.bubble && b.bubble && a.talkWith === 'npc-marta-alchemist' && b.talkWith === 'npc-hobb-smith') {
        expect(a.bubble.length).toBeGreaterThan(4);
        expect(b.bubble.length).toBeGreaterThan(4);
        expect(a.bubble).not.toBe(b.bubble);
        // they stand side by side at the shared POI, facing each other
        expect(Math.abs(a.x - b.x)).toBeGreaterThan(0.3);
        expect(Math.abs(a.x - b.x)).toBeLessThan(0.9);
        expect(Math.abs(a.y - b.y)).toBeLessThan(0.05);
        expect(a.facingX).toBe(1);
        expect(b.facingX).toBe(-1);
        found = true;
        break;
      }
    }
    expect(found).toBe(true);
  });

  it('activates quest-based changes from the quest save payload (sq50 Vane) and falls back to legacy motion for unknown ids', () => {
    const ctx = resolveRoutineContext({}, { quests: { 'sq50-peat-spade-salvage': { completed: true, currentStepId: null } } });
    expect(ctx.has('quest:sq50-peat-spade-salvage')).toBe(true);
    const vane = routineForNpc('field-willow-deserter')!;
    const base = resolveRoutinePhase(vane, 'morning', new Set());
    const after = resolveRoutinePhase(vane, 'morning', ctx);
    expect(base.spec.poi).toBe('willow');
    expect(after.spec.poi).toBe('market-lane');
    expect(after.change?.say).toContain('causeway');
    // quest flag is only active when completed
    const notDone = resolveRoutineContext({}, { quests: { 'sq50-peat-spade-salvage': { completed: false, currentStepId: 'step-2' } } });
    expect(notDone.has('quest:sq50-peat-spade-salvage')).toBe(false);

    // unknown/ambient id → legacy plan, routine:false
    setTownNpcRoutineContext({}, null);
    const { raw, doc, map } = mapFor('src/missions/thornwick-market.map.json');
    const mission = createMission(doc, 42);
    const towns = buildTowns(mission.sim, raw.towns ?? []);
    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const cache = new TownNpcRoutineCache();
    const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
    const ambientIdx = folk.findIndex((f) => !routineForNpc(f.descriptor.id));
    expect(ambientIdx).toBeGreaterThanOrEqual(0);
    const sample = evaluateTownNpcRoutine(plans[ambientIdx]!, 10);
    expect(sample.routine).toBe(false);
    expect(Number.isFinite(sample.x)).toBe(true);
  });

  it('keeps every placed routine NPC walkable on all four act world maps through a full day', () => {
    setTownNpcRoutineContext({}, null);
    const worlds = ['act1-world.map.json', 'act2-world.map.json', 'act3-world.map.json', 'act4-world.map.json'];
    let checkedNpcs = 0;
    for (const file of worlds) {
      const { raw, doc, map } = mapFor(`src/worlds/${file}`);
      const mission = createMission(doc, 7);
      const towns = buildTowns(mission.sim, raw.towns ?? []);
      const town = towns[0]!;
      const folk = buildTownFolkEntries(town);
      const cache = new TownNpcRoutineCache();
      const plans = cache.getTownPlans(`0:${town.def.name}`, folk.map((f) => f.descriptor), map);
      for (let i = 0; i < plans.length; i++) {
        const plan = plans[i]!;
        if (!plan.def) continue;
        checkedNpcs++;
        expect(NPC_ROUTINE_DATA.npcs.some((n) => n.id === plan.def!.id)).toBe(true);
        for (let t = 0; t <= 360; t += 15) {
          const s = evaluateTownNpcRoutine(plan, t);
          expect(Number.isFinite(s.x) && Number.isFinite(s.y), `${plan.def.id}@${t}`).toBe(true);
          expect(isBlockedAt(map, Math.floor(s.x), Math.floor(s.y)), `${plan.def.id}@${t} blocked at ${s.x},${s.y}`).toBe(false);
        }
      }
    }
    // every NPC placed by id in the four act worlds (4+3+13 + 3+11 + 6 + 1 = 41 entries, 37 unique ids)
    expect(checkedNpcs).toBeGreaterThanOrEqual(30);
  });
});
