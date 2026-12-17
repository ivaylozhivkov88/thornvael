import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Q73: the HUD objectives tracker must start collapsed on every map.
 * Before the fix, MissionUi's constructor overrode the collapsed default
 * for multi-zone docs (`!(doc.zones && doc.zones.length > 1)`), so the
 * expanded tracker covered the town centre on stitched act worlds.
 * Behavioural evidence: live browser pass on a fresh build (tracker
 * class `collapsed` at spawn, [Q] Quests button still opens the journal).
 */

const SRC = readFileSync(resolve(__dirname, '../src/missionui.ts'), 'utf8');

describe('Q73: objectives tracker collapsed by default', () => {
  it('constructor no longer expands the tracker for multi-zone docs', () => {
    expect(SRC).not.toContain('isObjectivesCollapsed = !(');
    expect(SRC).toContain('this.isObjectivesCollapsed = true;');
  });

  it('field default stays collapsed and toggle exists', () => {
    expect(SRC).toContain('public isObjectivesCollapsed = true;');
    expect(SRC).toContain('public toggleObjectives()');
  });

  it('[Q] Quests HUD button is bound to the journal', () => {
    expect(SRC).toContain('document.getElementById("btn-quests")');
    expect(SRC).toContain('toggleJournal(this.lastSim ?? undefined)');
  });
});
