import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = (rel: string) => readFileSync(resolve(ROOT, rel), 'utf8');

describe('Q170 ready-audio wiring', () => {
  it('plays the approved achievement jingle when an achievement unlocks', () => {
    const main = read('src/main.ts');
    expect(main).toMatch(/loadAchievements\(\(m\) => \{[\s\S]{0,80}play\("sfx_achievement"/);
  });

  it('plays the approved save confirm only on manual saves (not autosaves)', () => {
    const saveui = read('src/saveui.ts');
    expect(saveui).toContain("import { play } from './audio';");
    const manual = saveui.slice(saveui.indexOf('async save('), saveui.indexOf('async autosave()'));
    expect(manual).toContain("play('sfx_game_save'");
    // RDY8: manual saves route through save(); autosave() retries with fresh captures and plays no confirm cue.
    expect(manual).toContain('return this.autosave();');
    const auto = saveui.slice(saveui.indexOf('async autosave()'), saveui.indexOf('private async exportSlot('));
    expect(auto).not.toContain("play('sfx_game_save'");
  });

  it('every wired sound id points at a real file in public/audio', () => {
    for (const id of ['sfx_achievement', 'sfx_game_save']) {
      expect(existsSync(resolve(ROOT, 'public/audio', `${id}.m4a`)), id).toBe(true);
    }
  });
});
