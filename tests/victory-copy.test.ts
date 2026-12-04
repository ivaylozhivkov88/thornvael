import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCampaign } from '../src/campaign';
import { victoryCopy } from '../src/victory-copy';

const campaign = parseCampaign(JSON.parse(readFileSync('public/data/campaign.json', 'utf8')));
const act1Missions = campaign.nodes.filter((n) => (n.act ?? 1) === 1 && n.kind === 'mission');

describe('victory screen copy', () => {
  it('covers the eleven Act I missions', () => {
    expect(act1Missions.map((n) => n.id)).toHaveLength(11);
  });

  it('names the mission that was actually won, not Chapter 1', () => {
    for (const node of act1Missions) {
      const copy = victoryCopy(node);
      expect(copy.subtitle, node.id).toBe(`Act I · ${node.title}`);
      expect(copy.subtitle, node.id).not.toContain('Chapter 1');
    }
    expect(new Set(act1Missions.map((n) => victoryCopy(n).subtitle)).size).toBe(act1Missions.length);
  });

  it('uses each mission’s own aftermath instead of the ford’s gnoll text', () => {
    for (const node of act1Missions) {
      const copy = victoryCopy(node);
      expect(copy.narrative, node.id).toBe(node.result!.win);
      if (node.id !== 'm01-blood-at-the-ford') {
        expect(copy.narrative, node.id).not.toContain("Grok'tar");
      }
    }
  });

  it('falls back to generic copy outside a campaign', () => {
    expect(victoryCopy(null)).toEqual({
      title: 'VICTORY',
      subtitle: 'Skirmish',
      narrative: expect.any(String),
    });
  });
});
