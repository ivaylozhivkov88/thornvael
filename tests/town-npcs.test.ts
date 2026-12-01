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
