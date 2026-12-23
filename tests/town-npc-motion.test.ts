import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isBlockedAt, TILE, type GameMap } from '../src/map';
import { loadDoc, type MapDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { buildTowns } from '../src/sim/town';
import {
  buildNpcPatrolWaypoints,
  buildTownFolkEntries,
  createTownNpcPlans,
  evaluateTownNpcMotion,
  hashNpcSeed,
  isAnchoredTownNpc,
  isSegmentWalkable,
  NPC_PACE_MAX_PX,
  NPC_PACE_MIN_PX,
  NPC_PAUSE_MAX_SEC,
  NPC_PAUSE_MIN_SEC,
  TownNpcMotionCache,
} from '../src/render/town-npc-motion';

function makeMap(w: number, h: number, blockedCoords: Array<[number, number]> = []): GameMap {
  const blocked = new Uint8Array(w * h);
  for (const [x, y] of blockedCoords) {
    if (x >= 0 && y >= 0 && x < w && y < h) blocked[y * w + x] = 1;
  }
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked,
    objects: [],
    light: new Uint8Array(w * h).fill(200),
  };
}

describe('Town NPC Motion & Waypoint Helper', () => {
  it('keeps quest givers, merchants, Reeve Marlow, Peddler Merrin, and blacksmiths anchored', () => {
    expect(isAnchoredTownNpc({ id: 'field-border-peddler', name: 'Peddler Merrin', x: 20, y: 22 })).toBe(true);
    expect(isAnchoredTownNpc({ name: 'Reeve Marlow', text: 'npc.reeve', x: 12, y: 13 })).toBe(true);
    expect(isAnchoredTownNpc({ id: 'npc-hobb-smith', name: 'Master Hobb', x: 31, y: 15 })).toBe(true);
    expect(isAnchoredTownNpc({ id: 'town-0-smith', name: 'Thornwick Blacksmith', role: 'smith', pose: 'anvil', x: 31, y: 15 })).toBe(true);
    expect(isAnchoredTownNpc({ id: 'town-0-innkeeper', name: 'Thornwick Innkeeper', role: 'innkeeper', pose: 'counter', x: 10, y: 10 })).toBe(true);
    expect(isAnchoredTownNpc({ id: 'town-0-priest', name: 'Thornwick Temple Priest', role: 'priest', pose: 'altar', x: 22, y: 10 })).toBe(true);
    expect(isAnchoredTownNpc({ name: 'Any Villager', x: 15, y: 15, hasQuest: true })).toBe(true);

    // Ambient villagers and guards are patrol-eligible
    expect(isAnchoredTownNpc({ name: 'Market Tanner', role: 'villager', text: 'npc.tanner', x: 13, y: 15 })).toBe(false);
    expect(isAnchoredTownNpc({ name: 'North Gate Watchman', role: 'guard', text: 'npc.gate_n1', x: 26, y: 6 })).toBe(false);
    expect(isAnchoredTownNpc({ id: 'town-0-patron', name: 'Tavern Patron', role: 'villager', pose: 'patron', x: 11, y: 11 })).toBe(false);
    expect(isAnchoredTownNpc({ id: 'town-0-guard-gate', name: 'Thornwick Gate Guard', role: 'guard', pose: 'gate_vigil', x: 28, y: 12 })).toBe(false);
  });

  it('builds 2-3 walkable waypoints near home and avoids map.blocked tiles along all segments', () => {
    const blocked: Array<[number, number]> = [
      [9, 9], [10, 9], [9, 10], // obstacle NW of home (12, 12)
      [13, 11], [13, 12], [14, 12], // wall/house East of home
    ];
    const map = makeMap(24, 24, blocked);

    for (let s = 0; s < 25; s++) {
      const seed = hashNpcSeed(`test-npc-${s}`);
      const waypoints = buildNpcPatrolWaypoints(map, 12, 12, seed);
      expect(waypoints.length).toBeGreaterThanOrEqual(2);
      expect(waypoints.length).toBeLessThanOrEqual(3);
      expect(waypoints[0]).toEqual({ x: 12.5, y: 12.5 });

      for (let i = 0; i < waypoints.length; i++) {
        const a = waypoints[i]!;
        const b = waypoints[(i + 1) % waypoints.length]!;
        expect(isBlockedAt(map, Math.floor(a.x), Math.floor(a.y))).toBe(false);
        expect(isSegmentWalkable(map, a.x, a.y, b.x, b.y)).toBe(true);
        const distFromHome = Math.hypot(a.x - 12.5, a.y - 12.5);
        expect(distFromHome).toBeLessThanOrEqual(4.5);
      }
    }
  });

  it('prevents diagonal corner-clipping across blocked tiles and degrades safely when boxed in', () => {
    const cornerMap = makeMap(10, 10, [[5, 4], [4, 5]]);
    expect(isSegmentWalkable(cornerMap, 4.5, 4.5, 5.5, 5.5)).toBe(false);

    // Completely surrounded home tile stays anchored
    const boxedMap = makeMap(10, 10, [
      [4, 4], [5, 4], [6, 4],
      [4, 5],         [6, 5],
      [4, 6], [5, 6], [6, 6],
    ]);
    const wps = buildNpcPatrolWaypoints(boxedMap, 5, 5, 12345);
    expect(wps).toEqual([{ x: 5.5, y: 5.5 }]);
  });

  it('selects ~35-50% of ambient villagers/guards on Thornwick with valid non-blocked routes', () => {
    const raw = JSON.parse(
      readFileSync(resolve(__dirname, '..', 'src', 'missions', 'thornwick-market.map.json'), 'utf8'),
    ) as MapDoc;
    const loaded = loadDoc(raw);
    const mission = createMission(loaded, 42);
    const towns = buildTowns(mission.sim, raw.towns ?? []);
    expect(towns.length).toBeGreaterThanOrEqual(1);

    const town = towns[0]!;
    const folk = buildTownFolkEntries(town);
    const plans = createTownNpcPlans(
      `0:${town.def.name}`,
      folk.map((f) => f.descriptor),
      loaded.map,
    );

    const ambientCount = folk.filter((f) => !isAnchoredTownNpc(f.descriptor)).length;
    const patrolling = plans.filter((p) => !p.anchored);
    const anchored = plans.filter((p) => p.anchored);

    expect(ambientCount).toBeGreaterThanOrEqual(10);
    const ratio = patrolling.length / ambientCount;
    expect(ratio).toBeGreaterThanOrEqual(0.35);
    expect(ratio).toBeLessThanOrEqual(0.5);

    // Quest givers / merchants / Reeve Marlow / Peddler Merrin / Blacksmiths must be anchored
    for (const mustAnchor of ['Peddler Merrin', 'Reeve Marlow', 'Master Hobb', 'Thornwick Blacksmith', 'Widow Marta']) {
      const idx = folk.findIndex((f) => f.descriptor.name === mustAnchor);
      expect(idx, mustAnchor).toBeGreaterThanOrEqual(0);
      expect(plans[idx]!.anchored, mustAnchor).toBe(true);
    }
    expect(anchored.length).toBeGreaterThan(patrolling.length);

    // Verify all patrolling routes stay in walkable tiles and satisfy speed/pause bounds
    for (const p of patrolling) {
      expect(p.waypoints.length).toBeGreaterThanOrEqual(2);
      expect(p.waypoints.length).toBeLessThanOrEqual(3);
      expect(p.speedPxPerSec).toBeGreaterThanOrEqual(NPC_PACE_MIN_PX);
      expect(p.speedPxPerSec).toBeLessThanOrEqual(NPC_PACE_MAX_PX);
      for (const pause of p.pauseSecs) {
        expect(pause).toBeGreaterThanOrEqual(NPC_PAUSE_MIN_SEC);
        expect(pause).toBeLessThanOrEqual(NPC_PAUSE_MAX_SEC);
      }
      for (let t = 0; t < p.cycleSec; t += 0.15) {
        const sample = evaluateTownNpcMotion(p, t);
        expect(isBlockedAt(loaded.map, Math.floor(sample.x), Math.floor(sample.y))).toBe(false);
      }
    }
  });

  it('evaluates deterministically, flips facing by travel direction, bobs gently, breathes when idle, and freezes at dt=0', () => {
    const map = makeMap(24, 24);
    const folk = [
      { id: 'field-border-peddler', name: 'Peddler Merrin', x: 10, y: 10 },
      { name: 'Market Tanner', role: 'villager', x: 12, y: 12 },
      { name: 'North Gate Watchman', role: 'guard', x: 14, y: 12 },
      { name: 'Cooper Apprentice', role: 'villager', x: 16, y: 12 },
      { name: 'Granary Carter', role: 'villager', x: 18, y: 12 },
    ];
    const plans = createTownNpcPlans('0:Thornwick', folk, map);

    // Anchored NPC never moves, breathes smoothly, freezes when time does not advance
    const merrinPlan = plans[0]!;
    expect(merrinPlan.anchored).toBe(true);
    const m0 = evaluateTownNpcMotion(merrinPlan, 1.0);
    const m0Again = evaluateTownNpcMotion(merrinPlan, 1.0);
    const m1 = evaluateTownNpcMotion(merrinPlan, 2.2);
    expect(m0).toEqual(m0Again);
    expect(m0.x).toBe(10.5);
    expect(m0.y).toBe(10.5);
    expect(m0.moving).toBe(false);
    expect(m0.stepBobPx).toBe(0);
    expect(m0.breathScaleY).not.toBe(m1.breathScaleY);

    // Patrolling NPCs move at ~28-38 px/s, flip facing left/right, bob while walking, pause 5-10s
    const patrolPlan = plans.find((p) => !p.anchored)!;
    expect(patrolPlan).toBeDefined();

    let sawMoveLeft = false;
    let sawMoveRight = false;
    let sawBob = false;
    let sawPause = false;
    let prevPos: { x: number; y: number } | null = null;
    const sampleStep = 0.2;
    for (let t = 0; t <= patrolPlan.cycleSec + 0.2; t += sampleStep) {
      const s = evaluateTownNpcMotion(patrolPlan, t);
      if (s.moving) {
        if (s.stepBobPx < 0) sawBob = true;
        if (prevPos) {
          const dt = sampleStep;
          const distPx = Math.hypot(s.x - prevPos.x, s.y - prevPos.y) * TILE;
          const speed = distPx / dt;
          if (speed > 1) {
            expect(speed).toBeLessThanOrEqual(NPC_PACE_MAX_PX + 0.5);
          }
          if (s.x - prevPos.x < -0.02) {
            expect(s.facingX).toBe(-1);
            sawMoveLeft = true;
          } else if (s.x - prevPos.x > 0.02) {
            expect(s.facingX).toBe(1);
            sawMoveRight = true;
          }
        }
        prevPos = { x: s.x, y: s.y };
      } else {
        sawPause = true;
        expect(s.stepBobPx).toBe(0);
        prevPos = null;
      }
    }
    expect(sawPause).toBe(true);
    expect(sawBob).toBe(true);
    expect(sawMoveLeft || sawMoveRight).toBe(true);

    // When round-tripping on a closed route, an NPC must travel both +X and -X unless strictly vertical
    const hasHorizontalDelta = patrolPlan.waypoints.some((w, i) => {
      const next = patrolPlan.waypoints[(i + 1) % patrolPlan.waypoints.length]!;
      return Math.abs(next.x - w.x) > 0.05;
    });
    if (hasHorizontalDelta) {
      expect(sawMoveLeft && sawMoveRight).toBe(true);
    }

    // Pause (dt = 0) and reducedMotion checks
    const pFrozen1 = evaluateTownNpcMotion(patrolPlan, 4.25);
    const pFrozen2 = evaluateTownNpcMotion(patrolPlan, 4.25);
    expect(pFrozen1).toEqual(pFrozen2);
    const pReduced = evaluateTownNpcMotion(merrinPlan, 1.0, true);
    expect(pReduced.breathScaleY).toBe(1);
    expect(pReduced.stepBobPx).toBe(0);
  });

  it('caches plans per map and town key cleanly', () => {
    const cache = new TownNpcMotionCache();
    const map1 = makeMap(16, 16);
    const map2 = makeMap(16, 16, [[7, 7]]);
    const list = [{ name: 'Villager', role: 'villager', x: 5, y: 5 }];
    const a1 = cache.getTownPlans('0:A', list, map1);
    const a2 = cache.getTownPlans('0:A', list, map1);
    const b1 = cache.getTownPlans('0:A', list, map2);
    expect(a1).toBe(a2);
    expect(b1).not.toBe(a1);
  });

  it('maintains 35-50% ambient patrol share and walkable routes across all 4 campaign act worlds', () => {
    const worldFiles = [
      'act1-world.map.json',
      'act2-world.map.json',
      'act3-world.map.json',
      'act4-world.map.json',
    ];
    for (const file of worldFiles) {
      const raw = JSON.parse(
        readFileSync(resolve(__dirname, '..', 'src', 'worlds', file), 'utf8'),
      ) as MapDoc;
      const loaded = loadDoc(raw);
      const mission = createMission(loaded, 7);
      const towns = buildTowns(mission.sim, raw.towns ?? []);
      expect(towns.length, file).toBeGreaterThanOrEqual(1);
      const town = towns[0]!;
      const folk = buildTownFolkEntries(town);
      const plans = createTownNpcPlans(
        `0:${town.def.name}`,
        folk.map((f) => f.descriptor),
        loaded.map,
      );
      const ambientCount = folk.filter((f) => !isAnchoredTownNpc(f.descriptor)).length;
      const patrolling = plans.filter((p) => !p.anchored);
      expect(ambientCount, file).toBeGreaterThanOrEqual(6);
      const ratio = patrolling.length / ambientCount;
      expect(ratio, `${file} ratio ${ratio}`).toBeGreaterThanOrEqual(0.35);
      expect(ratio, `${file} ratio ${ratio}`).toBeLessThanOrEqual(0.5);

      for (const p of patrolling) {
        for (let t = 0; t < p.cycleSec; t += 0.35) {
          const sample = evaluateTownNpcMotion(p, t);
          expect(isBlockedAt(loaded.map, Math.floor(sample.x), Math.floor(sample.y)), file).toBe(false);
        }
      }
    }
  });
});
