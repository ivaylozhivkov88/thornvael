import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { townNpcsFor } from '../src/town-npcs';

const read = (file: string) => JSON.parse(readFileSync(file, 'utf8')) as { id: string; town?: string }[];

describe('Q10 NPC registry', () => {
  it('keeps town and field identities distinct', () => {
    const town = read('public/data/content/npcs.json');
    const field = read('public/data/content/field-npcs.json');
    const ids = [...town, ...field].map(n => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const npc of town) expect(npc.town, npc.id).toBeTruthy();
  });

  it('resolves each town NPC only at its declared runtime hub', () => {
    const hubs = ['town-thornwick', 'town-redmarsh', 'town-oakhaven', 'town-ironcamp'];
    const seen = new Set<string>();
    for (const hub of hubs) for (const npc of townNpcsFor(hub)) {
      expect(npc.town).toBe(hub);
      expect(seen.has(npc.id), npc.id).toBe(false);
      seen.add(npc.id);
    }
    expect(seen.size).toBe(read('public/data/content/npcs.json').length);
  });
});
