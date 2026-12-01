import { describe, expect, it } from 'vitest';
import { npcVoiceStem, townNpcsFor, townRoleNpc } from '../src/town-npcs';
import campaign from '../public/data/campaign.json';

const towns = (campaign as { nodes: { id: string; kind: string }[] }).nodes.filter((n) => n.kind === 'town').map((n) => n.id);

describe('town NPCs come from data', () => {
  it('every campaign town has NPCs and an NPC for each building role', () => {
    expect(towns.length).toBeGreaterThanOrEqual(4);
    for (const t of towns) {
      expect(townNpcsFor(t).length, t).toBeGreaterThan(0);
      for (const role of [0, 1, 2]) {
        const n = townRoleNpc(t, role);
        expect(n, `${t} role ${role}`).toBeDefined();
        expect(n!.town).toBe(t);
        expect((n!.greeting ?? n!.quirk ?? "").length, n!.id).toBeGreaterThan(0);
      }
    }
  });
  it('keeps the Thornwick smith as the shop NPC and a stable voice stem', () => {
    const n = townRoleNpc('town-thornwick', 1)!;
    expect(n.id).toBe('npc-hobb-smith');
    expect(npcVoiceStem(n.id)).toBe('npc.hobb_smith');
  });
});

import { townIdForName, townNpcGreeting } from '../src/town-npcs';
describe('townNpcGreeting', () => {
  it('maps display names and returns the role NPC line and voice key', () => {
    expect(townIdForName('Highcrest Citadel')).toBe('town-ironcamp');
    const g = townNpcGreeting('Thornwick Market', 1, 0);
    expect(g.npc?.id).toBe('npc-hobb-smith');
    expect(g.voiceKey).toBe('npc.hobb_smith.greet.1');
    expect((g.line ?? '').length).toBeGreaterThan(0);
  });
  it('degrades gracefully for unknown towns and for NPCs without lines', () => {
    expect(townNpcGreeting('Nowhere', 0, 0)).toEqual({});
    for (const t of towns) for (const r of [0, 1, 2]) expect(() => townNpcGreeting(t.replace('town-', ''), r, 1)).not.toThrow();
  });
});
