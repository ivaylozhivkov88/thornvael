import { afterEach, describe, expect, it } from 'vitest';
import { resolveGraphicsMode } from '../src/adaptive-quality';
import { bindQualityControl } from '../src/shell/settings-binder';

const g = globalThis as unknown as Record<string, unknown>;
const saved = {
  localStorage: g.localStorage,
  document: g.document,
};

afterEach(() => {
  g.localStorage = saved.localStorage;
  g.document = saved.document;
});

describe('RDY6 shell quality override writes exact graphics modes', () => {
  it('cycles Low -> Medium -> High and stores the matching graphicsMode each time', () => {
    const store = new Map<string, string>();
    g.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
    };
    g.document = { documentElement: { dataset: {} as Record<string, string> } };
    const button = { textContent: '', onclick: null as null | (() => void) };
    const prefs = { sound: true, music: false, quality: 0, weather: true };
    const unbind = bindQualityControl(button as unknown as HTMLButtonElement, prefs);

    button.onclick?.();
    expect(prefs.quality).toBe(1);
    expect(store.get('thornvael.quality')).toBe('1');
    expect(store.get('thornvael.graphicsMode')).toBe('medium');
    expect(resolveGraphicsMode(store.get('thornvael.graphicsMode'), store.get('thornvael.quality')).mode).toBe('medium');

    button.onclick?.();
    expect(prefs.quality).toBe(2);
    expect(store.get('thornvael.quality')).toBe('2');
    expect(store.get('thornvael.graphicsMode')).toBe('high');
    expect(resolveGraphicsMode(store.get('thornvael.graphicsMode'), store.get('thornvael.quality')).mode).toBe('high');

    button.onclick?.();
    expect(prefs.quality).toBe(0);
    expect(store.get('thornvael.quality')).toBe('0');
    expect(store.get('thornvael.graphicsMode')).toBe('low');
    expect(resolveGraphicsMode(store.get('thornvael.graphicsMode'), store.get('thornvael.quality')).mode).toBe('low');

    unbind();
  });
});
