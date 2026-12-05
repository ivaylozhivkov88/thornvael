import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SteppedQuestAdapter } from '../src/sidequests-adapter';
import type { SteppedQuestDef } from '../src/sidequests';

describe('H1 onCollectItem quest progression', () => {
  it('advances an Act 1 collect_item step when its item is collected', () => {
    const raw = ['side-quests.json', 'side-quests-2.json', 'side-quests-3.json', 'side-quests-4.json']
      .flatMap((f) =>
        JSON.parse(
          readFileSync(resolve(__dirname, '..', 'public', 'data', 'content', f), 'utf8'),
        ) as SteppedQuestDef[],
      )
      .filter((d) => d.act === 1);
    const defs = raw.filter((d) => Array.isArray(d.steps));
    const adapter = new SteppedQuestAdapter(defs);
    const q = defs.find((d) => d.steps?.some((s) => s.trigger.type === 'collect_item'));
    expect(q).toBeDefined();
    const fetch = q!.steps.find((s) => s.trigger.type === 'collect_item')!;
    // Advance the talk/kill steps in front of the fetch step first.
    for (const s of q!.steps) {
      if (s.id === fetch.id) break;
      if (s.trigger.type === 'talk_npc') adapter.onTalkNpc(s.trigger.ref);
      if (s.trigger.type === 'kill_count') adapter.onKillFamily(s.trigger.ref, s.count ?? 1);
    }
    const res = adapter.onCollectItem(fetch.trigger.ref, fetch.count ?? 1);
    expect(res.length).toBeGreaterThan(0);
  });
});
