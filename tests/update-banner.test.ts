import { describe, expect, it } from 'vitest';
import { UPDATE_BANNER_ACTION, UPDATE_BANNER_TEXT, canAutoApply } from '../src/updatebanner-rules';
import { readFileSync } from 'node:fs';

describe('in-game update banner rules', () => {
  it('asks for a reload in the approved wording', () => {
    expect(UPDATE_BANNER_TEXT).toBe('Нова версия — презареди');
    expect(UPDATE_BANNER_ACTION).toBe('Презареди');
  });

  it('applies an update by itself only when the tab is hidden', () => {
    expect(canAutoApply(true)).toBe(true);
    expect(canAutoApply(false)).toBe(false);
  });

  it('never applies an update in the middle of a visible mission', () => {
    // A visible tab is a tab someone is playing in: the banner must wait for them.
    for (const hidden of [false]) expect(canAutoApply(hidden)).toBe(false);
  });

  it('ships a worker that takes over on install instead of waiting for every tab to close', () => {
    const sw = readFileSync(new URL('../src/sw.ts', import.meta.url), 'utf8');
    expect(sw).toContain("self.addEventListener('install'");
    expect(sw).toMatch(/install'[\s\S]{0,120}skipWaiting/);
    expect(sw).toContain('THORNVAEL_UPDATED');
  });

  it('revalidates the shell HTML so a cached page cannot pin a player to the old build', () => {
    const sw = readFileSync(new URL('../src/sw.ts', import.meta.url), 'utf8');
    expect(sw).toMatch(/cache:\s*'no-cache'/);
    // Offline play must still work: the precached shell is the fallback.
    expect(sw).toContain('createHandlerBoundToURL');
  });
});
