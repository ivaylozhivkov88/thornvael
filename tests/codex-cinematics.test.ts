import { beforeEach, describe, expect, it } from 'vitest';
import {
  ALL_STORY_SEQUENCES,
  getStoryCodexEntries,
  isSequenceUnlocked,
  isSequenceWatched,
  loadWatchedSequences,
  markSequenceWatched,
  resetStoryWatched,
  STORY_WATCHED_KEY,
  type StorySequenceId,
  type StoryStore,
} from '../src/story';

function memoryStore(): StoryStore & { readonly keys: Map<string, string> } {
  const keys = new Map<string, string>();
  return {
    keys,
    getItem: (key) => keys.get(key) ?? null,
    setItem: (key, value) => {
      keys.set(key, value);
    },
    removeItem: (key) => {
      keys.delete(key);
    },
  };
}

describe('Codex — Cinematics section', () => {
  beforeEach(() => {
    resetStoryWatched(null);
  });

  it('lists every story sequence, intros and endings alike', () => {
    const all = getStoryCodexEntries({ includeLocked: true });
    expect(all.map((e) => e.id)).toEqual(ALL_STORY_SEQUENCES.map((s) => s.id));

    for (const entry of all) {
      const sequence = ALL_STORY_SEQUENCES.find((s) => s.id === entry.id)!;
      expect(entry.title).toBe(sequence.title);
      expect(entry.act).toBe(sequence.act);
      expect(entry.kind).toBe(sequence.kind);
      expect(entry.slideCount).toBe(sequence.slides.length);
      expect(entry.watched).toBe(false);
    }
    expect(all.some((e) => e.unlocked)).toBe(true); // act-1 is always available
    expect(all.some((e) => !e.unlocked)).toBe(true);
  });

  it('keeps the watched mark in storage and reports it back', () => {
    const store = memoryStore();
    expect(isSequenceWatched('act-1', store)).toBe(false);

    expect(markSequenceWatched('act-1', store)).toBe(true);
    expect(markSequenceWatched('act-1', store)).toBe(false);
    expect(isSequenceWatched('act-1', store)).toBe(true);

    // Persisted as a plain id list under the codex story key, like the relic codex
    expect(JSON.parse(store.keys.get(STORY_WATCHED_KEY)!)).toEqual(['act-1']);

    // A fresh load from the same store keeps the mark
    resetStoryWatched(null);
    expect(loadWatchedSequences(store).has('act-1')).toBe(true);

    const entries = getStoryCodexEntries({ watched: loadWatchedSequences(store) });
    expect(entries.find((e) => e.id === 'act-1')?.watched).toBe(true);
  });

  it('hides locked scenes until campaign progress unlocks them', () => {
    const watched = new Set<StorySequenceId>();

    // Only the opening act is available at the start of a campaign
    expect(getStoryCodexEntries({ watched }).map((e) => e.id)).toEqual(['act-1']);
    expect(isSequenceUnlocked('act-2', watched)).toBe(false);
    expect(isSequenceUnlocked('ending-a', watched)).toBe(false);

    watched.add('act-1');
    expect(getStoryCodexEntries({ watched }).map((e) => e.id)).toEqual(['act-1', 'act-2']);
    expect(getStoryCodexEntries({ watched }).some((e) => e.id === 'act-3')).toBe(false);

    watched.add('act-2');
    watched.add('act-3');
    watched.add('act-4');

    const unlocked = getStoryCodexEntries({ watched });
    expect(unlocked.map((e) => e.id)).toEqual(ALL_STORY_SEQUENCES.map((s) => s.id));
    for (const entry of unlocked) expect(entry.unlocked).toBe(true);
    expect(isSequenceUnlocked('cs_act4_end_ember', watched)).toBe(true);

    // Locked scenes are not part of the visible list
    expect(getStoryCodexEntries({ watched: new Set() }).map((e) => e.id)).not.toContain('act-2');
  });
});
