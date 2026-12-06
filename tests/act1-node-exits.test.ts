import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nodeForZone, parseCampaign } from '../src/campaign';
import { ensureConnectedWorldExits } from '../src/connected-world';
import { loadDoc } from '../src/mapdoc';

/**
 * m03…m11 have never been walked. Act I is one stitched page whose roads are the
 * authored zone doors, so the geometry can be checked without playing: every
 * door's target must be a real campaign node, every consecutive mission pair
 * must be joined, and every door must have a reciprocal door in the zone it
 * leads to - otherwise the hero lands mid-zone with no way back.
 */
const campaign = parseCampaign(
  JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
);
const world = loadDoc(
  JSON.parse(readFileSync(new URL('../src/worlds/act1-world.map.json', import.meta.url), 'utf8')),
).doc;
const nodes = new Map(campaign.nodes.map((node) => [node.id, node]));
const zones = new Map((world.zones ?? []).map((zone) => [zone.id, zone]));
const exits = ensureConnectedWorldExits(world, campaign, 'm01-blood-at-the-ford');

describe('Act I node-to-node doors', () => {
  it('every mission door targets an existing node', () => {
    const missing = exits.filter((exit) => exit.targetMap && !nodes.has(exit.targetMap));
    expect(missing.map((exit) => `${exit.label} -> ${exit.targetMap}`)).toEqual([]);
  });

  it('every mission node has a door to the next node', () => {
    // Nodes are authored in play order; `order` is not part of CampaignNode.
    const act1 = campaign.nodes.filter((node) => (node.act ?? 1) === 1 && node.kind === 'mission');
    const problems: string[] = [];
    for (let i = 0; i < act1.length - 1; i++) {
      const node = act1[i];
      const next = act1[i + 1];
      const out = ensureConnectedWorldExits(world, campaign, node.id).filter((exit) => exit.targetMap === next.id);
      if (out.length === 0) problems.push(`${node.id} has no door to ${next.id}`);
    }
    expect(problems).toEqual([]);
  });

  it('every authored door has a reciprocal door in the zone it leads to', () => {
    const problems: string[] = [];
    for (const zone of world.zones ?? []) {
      for (const door of zone.doors ?? []) {
        const target = zones.get(door.to);
        if (!target) {
          problems.push(`${zone.id} door -> unknown zone ${door.to}`);
          continue;
        }
        const back = (target.doors ?? []).find((candidate) => candidate.to === zone.id);
        if (!back) {
          problems.push(`${zone.id} -> ${target.id} has no door back`);
          continue;
        }
        const targetNode = target.group === 0 ? null : nodeForZone(campaign, target.id);
        if (targetNode && !nodes.has(targetNode.id)) problems.push(`${target.id} maps to unknown node`);
      }
    }
    expect(problems).toEqual([]);
  });
});
