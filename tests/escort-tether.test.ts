import { describe, expect, it } from 'vitest';
import { ESCORT_GRACE_MS, ESCORT_LEASH_TILES, EscortTether, escortTrackerSuffix } from '../src/escort-tether';
import { type SteppedQuestDef } from '../src/sidequests';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';

const GIVER = 'npc-fenwick-ferryman';
const TARGET = 'field-ford-herbalist';

function escortQuest(): SteppedQuestDef {
  return {
    id: 'sq-escort-tether',
    act: 1,
    town: 'town-thornwick',
    giver: GIVER,
    title: 'See Them Past the Stakes',
    briefing: 'Walk them out.',
    steps: [
      {
        id: 'talk',
        kind: 'talk',
        target: GIVER,
        trigger: { type: 'talk_npc', ref: GIVER },
        journal: 'Took the job',
        next: 'escort',
      },
      {
        id: 'escort',
        kind: 'escort',
        target: TARGET,
        trigger: { type: 'escort_safe', ref: TARGET, requires_step: 'talk' },
        journal: 'Brought them home',
        next: null,
        reward: { gold: 10 },
      },
    ],
  };
}

/** Run the hero away in a straight line for `ms`, in 50 ms slices. */
function runAway(tether: EscortTether, ms: number, speed = 3.2): ReturnType<EscortTether['update']>[] {
  const out: ReturnType<EscortTether['update']>[] = [];
  let x = 0;
  for (let t = 0; t < ms; t += 50) {
    x += (speed * 50) / 1000;
    out.push(tether.update(50, { x, y: 0 }));
  }
  return out;
}

describe('EscortTether state machine', () => {
  it('keeps the escorted one close with no countdown while the hero stays in the leash', () => {
    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    const res: ReturnType<EscortTether['update']>[] = [];
    for (let i = 1; i <= 20; i++) res.push(tether.update(50, { x: i * 0.1, y: 0 }));
    for (const r of res) {
      expect(r.phase).toBe('following');
      expect(r.graceLeftMs).toBe(0);
      expect(r.behindStarted).toBe(false);
    }
    expect(tether.distance).toBeLessThan(ESCORT_LEASH_TILES);
  });

  it('starts the grace countdown the moment the hero runs past the leash', () => {
    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    const ticks = runAway(tether, 20_000);
    const started = ticks.filter((t) => t.behindStarted);
    expect(started).toHaveLength(1);
    const first = ticks.find((t) => t.phase === 'behind');
    expect(first?.graceLeftMs).toBe(ESCORT_GRACE_MS);
    expect(first?.distance).toBeGreaterThanOrEqual(ESCORT_LEASH_TILES);
  });

  it('cancels the countdown when the hero comes back inside the leash', () => {
    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    runAway(tether, 14_000);
    expect(tether.currentPhase).toBe('behind');

    // Turn around and run back at hero speed; the follower is slow, so give it time.
    let x = 14 * 3.2;
    let recovered = false;
    for (let t = 0; t < 8_000 && !recovered; t += 50) {
      x -= (3.2 * 50) / 1000;
      const r = tether.update(50, { x, y: 0 });
      recovered = r.recovered;
    }
    expect(recovered).toBe(true);
    expect(tether.currentPhase).toBe('following');
    expect(tether.graceLeftMs).toBe(0);
  });

  it('fails exactly once when the grace runs out', () => {
    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    const ticks = runAway(tether, 40_000);
    expect(ticks.filter((t) => t.failed)).toHaveLength(1);
    expect(tether.currentPhase).toBe('failed');
    // After failing it reports the failure state, but does not fail again.
    expect(tether.update(50, { x: 100, y: 0 }).failed).toBe(false);
  });

  it('never fails while paused in a safe region or an open sheet', () => {
    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    runAway(tether, 14_000);
    expect(tether.currentPhase).toBe('behind');
    // Twenty seconds of standing still in a town: no failure, and the NPC snaps back.
    for (let t = 0; t < 20_000; t += 50) {
      const r = tether.update(50, { x: 40, y: 0 }, true);
      expect(r.failed).toBe(false);
      expect(r.phase).toBe('following');
    }
    expect(tether.distance).toBe(0);
  });

  it('reports a tracker suffix only while the escorted one lags', () => {
    expect(escortTrackerSuffix({ phase: 'following', distance: 3 })).toBeNull();
    expect(escortTrackerSuffix({ phase: 'behind', distance: 14.4 })).toBe('escort behind: 14 m');
    expect(escortTrackerSuffix({ phase: 'failed', distance: 30 })).toBe('escort lost');
  });
});

describe('escort failure resets the step, not the quest (C-09)', () => {
  it('drops the pending escort back to the giver and re-arms on the next talk', () => {
    const q = escortQuest();
    const adapter = new SteppedQuestAdapter([q]);
    adapter.talk(GIVER);
    expect(adapter.getPendingEscortTargets()).toEqual([TARGET]);

    adapter.onLeaveSafeZone();
    expect(adapter.resetEscortStep(q.id)).toBe(true);
    // Only the step resets: the quest is still taken and the walk is no longer pending.
    expect(adapter.isTaken(q.id)).toBe(true);
    expect(adapter.isCompleted(q.id)).toBe(false);
    expect(adapter.isEscortReset(q.id)).toBe(true);
    expect(adapter.getPendingEscortTargets()).toEqual([]);
    expect(adapter.getPendingEscorts()).toEqual([]);
    // Leaving a safe area must not silently re-arm a failed escort.
    adapter.onLeaveSafeZone();
    expect(adapter.getPendingEscortTargets()).toEqual([]);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('escort');

    const again = adapter.talk(GIVER);
    expect(again?.questId).toBe(q.id);
    expect(again?.offer).toBeFalsy();
    expect(adapter.isEscortReset(q.id)).toBe(false);
    expect(adapter.getPendingEscortTargets()).toEqual([TARGET]);
  });

  it('drives the real tether into the adapter and still lets the escort finish afterwards', () => {
    const q = escortQuest();
    const adapter = new SteppedQuestAdapter([q]);
    adapter.talk(GIVER);
    adapter.onLeaveSafeZone();

    const tether = new EscortTether();
    tether.place({ x: 0, y: 0 });
    const ticks = runAway(tether, 40_000);
    expect(ticks.filter((t) => t.failed)).toHaveLength(1);
    expect(adapter.resetEscortStep(q.id)).toBe(true);
    expect(adapter.isCompleted(q.id)).toBe(false);
    expect(adapter.getState().quests[q.id].completedStepIds).toEqual(['talk']);
    expect(adapter.getState().quests[q.id].currentStepId).toBe('escort');

    adapter.talk(GIVER);
    adapter.onLeaveSafeZone();
    expect(adapter.onEscortSafe(TARGET)).not.toEqual([]);
    expect(adapter.isCompleted(q.id)).toBe(true);
  });

  it('marks a failed escort as one to collect from the giver again', () => {
    const q = escortQuest();
    const adapter = new SteppedQuestAdapter([q]);
    adapter.talk(GIVER);
    adapter.resetEscortStep(q.id);
    const task = adapter.takenQuests().find((t) => t.id === q.id)?.task ?? '';
    expect(task.toLowerCase()).toContain('collect');
    expect(task.toLowerCase()).toContain('fenwick ferryman');
  });
});
