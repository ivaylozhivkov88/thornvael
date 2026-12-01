// Generic stepped-quest template + validator (plan-14 item 1.1). Pure data checks, no sim access.
import type { QuestStepDef, SteppedQuestDef } from './sidequests';

const KINDS = new Set(['talk', 'fetch', 'kill', 'escort', 'choice']);
const TRIGGERS = new Set(['talk_npc', 'collect_item', 'kill_count', 'escort_safe', 'dialogue_choice']);

/** Starter shape for a new quest in any act: talk, then kill, then a rewarded turn-in. */
export function questTemplate(id: string, giver: string, act: number): SteppedQuestDef {
  return {
    id, title: id, giver, act,
    steps: [
      { id: 's1', kind: 'talk', target: giver, trigger: { type: 'talk_npc', ref: giver }, journal: 'Speak with the quest giver.', next: 's2' },
      { id: 's2', kind: 'kill', target: 'TODO-family', count: 5, trigger: { type: 'kill_count', ref: 'TODO-family' }, journal: 'Defeat the enemies named by the giver.', next: 's3' },
      { id: 's3', kind: 'talk', target: giver, trigger: { type: 'talk_npc', ref: giver }, journal: 'Return to the giver for the reward.', next: null, reward: { gold: 0, xp: 0 } },
    ],
  };
}

export interface QuestValidateOpts { minSteps?: number; maxSteps?: number; npcIds?: ReadonlySet<string> }

/** Returns a list of problems; empty means the quest is completable. */
export function validateQuest(q: Partial<SteppedQuestDef> & { id: string }, o: QuestValidateOpts = {}): string[] {
  const errs: string[] = [];
  const min = o.minSteps ?? 3, max = o.maxSteps ?? 6;
  const steps = q.steps as QuestStepDef[] | undefined;
  if (!Array.isArray(steps) || steps.length === 0) return [`${q.id}: missing steps[]`];
  if (steps.length < min || steps.length > max) errs.push(`${q.id}: ${steps.length} steps (want ${min}-${max})`);
  const byId = new Map(steps.map((s) => [s.id, s]));
  if (byId.size !== steps.length) errs.push(`${q.id}: duplicate step ids`);
  if (o.npcIds && q.giver && !o.npcIds.has(q.giver)) errs.push(`${q.id}: unknown giver ${q.giver}`);
  const seen = new Set<string>(), stack = new Set<string>();
  let terminal = 0;
  const walk = (id: string): void => {
    if (stack.has(id)) { errs.push(`${q.id}: cycle at ${id}`); return; }
    if (seen.has(id)) return;
    seen.add(id); stack.add(id);
    const s = byId.get(id);
    if (!s) { errs.push(`${q.id}: missing step ${id}`); stack.delete(id); return; }
    if (!KINDS.has(s.kind)) errs.push(`${q.id}.${id}: bad kind ${s.kind}`);
    if (!s.trigger || !TRIGGERS.has(s.trigger.type)) errs.push(`${q.id}.${id}: bad trigger type`);
    else if (!s.trigger.ref) errs.push(`${q.id}.${id}: empty trigger.ref`);
    if (!s.journal || s.journal.trim().length <= 10) errs.push(`${q.id}.${id}: journal too short`);
    if ((s.kind === 'kill' || s.kind === 'fetch') && !(Number(s.count ?? 1) >= 1)) errs.push(`${q.id}.${id}: bad count`);
    if (o.npcIds && (s.kind === 'talk' || s.kind === 'escort' || s.kind === 'choice') && !o.npcIds.has(s.target)) errs.push(`${q.id}.${id}: unknown NPC ${s.target}`);
    if (s.next === null) {
      terminal++;
      if (!s.reward) errs.push(`${q.id}.${id}: terminal step has no reward`);
    } else if (Array.isArray(s.next)) {
      if (s.next.length < 2) errs.push(`${q.id}.${id}: branch needs 2+ next`);
      if (s.kind === 'choice' && s.options && s.options.length !== s.next.length) errs.push(`${q.id}.${id}: options/next length mismatch`);
      for (const n of s.next) walk(n);
    } else walk(s.next);
    stack.delete(id);
  };
  walk(steps[0].id);
  if (seen.size !== steps.length) errs.push(`${q.id}: unreachable steps`);
  if (terminal < 1) errs.push(`${q.id}: no terminal step`);
  return errs;
}
